#import "RNNativeInterviewModule.h"
#import "CDC_Interview-Swift.h"

// Legacy Objective-C++ implementation bridging to Swift impl.
@interface RNNativeInterviewModule ()
@property(nonatomic, strong) RNNativeInterviewModuleImpl *impl;
@end

@implementation RNNativeInterviewModule

RCT_EXPORT_MODULE(NativeInterviewModule);

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeInterviewModuleSpecJSI>(
      params);
}

- (instancetype)init {
  self = [super init];
  if (self) {
    _impl = [[RNNativeInterviewModuleImpl alloc] init];
  }
  return self;
}

- (void)fetchPriceList:(RCTPromiseResolveBlock)resolve
                reject:(RCTPromiseRejectBlock)reject {
  [_impl fetchPriceList:resolve reject:reject];
}

@end
