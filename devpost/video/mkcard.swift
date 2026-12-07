// Renders a tight transparent PNG with caption text, using Atkinson Hyperlegible (CoreText).
// This Mac's ffmpeg has no drawtext filter (no libfreetype), so cut.sh overlays these PNGs instead.
// Usage: mkcard <out.png> <style: title|lower|endcard> <fonts-dir> <line1> [line2]
import Foundation
import CoreText
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let a = CommandLine.arguments
guard a.count >= 5 else { FileHandle.standardError.write("usage: mkcard out.png style fontsdir line1 [line2]\n".data(using: .utf8)!); exit(2) }
let out = a[1], style = a[2], fdir = a[3]
let lines = Array(a[4...])

func font(_ file: String, _ size: CGFloat) -> CTFont {
    let url = URL(fileURLWithPath: fdir + "/" + file) as CFURL
    guard let prov = CGDataProvider(url: url), let cg = CGFont(prov) else { FileHandle.standardError.write("cannot load font \(file)\n".data(using: .utf8)!); exit(3) }
    return CTFontCreateWithGraphicsFont(cg, size, nil, nil)
}
let cs = CGColorSpaceCreateDeviceRGB()
let white = CGColor(colorSpace: cs, components: [0.97, 0.98, 0.95, 1])!
let green = CGColor(colorSpace: cs, components: [0.55, 0.80, 0.35, 1])!

struct L { let line: CTLine; let w: CGFloat; let asc: CGFloat; let desc: CGFloat }
func make(_ s: String, _ f: CTFont) -> L {
    let attr = NSAttributedString(string: s, attributes: [NSAttributedString.Key(kCTFontAttributeName as String): f,
                                                          NSAttributedString.Key(kCTForegroundColorFromContextAttributeName as String): true])
    let ln = CTLineCreateWithAttributedString(attr)
    var asc: CGFloat = 0, desc: CGFloat = 0, lead: CGFloat = 0
    let w = CGFloat(CTLineGetTypographicBounds(ln, &asc, &desc, &lead))
    return L(line: ln, w: w, asc: asc, desc: desc)
}
var items: [L] = []; var gap: CGFloat = 12; var pad: CGFloat = 28; var pill = true; var accent = true
switch style {
case "title":
    items = [make(lines[0], font("AtkinsonHyperlegible-Bold.ttf", 96))]
    if lines.count > 1 { items.append(make(lines[1], font("AtkinsonHyperlegible-Regular.ttf", 40))) }
    pill = false; accent = false; pad = 30
case "endcard":
    items = [make(lines[0], font("AtkinsonHyperlegible-Bold.ttf", 64))]
    if lines.count > 1 { items.append(make(lines[1], font("AtkinsonHyperlegible-Regular.ttf", 30))) }
    gap = 10; pad = 34
default: // lower
    items = lines.map { make($0, font("AtkinsonHyperlegible-Regular.ttf", 34)) }
    gap = 8; pad = 24
}
let textW = items.map { $0.w }.max()!
let textH = items.reduce(0) { $0 + $1.asc + $1.desc } + gap * CGFloat(items.count - 1)
let accentW: CGFloat = accent ? 10 : 0, accentGap: CGFloat = accent ? 18 : 0
let W = Int(ceil(textW + pad * 2 + accentW + accentGap)), H = Int(ceil(textH + pad * 1.4))
guard let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: 0, space: cs,
                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { exit(4) }
ctx.setAllowsFontSmoothing(false)
if pill {
    ctx.setFillColor(CGColor(colorSpace: cs, components: [0.04, 0.08, 0.05, 0.76])!)
    let r = CGRect(x: 0, y: 0, width: W, height: H)
    ctx.addPath(CGPath(roundedRect: r, cornerWidth: 18, cornerHeight: 18, transform: nil)); ctx.fillPath()
    if accent {
        ctx.setFillColor(green)
        ctx.fill(CGRect(x: pad * 0.7, y: CGFloat(H) * 0.18, width: accentW, height: CGFloat(H) * 0.64))
    }
}
var y = CGFloat(H) - pad * 0.7
let x0 = pad + accentW + accentGap
for it in items {
    y -= it.asc
    if !pill { // soft shadow for text on the picture
        ctx.saveGState(); ctx.setShadow(offset: CGSize(width: 0, height: -3), blur: 12, color: CGColor(gray: 0, alpha: 0.75))
        ctx.setFillColor(white); ctx.textPosition = CGPoint(x: x0, y: y); CTLineDraw(it.line, ctx); ctx.restoreGState()
    } else {
        ctx.setFillColor(white); ctx.textPosition = CGPoint(x: x0, y: y); CTLineDraw(it.line, ctx)
    }
    y -= it.desc + gap
}
guard let img = ctx.makeImage(), let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: out) as CFURL, UTType.png.identifier as CFString, 1, nil) else { exit(5) }
CGImageDestinationAddImage(dest, img, nil)
if !CGImageDestinationFinalize(dest) { exit(6) }
print("\(W)x\(H)")
