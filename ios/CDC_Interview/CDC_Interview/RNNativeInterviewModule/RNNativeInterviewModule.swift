import Foundation
import React

// Native module implementation (Swift) used by Objective-C++ wrapper to expose
// fetchPriceList to React Native.

// Responsibilities:
// 1. Decide which JSON file to load based on feature flag (include EUR or not)
// 2. Parse JSON into a JS-friendly array of dictionaries
// 4. Return structure matching the JS interface: { id, name, usd, eur?, tags }

public class RNNativeInterviewModuleImpl: NSObject {
    // MARK: - Dependencies
    // Lazily resolve the feature flag provider via DI container; may be nil if not registered.
    private var featureFlagProvider: FeatureFlagProvider? {
        Dependency.shared.resolve(FeatureFlagProvider.self)
    }

    // Exposed to Objective-C as a promise method.
    // resolve: Called with [[String: Any]] on success
    // reject: Called with (code, message, error) on failure
    @objc
    public func fetchPriceList(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        let includeEUR = featureFlagProvider?.getValue(falg: .supportEUR) ?? false
        Task {
            do {
                let result: [[String: Any]]
                if includeEUR {
                    // AllPriceUseCase returns AllPrice.Price with nested price record
                    let items = try await AllPriceUseCase.shared.fetchItemsAsync()
                    result = items.map { price in
                        var dict: [String: Any] = [
                            "id": price.id,
                            "name": price.name,
                            "usd": NSDecimalNumber(decimal: price.price.usd).doubleValue,
                            "tags": price.tags.map { $0.rawValue }
                        ]
                        dict["eur"] = NSDecimalNumber(decimal: price.price.eur).doubleValue
                        return dict
                    }
                } else {
                    // USDPriceUseCase returns USDPrice.Price with flat usd
                    let items = try await USDPriceUseCase.shared.fetchItemsAsync()
                    result = items.map { price in
                        [
                            "id": price.id,
                            "name": price.name,
                            "usd": NSDecimalNumber(decimal: price.usd).doubleValue,
                            "tags": price.tags.map { $0.rawValue }
                        ]
                    }
                }
                DispatchQueue.main.async { resolve(result) }
            } catch {
                DispatchQueue.main.async { reject("usecase_error", error.localizedDescription, error) }
            }
        }
    }
}
