import Foundation
import HealthKit

/// Liest Schritte, Trainings und Gewicht aus Apple Health. Schreibt nichts.
enum MampfHealth {
  private static let store = HKHealthStore()
  private static let steps = HKQuantityType(.stepCount), weight = HKQuantityType(.bodyMass), energy = HKQuantityType(.activeEnergyBurned)

  static func ask() async -> [String: Any] {
    guard HKHealthStore.isHealthDataAvailable() else { return ["err": "unsupported"] }
    do {
      try await store.requestAuthorization(toShare: [], read: [steps, weight, energy, HKObjectType.workoutType()])
      return ["ok": true]
    } catch { return ["err": "unavailable"] }
  }

  static func read(days: Int) async -> [String: Any] {
    guard HKHealthStore.isHealthDataAvailable() else { return ["err": "unsupported"] }
    let cal = Calendar.current, today = cal.startOfDay(for: Date())
    guard let from = cal.date(byAdding: .day, value: -max(0, min(30, days - 1)), to: today) else { return ["err": "error"] }
    let range = HKQuery.predicateForSamples(withStart: from, end: nil, options: .strictStartDate)
    do {
      let workouts = try await HKSampleQueryDescriptor(predicates: [.workout(range)], sortDescriptors: [SortDescriptor(\.startDate)]).result(for: store)
      let weights = try await HKSampleQueryDescriptor(predicates: [.quantitySample(type: weight, predicate: range)], sortDescriptors: [SortDescriptor(\.startDate)]).result(for: store)
      var wOut: [[String: Any]] = [], inWorkout: [String: Double] = [:]
      for w in workouts {
        let d = key(w.startDate)
        let kcal = w.statistics(for: energy)?.sumQuantity()?.doubleValue(for: .kilocalorie()) ?? 0
        wOut.append(["id": w.uuid.uuidString, "d": d, "type": name(w.workoutActivityType), "min": Int((w.duration / 60).rounded()), "kcal": Int(kcal.rounded()), "t": Int(w.startDate.timeIntervalSince1970 * 1000)])
        // Schritte beim Laufen oder Wandern stecken schon im Training und dürfen nicht doppelt zählen.
        inWorkout[d, default: 0] += (try? await sum(from: w.startDate, to: w.endDate)) ?? 0
      }
      var sOut: [[String: Any]] = []
      var day = from
      while day <= today {
        let next = cal.date(byAdding: .day, value: 1, to: day)!, d = key(day)
        let n = max(0, ((try? await sum(from: day, to: next)) ?? 0) - (inWorkout[d] ?? 0))
        if n > 0 { sOut.append(["d": d, "n": Int(n)]) }
        day = next
      }
      let kg = weights.map { ["d": key($0.startDate), "kg": ($0.quantity.doubleValue(for: .gramUnit(with: .kilo)) * 10).rounded() / 10] as [String: Any] }
      return ["ok": ["steps": sOut, "workouts": wOut, "weights": kg]]
    } catch { return ["err": "unavailable"] }
  }

  private static func sum(from: Date, to: Date) async throws -> Double {
    let p = HKSamplePredicate.quantitySample(type: steps, predicate: HKQuery.predicateForSamples(withStart: from, end: to, options: .strictStartDate))
    return try await HKStatisticsQueryDescriptor(predicate: p, options: .cumulativeSum).result(for: store)?.sumQuantity()?.doubleValue(for: .count()) ?? 0
  }

  private static func key(_ d: Date) -> String {
    let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: d)
    return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
  }

  private static func name(_ t: HKWorkoutActivityType) -> String {
    switch t {
    case .running: return "Joggen"
    case .walking: return "Gehen"
    case .hiking: return "Wandern"
    case .cycling: return "Radfahren"
    case .swimming: return "Schwimmen"
    case .traditionalStrengthTraining, .functionalStrengthTraining: return "Krafttraining"
    case .coreTraining: return "Core-Training"
    case .highIntensityIntervalTraining: return "HIIT"
    case .yoga: return "Yoga"
    case .pilates: return "Pilates"
    case .soccer: return "Fußball"
    case .basketball: return "Basketball"
    case .tennis: return "Tennis"
    case .badminton: return "Badminton"
    case .volleyball: return "Volleyball"
    case .handball: return "Handball"
    case .tableTennis: return "Tischtennis"
    case .rowing: return "Rudern"
    case .elliptical: return "Crosstrainer"
    case .stairClimbing, .stairs: return "Treppensteigen"
    case .climbing: return "Klettern"
    case .boxing, .kickboxing: return "Boxen"
    case .martialArts: return "Kampfsport"
    case .cardioDance, .socialDance: return "Tanzen"
    case .downhillSkiing: return "Skifahren"
    case .snowboarding: return "Snowboarden"
    case .crossCountrySkiing: return "Langlauf"
    case .skatingSports: return "Skaten"
    case .jumpRope: return "Seilspringen"
    case .golf: return "Golf"
    default: return "Training"
    }
  }
}
