import AppKit
import WebKit

/// Pictures and films of the real app for the store listing and the website. Part of the check build only.
/// The build puts projects and plan.json in Resources/showcase, and each picture leaves as one base64 line on stdout.
extension Studio {
    var wantsShowcase:Bool {acceptanceFilter==["showcase"]}
    func runShowcase(_ document:DocumentWindow){
        guard let folder=Bundle.main.resourceURL?.appendingPathComponent("showcase"),let data=try? Data(contentsOf:folder.appendingPathComponent("plan.json")),let all=try? JSONSerialization.jsonObject(with:data) as? [[String:String]] else{smokeFail("showcase plan")}
        let only=ProcessInfo.processInfo.environment["FORMA_SHOWCASE"],plan=all.filter{only==nil||only==$0["name"]}
        document.window.center()
        func shoot(_ index:Int){
            guard index<plan.count else{fflush(stdout);exit(0)}
            let entry=plan[index],film=entry["film"]
            guard let name=entry["name"],let project=entry["project"],let raw=try? String(contentsOf:folder.appendingPathComponent(project),encoding:.utf8) else{smokeFail("showcase entry \(index)")}
            document.window.setContentSize(film==nil ? NSSize(width:1440,height:900):NSSize(width:1600,height:900))
            loadDocument(document,raw){
                self.page(document,(entry["script"] ?? "")+";await new Promise(r=>setTimeout(r,900));return true;"){_ in
                    guard let film else{self.picture(document,2880,jpeg:false){print("forma-picture \(name) \($0)");shoot(index+1)};return}
                    document.window.makeFirstResponder(document.web)
                    self.page(document,film+";return true;"){_ in self.roll(document,name,0){shoot(index+1)}}
                }
            }
        }
        later(0.5){shoot(0)}
    }
    private func picture(_ document:DocumentWindow,_ width:CGFloat,jpeg:Bool,_ then:@escaping(String)->Void){
        let configuration=WKSnapshotConfiguration();configuration.afterScreenUpdates=true;configuration.snapshotWidth=NSNumber(value:width/document.window.backingScaleFactor)
        document.web.takeSnapshot(with:configuration){image,_ in
            guard let cg=image?.cgImage(forProposedRect:nil,context:nil,hints:nil),let data=NSBitmapImageRep(cgImage:cg).representation(using:jpeg ? .jpeg:.png,properties:jpeg ? [.compressionFactor:0.96]:[:]) else{self.smokeFail("showcase picture")}
            then(data.base64EncodedString())
        }
    }
    /** One frame: ask the film for its events, send them as real input, then take the picture. */
    private func roll(_ document:DocumentWindow,_ name:String,_ frame:Int,_ then:@escaping()->Void){
        page(document,"return await window.__next();"){value in
            guard let body=value as? [String:Any],let events=body["events"] as? [[String:Any]] else{self.smokeFail("film step \(frame)")}
            if body["done"] as? Bool==true{then();return}
            for event in events{self.perform(document,event)}
            self.picture(document,1920,jpeg:true){print("forma-frame \(name) \(frame) \(Int(ProcessInfo.processInfo.systemUptime*1000)) \($0)");self.roll(document,name,frame+1,then)}
        }
    }
    private func perform(_ document:DocumentWindow,_ event:[String:Any]){
        let type=event["type"] as? String ?? ""
        if type=="key"{
            let named:[String:(String,UInt16)]=["return":("\r",36),"escape":("\u{1b}",53),"right":("\u{F703}",124),"left":("\u{F702}",123),"tab":("\t",48)]
            if let name=event["name"] as? String,let found=named[name]{key(document,found.0,found.1);return}
            if event["name"] as? String=="select-all"{NSApp.sendAction(#selector(NSResponder.selectAll(_:)),to:document.web,from:nil);return}
            if let text=event["text"] as? String{key(document,text,text==" " ? 49:0)};return
        }
        guard let x=event["x"] as? Double,let y=event["y"] as? Double else{return}
        let kinds:[String:NSEvent.EventType]=["move":.mouseMoved,"drag":.leftMouseDragged,"down":.leftMouseDown,"up":.leftMouseUp]
        guard let kind=kinds[type],let sent=NSEvent.mouseEvent(with:kind,location:document.web.convert(NSPoint(x:x,y:y),to:nil),modifierFlags:event["command"] as? Bool==true ? .command:[],timestamp:ProcessInfo.processInfo.systemUptime,windowNumber:document.window.windowNumber,context:nil,eventNumber:1,clickCount:event["count"] as? Int ?? 1,pressure:1) else{return}
        if kind == .mouseMoved{document.web.mouseMoved(with:sent)}else{document.window.sendEvent(sent)}
    }
}
