import Foundation
import UserNotifications

/// Lokale Erinnerungen. Die Web-Oberfläche plant immer die nächsten Tage neu, alte Einträge werden ersetzt.
enum MampfNotify {
  static func ask() async -> [String: Any] {
    let ok = (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) ?? false
    return ok ? ["ok": true] : ["err": "not_granted"]
  }

  /// items: [{ id, title, body, at: Millisekunden seit 1970 }]
  static func set(_ items: [[String: Any]]) async -> [String: Any] {
    let center = UNUserNotificationCenter.current()
    let old = await center.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix("mampf-") }
    center.removePendingNotificationRequests(withIdentifiers: old)
    var n = 0
    for item in items.prefix(60) {
      guard let id = item["id"] as? String, let at = (item["at"] as? NSNumber)?.doubleValue else { continue }
      let date = Date(timeIntervalSince1970: at / 1000)
      guard date > Date() else { continue }
      let content = UNMutableNotificationContent()
      content.title = item["title"] as? String ?? "Mampf"
      content.body = item["body"] as? String ?? ""
      content.sound = .default
      let parts = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: date)
      let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
      if (try? await center.add(UNNotificationRequest(identifier: "mampf-" + id, content: content, trigger: trigger))) != nil { n += 1 }
    }
    return ["ok": n]
  }
}
