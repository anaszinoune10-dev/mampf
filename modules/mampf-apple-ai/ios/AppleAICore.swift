// Kostenlose KI auf dem Gerät (Apple Foundation Models, ab iOS 27). Ohne Expo-Abhängigkeit, damit es sich am Mac testen lässt.
import Foundation
import ImageIO
import Vision
#if canImport(FoundationModels)
import FoundationModels
#endif

enum AppleAIError: Error {
  case failed(code: String, message: String)
}

enum AppleAICore {
  /// "available", "off" (Apple Intelligence ausgeschaltet), "loading" (Modell lädt noch) oder "unsupported".
  static func status() -> String {
    #if canImport(FoundationModels)
    if #available(iOS 27.0, macOS 27.0, *) {
      switch SystemLanguageModel.default.availability {
      case .available: return "available"
      case .unavailable(.appleIntelligenceNotEnabled): return "off"
      case .unavailable(.modelNotReady): return "loading"
      default: return "unsupported"
      }
    }
    #endif
    return "unsupported"
  }

  /// Texte auf gleicher Höhe zu Zeilen zusammenfassen (Nährwerttabelle), auch wenn das Foto leicht schief ist.
  private static func tableRows(_ found: [VNRecognizedTextObservation]) -> [String] {
    let items = found.compactMap { o in o.topCandidates(1).first.map { (box: o, text: $0.string) } }
    // Neigung der Schrift aus den längsten Textzeilen bestimmen und herausrechnen.
    let slopes = items.sorted { $0.box.boundingBox.width > $1.box.boundingBox.width }.prefix(7).compactMap { i -> CGFloat? in
      let dx = i.box.bottomRight.x - i.box.bottomLeft.x
      return dx > 0.05 ? (i.box.bottomRight.y - i.box.bottomLeft.y) / dx : nil
    }.sorted()
    let slope = slopes.isEmpty ? 0 : slopes[slopes.count / 2]
    func y(_ o: VNRecognizedTextObservation) -> CGFloat { o.boundingBox.midY - slope * o.boundingBox.midX }
    func height(_ o: VNRecognizedTextObservation) -> CGFloat { min(hypot(o.topLeft.x - o.bottomLeft.x, o.topLeft.y - o.bottomLeft.y), o.boundingBox.height) }
    var lines: [[(box: VNRecognizedTextObservation, text: String)]] = []
    for item in items.sorted(by: { y($0.box) > y($1.box) }) {
      if let last = lines.last, abs(last.map { y($0.box) }.reduce(0, +) / CGFloat(last.count) - y(item.box)) < height(item.box) * 0.55 { lines[lines.count - 1].append(item) }
      else { lines.append([item]) }
    }
    return lines.prefix(60).map { $0.sorted { $0.box.boundingBox.minX < $1.box.boundingBox.minX }.map(\.text).joined(separator: " | ") }
  }

  private static let notFood: Set<String> = [
    "food", "plate", "tableware", "utensil", "fork", "knife", "spoon", "bowl", "tool", "structure", "wood_processed", "material", "textile",
    "container", "basket_container", "carton", "art", "decoration", "polka_dots", "bouquet", "foliage", "plant", "table", "furniture",
    "tablecloth", "people", "adult", "hand", "document", "printed_page", "machine", "consumer_electronics", "computer", "interior_room", "blue_sky", "outdoor",
  ]

  /// Fotos mit Apples eingebauter Bilderkennung (Vision, kostenlos, auf dem Gerät) auswerten:
  /// Text auf Verpackungen (OCR), Bildinhalt (Klassifikation) und Barcodes. Liefert JSON { text, labels, codes }.
  static func analyze(requestJSON: String) -> String {
    let req = (try? JSONSerialization.jsonObject(with: Data(requestJSON.utf8))) as? [String: Any] ?? [:]
    let images: [CGImage] = (req["images"] as? [String] ?? []).compactMap { b64 in
      guard let d = Data(base64Encoded: b64), let src = CGImageSourceCreateWithData(d as CFData, nil) else { return nil }
      return CGImageSourceCreateImageAtIndex(src, 0, nil)
    }
    var texts: [String] = [], rows: [String] = [], labels: [String] = [], codes: [String] = []
    for img in images {
      let handler = VNImageRequestHandler(cgImage: img, options: [:])
      let text = VNRecognizeTextRequest()
      text.recognitionLevel = .accurate
      text.recognitionLanguages = ["de-DE", "en-US"]
      text.usesLanguageCorrection = true
      let classify = VNClassifyImageRequest()
      let barcode = VNDetectBarcodesRequest()
      barcode.symbologies = [.ean13, .ean8, .upce]
      try? handler.perform([text, classify, barcode])
      for o in text.results ?? [] {
        if let c = o.topCandidates(1).first, c.confidence >= 0.3 { texts.append(c.string) }
      }
      rows += tableRows(text.results ?? [])
      // Geschirr, Tisch und Deko verdrängen sonst das Essen aus der kurzen Liste.
      let top = (classify.results ?? []).filter { $0.confidence >= 0.12 && !notFood.contains($0.identifier) }
        .sorted { $0.confidence > $1.confidence }.prefix(8)
      for o in top { labels.append("\(o.identifier.replacingOccurrences(of: "_", with: " ")) \(Int(o.confidence * 100)) %") }
      for o in barcode.results ?? [] {
        if let v = o.payloadStringValue, !codes.contains(v) { codes.append(v) }
      }
    }
    let out: [String: Any] = ["text": texts.prefix(40).joined(separator: " | "), "rows": rows, "labels": labels, "codes": codes]
    let data = (try? JSONSerialization.data(withJSONObject: out)) ?? Data("{}".utf8)
    return String(decoding: data, as: UTF8.self)
  }

  /// request: { system?, prompt, images?: [base64], schema?: JSON-Schema }. Mit schema ist die Antwort garantiert passendes JSON.
  static func generate(requestJSON: String) async throws -> String {
    #if canImport(FoundationModels)
    if #available(iOS 27.0, macOS 27.0, *) {
      return try await AppleAIRunner.run(requestJSON: requestJSON)
    }
    #endif
    throw AppleAIError.failed(code: "unsupported", message: "Apple-KI nicht verfügbar")
  }
}

#if canImport(FoundationModels)
@available(iOS 27.0, macOS 27.0, *)
private enum AppleAIRunner {
  static func run(requestJSON: String) async throws -> String {
    guard let req = try JSONSerialization.jsonObject(with: Data(requestJSON.utf8)) as? [String: Any],
          let prompt = req["prompt"] as? String
    else { throw AppleAIError.failed(code: "bad_request", message: "Ungültige Anfrage") }
    let images = (req["images"] as? [String] ?? []).compactMap(decodeImage)
    // "permissive": Alltagstexte über Essen und Gewicht sollen nicht unnötig blockiert werden.
    let model = SystemLanguageModel(guardrails: .permissiveContentTransformations)
    let session = LanguageModelSession(model: model, instructions: req["system"] as? String)
    do {
      if let s = req["schema"] as? [String: Any] {
        let schema = try GenerationSchema(root: schema(s, name: "Antwort"), dependencies: [])
        let r = try await session.respond(schema: schema, options: GenerationOptions(samplingMode: .greedy, maximumResponseTokens: 1500)) {
          prompt
          for image in images { Attachment(image) }
        }
        return r.content.jsonString
      }
      let r = try await session.respond(options: GenerationOptions(temperature: 0.4, maximumResponseTokens: 1800)) {
        prompt
        for image in images { Attachment(image) }
      }
      return r.content
    } catch let error as LanguageModelError {
      throw AppleAIError.failed(code: code(error), message: String(describing: error))
    }
  }

  private static func code(_ error: LanguageModelError) -> String {
    switch error {
    case .rateLimited: return "rate_limited"
    case .contextSizeExceeded: return "too_long"
    case .guardrailViolation, .refusal: return "refusal"
    default: return "error"
    }
  }

  private static func decodeImage(_ base64: String) -> CGImage? {
    guard let data = Data(base64Encoded: base64), let src = CGImageSourceCreateWithData(data as CFData, nil) else { return nil }
    return CGImageSourceCreateImageAtIndex(src, 0, nil)
  }

  /// JSON-Schema der Web-Oberfläche in ein Schema für das Apple-Modell übersetzen.
  private static func schema(_ s: [String: Any], name: String) -> DynamicGenerationSchema {
    let description = s["description"] as? String
    if let choices = s["enum"] as? [String] { return DynamicGenerationSchema(name: name, description: description, anyOf: choices) }
    switch s["type"] as? String {
    case "object":
      let required = Set(s["required"] as? [String] ?? [])
      let props = s["properties"] as? [String: [String: Any]] ?? [:]
      return DynamicGenerationSchema(name: name, description: description, properties: (s["order"] as? [String] ?? props.keys.sorted()).map { key in
        DynamicGenerationSchema.Property(
          name: key, description: props[key]?["description"] as? String,
          schema: schema(props[key] ?? [:], name: name + "_" + key), isOptional: !required.contains(key))
      })
    case "array":
      return DynamicGenerationSchema(arrayOf: schema(s["items"] as? [String: Any] ?? [:], name: name + "_item"), maximumElements: 12)
    case "number": return DynamicGenerationSchema(type: Double.self)
    case "integer": return DynamicGenerationSchema(type: Int.self)
    case "boolean": return DynamicGenerationSchema(type: Bool.self)
    default: return DynamicGenerationSchema(type: String.self)
    }
  }
}
#endif
