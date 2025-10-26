import Foundation
import RxCocoa
import RxSwift

@objc enum FeatureFlagType: Int, Codable {
    case supportEUR = 0
}

@objcMembers
class FeatureFlagProvider: NSObject {
    let flagsRelay: BehaviorRelay<[FeatureFlagType: Bool]> = .init(
        value: [
            .supportEUR: false
        ]
    )
    
    func observeFlagValue(falg: FeatureFlagType) -> Observable<Bool> {
        flagsRelay.map { $0[falg] ?? false }
    }
    
    func getValue(falg: FeatureFlagType) -> Bool {
        flagsRelay.value[falg] ?? false
    }
    
    func update(falg: FeatureFlagType, newValue: Bool) {
        var existing = flagsRelay.value
        existing[falg] = newValue
        flagsRelay.accept(existing)
    }
}
