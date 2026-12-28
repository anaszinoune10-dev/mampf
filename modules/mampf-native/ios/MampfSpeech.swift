import AVFoundation
import Speech

/// Spracherkennung in der App-Sprache, wenn möglich komplett auf dem iPhone. Hört nach kurzer Pause von selbst auf.
@MainActor
final class MampfSpeech {
  private let send: ([String: Any]) -> Void
  private let engine = AVAudioEngine()
  private var request: SFSpeechAudioBufferRecognitionRequest?
  private var task: SFSpeechRecognitionTask?
  private var silence: Timer?
  private var last = ""

  nonisolated init(send: @escaping ([String: Any]) -> Void) { self.send = send }

  func start(locale: String = "de-DE") async -> [String: Any] {
    if task != nil { finish(); return ["ok": true] }
    let speechOK = await Self.askSpeech()
    let micOK = speechOK ? await Self.askMic() : false
    guard speechOK, micOK else { return ["err": "not_granted"] }
    guard let rec = SFSpeechRecognizer(locale: Locale(identifier: locale)), rec.isAvailable else { return ["err": "unavailable"] }
    do {
      let session = AVAudioSession.sharedInstance()
      try session.setCategory(.record, mode: .measurement, options: .duckOthers)
      try session.setActive(true, options: .notifyOthersOnDeactivation)
      let req = SFSpeechAudioBufferRecognitionRequest()
      req.shouldReportPartialResults = true
      req.requiresOnDeviceRecognition = rec.supportsOnDeviceRecognition
      req.taskHint = .dictation
      if locale.hasPrefix("de") { req.contextualStrings = ["Magerquark", "Skyr", "Döner", "Brötchen", "Franzbrötchen", "Hafermilch", "Currywurst", "Proteinshake"] }
      let input = engine.inputNode, format = input.outputFormat(forBus: 0)
      guard format.sampleRate > 0, format.channelCount > 0 else { throw NSError(domain: "mampf", code: 1) }
      input.removeTap(onBus: 0)
      Self.tap(input, format: format, request: req)
      engine.prepare()
      try engine.start()
      request = req
      last = ""
      task = Self.recognize(rec, req) { [weak self] text, final, failed in
        Task { @MainActor in self?.handle(text: text, final: final, failed: failed) }
      }
      wait(6)
      return ["ok": true]
    } catch {
      cleanUp()
      return ["err": "unavailable"]
    }
  }

  /// Der Tap läuft auf dem Audio-Thread, deshalb außerhalb des MainActors erstellen.
  private nonisolated static func tap(_ input: AVAudioInputNode, format: AVAudioFormat, request: SFSpeechAudioBufferRecognitionRequest) {
    input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in request.append(buffer) }
  }

  // Die Rückrufe von iOS kommen auf anderen Threads, deshalb auch diese außerhalb des MainActors.
  private nonisolated static func askSpeech() async -> Bool {
    await withCheckedContinuation { c in SFSpeechRecognizer.requestAuthorization { c.resume(returning: $0 == .authorized) } }
  }

  private nonisolated static func recognize(_ rec: SFSpeechRecognizer, _ req: SFSpeechAudioBufferRecognitionRequest,
                                            _ on: @escaping @Sendable (String?, Bool, Bool) -> Void) -> SFSpeechRecognitionTask {
    rec.recognitionTask(with: req) { result, error in on(result?.bestTranscription.formattedString, result?.isFinal ?? false, error != nil) }
  }

  private nonisolated static func askMic() async -> Bool {
    if #available(iOS 17.0, *) { return await AVAudioApplication.requestRecordPermission() }
    return await withCheckedContinuation { c in AVAudioSession.sharedInstance().requestRecordPermission { c.resume(returning: $0) } }
  }

  func stop() { finish() }

  private func handle(text: String?, final: Bool, failed: Bool) {
    guard task != nil else { return }
    if let text, !text.isEmpty, text != last {
      last = text
      send(["text": text, "final": false, "state": "on"])
      wait(1.8)
    }
    if final || failed { finish() }
  }

  private func wait(_ seconds: Double) {
    silence?.invalidate()
    silence = Timer.scheduledTimer(withTimeInterval: seconds, repeats: false) { [weak self] _ in
      Task { @MainActor in self?.finish() }
    }
  }

  private func finish() {
    guard task != nil else { return }
    cleanUp()
    send(["text": last, "final": true, "state": "idle"])
  }

  private func cleanUp() {
    silence?.invalidate(); silence = nil
    if engine.isRunning { engine.stop() }
    engine.inputNode.removeTap(onBus: 0)
    request?.endAudio(); request = nil
    task?.cancel(); task = nil
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
  }
}
