import Foundation
import Security
import WidgetKit

/// Übergibt den Stand von heute an das Widget, über einen gemeinsamen Schlüsselbund-Eintrag (Gruppe aus der Info.plist).
enum MampfWidgetData {
  private static var last = ""

  static func save(_ json: String) -> [String: Any] {
    guard let group = Bundle.main.object(forInfoDictionaryKey: "MampfShared") as? String else { return ["err": "unavailable"] }
    if json == last { return ["ok": true] }
    let query: [CFString: Any] = [
      kSecClass: kSecClassGenericPassword, kSecAttrService: "mampf-widget", kSecAttrAccount: "today", kSecAttrAccessGroup: group,
    ]
    let value: [CFString: Any] = [kSecValueData: Data(json.utf8), kSecAttrAccessible: kSecAttrAccessibleAfterFirstUnlock]
    var status = SecItemUpdate(query as CFDictionary, value as CFDictionary)
    if status == errSecItemNotFound { status = SecItemAdd(query.merging(value) { $1 } as CFDictionary, nil) }
    guard status == errSecSuccess else { return ["err": "keychain \(status)"] }
    last = json
    WidgetCenter.shared.reloadAllTimelines()
    return ["ok": true]
  }
}
