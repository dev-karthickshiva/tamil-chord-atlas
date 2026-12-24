import AppKit
import Foundation

struct Reel: Decodable {
    let title: String
    let subtitle: String
    let lines: [String]
    let website: String?
}

guard CommandLine.arguments.count == 4 else {
    fputs("Usage: swift render.swift input.json background.png output.png\n", stderr)
    exit(2)
}
let input = URL(fileURLWithPath: CommandLine.arguments[1])
let reel = try JSONDecoder().decode(Reel.self, from: Data(contentsOf: input))
guard !reel.title.isEmpty, !reel.lines.isEmpty, reel.lines.count <= 16,
      reel.lines.allSatisfy({ !$0.isEmpty && !$0.contains("\n") }),
      let bg = NSImage(contentsOfFile: CommandLine.arguments[2]) else {
    fputs("Provide a title, 1–16 nonempty single-line lyrics, and a valid background.\n", stderr)
    exit(2)
}
let green = NSColor(red: 0.12, green: 0.24, blue: 0.17, alpha: 1)
let clay = NSColor(red: 0.65, green: 0.32, blue: 0.21, alpha: 1)
let cream = NSColor(red: 0.99, green: 0.97, blue: 0.91, alpha: 1)
let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: 1080, pixelsHigh: 1920,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
    colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
let context = NSGraphicsContext(bitmapImageRep: bitmap)!
NSGraphicsContext.saveGraphicsState()
context.cgContext.translateBy(x: 0, y: 1920)
context.cgContext.scaleBy(x: 1, y: -1)
NSGraphicsContext.current = NSGraphicsContext(cgContext: context.cgContext, flipped: true)
bg.draw(in: NSRect(x: 0, y: 0, width: 1080, height: 1920), from: .zero,
        operation: .copy, fraction: 1, respectFlipped: true, hints: nil)

func rounded(_ rect: NSRect, _ radius: CGFloat, _ color: NSColor) {
    color.setFill()
    NSBezierPath(roundedRect: rect, xRadius: radius, yRadius: radius).fill()
}
func centered(_ value: String, y: CGFloat, size: CGFloat, font: String, color: NSColor, width: CGFloat = 920) {
    let paragraph = NSMutableParagraphStyle()
    paragraph.alignment = .center
    var fitted = size
    while fitted > 20 {
        let face = NSFont(name: font, size: fitted)!
        if (value as NSString).size(withAttributes: [.font: face]).width <= width { break }
        fitted -= 1
    }
    let attrs: [NSAttributedString.Key: Any] = [.font: NSFont(name: font, size: fitted)!,
        .foregroundColor: color, .paragraphStyle: paragraph]
    (value as NSString).draw(in: NSRect(x: (1080-width)/2, y: y, width: width, height: fitted*2), withAttributes: attrs)
}
func lyric(_ value: String, y: CGFloat, maxSize: CGFloat, rowHeight: CGFloat) {
    var size = maxSize
    let regex = try! NSRegularExpression(pattern: "\\[[^]]+\\]")
    func attributed(_ pointSize: CGFloat) -> NSMutableAttributedString {
        let result = NSMutableAttributedString(string: value, attributes: [
            .font: NSFont(name: "ArialMT", size: pointSize)!, .foregroundColor: green])
        for match in regex.matches(in: value, range: NSRange(location: 0, length: (value as NSString).length)) {
            result.addAttributes([.font: NSFont(name: "Arial-BoldMT", size: pointSize)!,
                                  .foregroundColor: clay], range: match.range)
        }
        return result
    }
    while size > 18 && attributed(size).size().width > 830 { size -= 0.5 }
    let result = attributed(size)
    guard result.size().width <= 830 else {
        fputs("A lyric line is too long to fit: \(value)\n", stderr)
        exit(2)
    }
    result.draw(in: NSRect(x: 125, y: y, width: 830, height: rowHeight))
}
rounded(NSRect(x: 65, y: 230, width: 950, height: 1400), 40, cream.withAlphaComponent(0.95))
centered("TAMIL CHORD ATLAS", y: 295, size: 34, font: "Arial-BoldMT", color: green)
centered(reel.title, y: 390, size: 82, font: "Georgia-Bold", color: green)
centered(reel.subtitle.uppercased(), y: 550, size: 26, font: "Arial-BoldMT", color: clay)
centered("LYRICS + CHORDS", y: 620, size: 27, font: "Arial-BoldMT", color: green)
rounded(NSRect(x: 100, y: 680, width: 880, height: 690), 20, NSColor.white.withAlphaComponent(0.6))
let spacing = min(CGFloat(48), CGFloat(640) / CGFloat(reel.lines.count))
let fontSize = min(CGFloat(31), spacing * 0.80)
for (index, value) in reel.lines.enumerated() {
    lyric(value, y: 700 + CGFloat(index) * spacing, maxSize: fontSize, rowHeight: spacing + 4)
}
centered("Follow the chords in brackets", y: 1368, size: 24, font: "ArialMT", color: green)
rounded(NSRect(x: 115, y: 1410, width: 850, height: 105), 18, green)
centered(reel.website ?? "tamilchordatlas.in", y: 1430, size: 51, font: "Arial-BoldMT", color: cream, width: 800)
centered("FIND THE FULL CHORD SHEET", y: 1550, size: 22, font: "Arial-BoldMT", color: green)
context.flushGraphics()
NSGraphicsContext.restoreGraphicsState()
try bitmap.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: CommandLine.arguments[3]))
