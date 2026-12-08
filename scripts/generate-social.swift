// Optional artwork regeneration on macOS: swift scripts/generate-social.swift
import AppKit
import Foundation
let size = NSSize(width: 1200, height: 630)
let image = NSImage(size: size)
image.lockFocus()
NSColor(calibratedRed: 0.03, green: 0.055, blue: 0.078, alpha: 1).setFill()
NSBezierPath(rect: NSRect(origin: .zero, size: size)).fill()
let mint = NSColor(calibratedRed: 0.65, green: 0.93, blue: 0.80, alpha: 1)
func text(_ text: String, _ x: CGFloat, _ y: CGFloat, _ font: NSFont, _ color: NSColor) {
 (text as NSString).draw(at: NSPoint(x:x,y:y), withAttributes:[.font:font,.foregroundColor:color])
}
text("satya", 70, 535, .systemFont(ofSize:34,weight:.bold), .white)
text("■", 161, 540, .systemFont(ofSize:12), mint)
text("DATA & AI ENGINEER", 73, 460, .monospacedSystemFont(ofSize:15,weight:.medium), mint)
text("Complex systems.", 68, 330, .systemFont(ofSize:66,weight:.medium), .white)
text("Clear impact.", 70, 240, NSFont(name:"Georgia-Italic",size:72)!, mint)
text("Satya Prakash Tadisetti", 73, 125, .systemFont(ofSize:21,weight:.medium), .white)
text("Data platforms  /  Distributed systems  /  Applied AI", 73, 78, .systemFont(ofSize:15), .gray)
let center = NSPoint(x:940,y:320)
let points = (0..<32).map { i -> NSPoint in
 let a = Double(i) * 2.39996
 let r = sqrt(Double(i)/31) * 188
 return NSPoint(x:center.x+cos(a)*r,y:center.y+sin(a)*r)
}
for (i,p) in points.enumerated() {
 for q in points.dropFirst(i+1) where hypot(p.x-q.x,p.y-q.y)<110 {
  mint.withAlphaComponent(0.25).setStroke()
  let path=NSBezierPath();path.move(to:p);path.line(to:q);path.lineWidth=1;path.stroke()
 }
 mint.withAlphaComponent(0.85).setFill()
 NSBezierPath(ovalIn:NSRect(x:p.x-3,y:p.y-3,width:6,height:6)).fill()
}
mint.withAlphaComponent(0.35).setStroke()
NSBezierPath(ovalIn:NSRect(x:center.x-200,y:center.y-200,width:400,height:400)).stroke()
image.unlockFocus()
let bitmap=NSBitmapImageRep(data:image.tiffRepresentation!)!
try bitmap.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"public/social-preview.png"))
