import ExpoModulesCore

public class MampfAppleAiModule: Module {
  public func definition() -> ModuleDefinition {
    Name("MampfAppleAi")

    Function("status") { AppleAICore.status() }

    // Antwortet immer mit JSON ({ ok } oder { err }), damit der Fehlercode bis in die Web-Oberfläche kommt.
    AsyncFunction("generate") { (request: String) async -> String in
      var out: [String: Any]
      let status = AppleAICore.status()
      if request.contains("\"analyze\":true") {
        // Bilderkennung (Vision) läuft auch ohne Apple Intelligence.
        out = ["ok": AppleAICore.analyze(requestJSON: request)]
      } else if status != "available" {
        out = ["err": status]
      } else {
        do { out = ["ok": try await AppleAICore.generate(requestJSON: request)] }
        catch AppleAIError.failed(let code, let message) { out = ["err": code, "msg": message] }
        catch { out = ["err": "error", "msg": String(describing: error)] }
      }
      let data = (try? JSONSerialization.data(withJSONObject: out)) ?? Data("{\"err\":\"error\"}".utf8)
      return String(decoding: data, as: UTF8.self)
    }
  }
}
