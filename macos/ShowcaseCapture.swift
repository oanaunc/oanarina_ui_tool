import AppKit
import WebKit

/// Pictures of the real app for the store listing and the website. Part of the check build only.
/// The build puts projects and plan.json in Resources/showcase, and each picture leaves as one base64 line on stdout.
extension Studio {
    var wantsShowcase:Bool {acceptanceFilter==["showcase"]}
    func runShowcase(_ document:DocumentWindow){
        guard let folder=Bundle.main.resourceURL?.appendingPathComponent("showcase"),let data=try? Data(contentsOf:folder.appendingPathComponent("plan.json")),let plan=try? JSONSerialization.jsonObject(with:data) as? [[String:String]] else{smokeFail("showcase plan")}
        document.window.setContentSize(NSSize(width:1440,height:900));document.window.center()
        func shoot(_ index:Int){
            guard index<plan.count else{fflush(stdout);exit(0)}
            guard let name=plan[index]["name"],let project=plan[index]["project"],let raw=try? String(contentsOf:folder.appendingPathComponent(project),encoding:.utf8) else{smokeFail("showcase entry \(index)")}
            loadDocument(document,raw){
                self.page(document,(plan[index]["script"] ?? "")+";await new Promise(r=>setTimeout(r,900));return true;"){_ in
                    let configuration=WKSnapshotConfiguration();configuration.afterScreenUpdates=true;configuration.snapshotWidth=NSNumber(value:2880/(document.window.backingScaleFactor))
                    document.web.takeSnapshot(with:configuration){image,_ in
                        guard let cg=image?.cgImage(forProposedRect:nil,context:nil,hints:nil),let png=NSBitmapImageRep(cgImage:cg).representation(using:.png,properties:[:]) else{self.smokeFail("showcase picture "+name)}
                        print("forma-picture \(name) \(png.base64EncodedString())");shoot(index+1)
                    }
                }
            }
        }
        later(0.5){shoot(0)}
    }
}
