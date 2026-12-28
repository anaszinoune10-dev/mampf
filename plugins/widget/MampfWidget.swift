import Security
import SwiftUI
import WidgetKit

/// Stand von heute, geschrieben von der App (modules/mampf-native).
struct Today: Decodable {
  var d = "", goal = 2000.0, base = 2000.0, eaten = 0.0
  var quiet = false

  static func load(for date: Date) -> Today {
    let query: [CFString: Any] = [
      kSecClass: kSecClassGenericPassword, kSecAttrService: "mampf-widget", kSecAttrAccount: "today",
      kSecAttrAccessGroup: Bundle.main.object(forInfoDictionaryKey: "MampfShared") as? String ?? "", kSecReturnData: true,
    ]
    var found: CFTypeRef?
    SecItemCopyMatching(query as CFDictionary, &found)
    guard let data = found as? Data, var t = try? JSONDecoder().decode(Today.self, from: data) else { return Today() }
    let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
    // Neuer Tag, App noch nicht geöffnet: volles Ziel zeigen.
    if t.d != String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!) { t.eaten = 0; t.goal = t.base }
    return t
  }
}

struct Entry: TimelineEntry { let date: Date; let today: Today }

struct Provider: TimelineProvider {
  func placeholder(in context: Context) -> Entry { Entry(date: Date(), today: Today(eaten: 800)) }
  func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) {
    completion(context.isPreview ? placeholder(in: context) : Entry(date: Date(), today: .load(for: Date())))
  }
  func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
    let now = Date(), midnight = Calendar.current.startOfDay(for: now.addingTimeInterval(86400))
    completion(Timeline(entries: [Entry(date: now, today: .load(for: now)), Entry(date: midnight, today: .load(for: midnight))], policy: .after(midnight.addingTimeInterval(3600))))
  }
}

private let ink = Color(red: 0.086, green: 0.078, blue: 0.071)
private let yellow = Color(red: 1, green: 0.78, blue: 0.173)

struct Ring: View {
  let today: Today
  var body: some View {
    let left = today.goal - today.eaten, part = min(1, max(0, today.eaten / max(1, today.goal)))
    ZStack {
      Circle().stroke(ink.opacity(0.12), lineWidth: 10)
      Circle().trim(from: 0, to: part).stroke(ink, style: StrokeStyle(lineWidth: 10, lineCap: .round)).rotationEffect(.degrees(-90))
      VStack(spacing: 0) {
        if today.quiet {
          Text(part < 0.35 ? "Leer" : part < 0.75 ? "Halb voll" : "Voll").font(.system(size: 17, weight: .heavy))
          Text("dein Teller").font(.system(size: 11, weight: .medium))
        } else {
          Text(Int(abs(left).rounded()).formatted(.number.locale(Locale(identifier: "de_DE")))).font(.system(size: 24, weight: .heavy)).minimumScaleFactor(0.6).lineLimit(1)
          Text(left >= 0 ? "kcal übrig" : "kcal drüber").font(.system(size: 11, weight: .medium))
        }
      }.padding(12)
    }.foregroundStyle(ink).padding(5)
  }
}

struct MampfWidgetView: View {
  @Environment(\.widgetFamily) private var family
  let entry: Entry

  var body: some View {
    Group {
      if family == .systemMedium {
        HStack(spacing: 16) {
          Ring(today: entry.today)
          VStack(spacing: 8) {
            button("Foto", "camera.fill", "mampf://foto")
            button("Barcode", "barcode.viewfinder", "mampf://scan")
            button("Coach", "bubble.left.fill", "mampf://coach")
          }
        }
      } else {
        Ring(today: entry.today).widgetURL(URL(string: "mampf://foto"))
      }
    }.containerBackground(yellow, for: .widget)
  }

  private func button(_ text: String, _ icon: String, _ url: String) -> some View {
    Link(destination: URL(string: url)!) {
      Label(text, systemImage: icon).font(.system(size: 14, weight: .bold)).foregroundStyle(yellow)
        .frame(maxWidth: .infinity, maxHeight: .infinity).background(ink, in: RoundedRectangle(cornerRadius: 12))
    }
  }
}

@main
struct MampfWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "MampfToday", provider: Provider()) { MampfWidgetView(entry: $0) }
      .configurationDisplayName("Mampf heute").description("Übrige Kalorien und schneller Eintrag.")
      .supportedFamilies([.systemSmall, .systemMedium])
  }
}
