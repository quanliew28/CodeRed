// Launches an editor on a file whose text is solid green blocks, and times until that green is on screen.
// Same clock, same rule for every editor. usage: race OUT.png TIMEOUT EXE ARGS...
import CoreGraphics
import Foundation
import ImageIO
typealias Shot = @convention(c) (CGRect, UInt32, UInt32, UInt32) -> Unmanaged<CGImage>?
let grab = unsafeBitCast(dlsym(dlopen("/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics", RTLD_NOW), "CGWindowListCreateImage"), to: Shot.self)
let a = CommandLine.arguments
func now() -> Double { Double(clock_gettime_nsec_np(CLOCK_UPTIME_RAW)) / 1e6 }
func green(_ i: CGImage) -> Int {
    let w = i.width / 4, h = i.height / 4
    if w == 0 || h == 0 { return 0 }
    var px = [UInt8](repeating: 0, count: w * h * 4)
    let c = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    c.interpolationQuality = .none
    c.draw(i, in: CGRect(x: 0, y: 0, width: w, height: h))
    var n = 0
    for k in 0..<(w * h) where px[k*4+1] > 180 && px[k*4] < 140 && px[k*4+2] < 140 { n += 1 }
    return n
}
let p = Process()
p.executableURL = URL(fileURLWithPath: a[3]); p.arguments = Array(a.dropFirst(4))
p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice
let t0 = now()
try! p.run()
var seen = -1.0, done = -1.0, polls = 0
while now() - t0 < Double(a[2])! * 1000 && p.isRunning {
    let all = (CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]]) ?? []
    for w in all where (w[kCGWindowOwnerPID as String] as? Int32) == p.processIdentifier && (w[kCGWindowLayer as String] as? Int) == 0 {
        let b = w[kCGWindowBounds as String] as! [String: Double]
        if b["Width"]! < 300 || b["Height"]! < 200 { continue }
        if seen < 0 { seen = now() - t0 }
        polls += 1
        let t = now() - t0
        if let i = grab(.null, 8, w[kCGWindowNumber as String] as! UInt32, 1 | 16)?.takeRetainedValue(), green(i) > 400 {
            done = t
            let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, "public.png" as CFString, 1, nil)!
            CGImageDestinationAddImage(d, i, nil); CGImageDestinationFinalize(d)
        }
    }
    if done >= 0 { break }
    usleep(2000)
}
print(String(format: "%.0f %.0f %d", seen, done, polls))
p.terminate()
let stop = now(); while p.isRunning && now() - stop < 4000 { usleep(20000) }
if p.isRunning { kill(p.processIdentifier, SIGKILL) }
