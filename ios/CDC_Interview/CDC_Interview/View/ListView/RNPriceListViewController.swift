import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import RxSwift

// View controller hosting the React Native root view (module: CDC_Interview)
class RNPriceListViewController: UIViewController {
    // Factory that creates / manages the React Native root view (New Architecture API)
    var reactNativeFactory: RCTReactNativeFactory?
    // Delegate supplying bundle URL & dependency provider to the factory
    var reactNativeFactoryDelegate: RCTReactNativeFactoryDelegate?
    private var featureFlagProvider: FeatureFlagProvider? { Dependency.shared.resolve(FeatureFlagProvider.self) }
    private let disposeBag = DisposeBag()
    
    override func viewDidLoad() {
        super.viewDidLoad()
        
        reactNativeFactoryDelegate = ReactNativeDelegate()
        // Attach a standard dependency provider
        reactNativeFactoryDelegate!.dependencyProvider = RCTAppDependencyProvider()
        // Create factory with the delegate
        reactNativeFactory = RCTReactNativeFactory(delegate: reactNativeFactoryDelegate!)
        // Create the React Native root view for the given module name and assign as controller's main view
        view = reactNativeFactory!.rootViewFactory.view(withModuleName: "CDC_Interview")
        
        self.tabBarItem.title = "Price List"
        // Subscribe to EUR support flag changes to update title
        featureFlagProvider?
            .observeFlagValue(falg: .supportEUR)
            .distinctUntilChanged()
            .subscribe(onNext: { [weak self] value in
                self?.updateTitle(supportEUR: value)
            })
            .disposed(by: disposeBag)
        updateTitle(supportEUR: featureFlagProvider?.getValue(falg: .supportEUR) ?? false)
    }
    
    // Update navigation bar (header) title
    private func updateTitle(supportEUR: Bool) {
        let base = "Price List"
        let full = supportEUR ? base + " (Support EUR: ✅)" : base
        self.navigationItem.title = full
    }
}

// Delegate providing JS bundle URL(s) for the React Native factory (supports debug vs release)
class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
    override func sourceURL(for bridge: RCTBridge) -> URL? { self.bundleURL() }

    override func bundleURL() -> URL? {
      #if DEBUG
      return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
      #else
      return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
      #endif
    }
}
