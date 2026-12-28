import ExpoModulesCore

public class MampfNativeModule: Module {
  private lazy var speech = MampfSpeech { [weak self] in self?.sendEvent("speech", $0) }

  public func definition() -> ModuleDefinition {
    Name("MampfNative")
    Events("speech")

    // Eine Funktion für alles: Name + JSON hinein, JSON ({ ok } oder { err }) heraus.
    AsyncFunction("call") { (name: String, json: String) async -> String in
      let arg = ((try? JSONSerialization.jsonObject(with: Data(json.utf8))) as? [String: Any]) ?? [:]
      var out: [String: Any]
      switch name {
      case "speechStart": out = await self.speech.start(locale: arg["locale"] as? String ?? "de-DE")
      case "speechStop": await self.speech.stop(); out = ["ok": true]
      case "notifyAsk": out = await MampfNotify.ask()
      case "notifySet": out = await MampfNotify.set(arg["items"] as? [[String: Any]] ?? [])
      case "healthAsk": out = await MampfHealth.ask()
      case "healthRead": out = await MampfHealth.read(days: arg["days"] as? Int ?? 3)
      case "widget": out = MampfWidgetData.save(json)
      default: out = ["err": "unknown"]
      }
      let data = (try? JSONSerialization.data(withJSONObject: out)) ?? Data("{\"err\":\"error\"}".utf8)
      return String(decoding: data, as: UTF8.self)
    }
  }
}
