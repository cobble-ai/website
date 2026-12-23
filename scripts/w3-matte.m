// Finds the person in each frame, on this Mac (Apple's Vision). Used by scripts/w3-media.sh.
// clang -fobjc-arc -framework Foundation -framework Vision -framework CoreImage -framework CoreGraphics -framework ImageIO scripts/w3-matte.m -o <out>
// <out> <folder of png frames> <folder for the mattes>
#import <CoreImage/CoreImage.h>
#import <Foundation/Foundation.h>
#import <ImageIO/ImageIO.h>
#import <Vision/Vision.h>
int main(int n, char **a) {
  @autoreleasepool {
    NSString *in = @(a[1]), *out = @(a[2]);
    CIContext *ctx = [CIContext context];
    for (NSString *f in [[NSFileManager.defaultManager contentsOfDirectoryAtPath:in error:nil] sortedArrayUsingSelector:@selector(compare:)]) {
      if (![f hasSuffix:@".png"]) continue;
      VNGeneratePersonSegmentationRequest *r = [VNGeneratePersonSegmentationRequest new];
      r.qualityLevel = VNGeneratePersonSegmentationRequestQualityLevelAccurate;
      r.outputPixelFormat = kCVPixelFormatType_OneComponent8;
      NSError *e = nil;
      [[[VNImageRequestHandler alloc] initWithURL:[NSURL fileURLWithPath:[in stringByAppendingPathComponent:f]] options:@{}] performRequests:@[ r ] error:&e];
      if (!r.results.count) { NSLog(@"%@ nobody %@", f, e); continue; }
      CIImage *ci = [CIImage imageWithCVPixelBuffer:((VNPixelBufferObservation *)r.results.firstObject).pixelBuffer];
      [ctx writePNGRepresentationOfImage:ci toURL:[NSURL fileURLWithPath:[out stringByAppendingPathComponent:f]] format:kCIFormatRGBA8 colorSpace:CGColorSpaceCreateDeviceRGB() options:@{} error:&e];
      if (e) NSLog(@"%@", e);
    }
  }
}
