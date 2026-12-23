import Foundation
import WebKit

/** What differs between the website app and the sandboxed Mac App Store app. `FORMA_STORE` is set by scripts/package-store.sh.
 * The store app has its own identifier and address, so both can be installed and run on one Mac without sharing local data.
 * It hands the bundled editor files straight to WebKit. The website app keeps its loopback address, because people's local files are stored under it. */
enum Edition {
    #if FORMA_STORE
    static let isStore=true,name="store",origin="forma-app://editor"
    #else
    static let isStore=false,name="website",port:UInt16=51981,origin="http://127.0.0.1:51981"
    #endif
    private static let address=URL(string:origin)!
    static func isEditor(_ url:URL)->Bool {url.scheme==address.scheme&&url.host==address.host&&url.port==address.port}
    static func isEditor(_ origin:WKSecurityOrigin)->Bool {origin.protocol==address.scheme&&origin.host==address.host&&origin.port==(address.port ?? 0)}
    /** Commands that need a program outside the sandbox, or that describe the website release. */
    static let hiddenCommands:Set<String>=isStore ? ["mcp","roadmap","native-live-context"]:[]
}

/** The editor's own read-only files inside the app bundle. */
enum EditorFile {
    /** nil for anything that would leave the folder. */
    static func at(_ path:String,in root:URL)->URL? {
        guard !path.contains("\0"),!path.contains("\\") else{return nil}
        let root=root.standardizedFileURL,file=root.appendingPathComponent(path.isEmpty||path=="/" ? "index.html":String(path.dropFirst())).standardizedFileURL
        return file.path.hasPrefix(root.path+"/") ? file:nil
    }
    static func mime(_ file:URL)->String {["html":"text/html; charset=utf-8","js":"text/javascript; charset=utf-8","css":"text/css; charset=utf-8","json":"application/json","svg":"image/svg+xml","png":"image/png","jpg":"image/jpeg","ttf":"font/ttf","woff2":"font/woff2","zip":"application/zip"][file.pathExtension] ?? "application/octet-stream"}
}

#if FORMA_STORE
/** Nothing listens on the network: WebKit asks the app itself for each file. */
final class EditorFiles:NSObject,WKURLSchemeHandler {
    let root:URL
    private var active=Set<ObjectIdentifier>()
    init(root:URL){self.root=root}
    func webView(_ webView:WKWebView,start task:WKURLSchemeTask){
        guard let url=task.request.url,Edition.isEditor(url),["GET","HEAD"].contains(task.request.httpMethod ?? "GET"),let file=EditorFile.at(url.path,in:root) else{task.didFailWithError(URLError(.badURL));return}
        let id=ObjectIdentifier(task);active.insert(id)
        DispatchQueue.global(qos:.userInitiated).async{
            let bytes=try? Data(contentsOf:file)
            DispatchQueue.main.async{
                /* WebKit raises an exception for any answer to a task it has stopped. */
                guard self.active.remove(id) != nil else{return}
                let body=bytes ?? Data("Not found".utf8)
                guard let response=HTTPURLResponse(url:url,statusCode:bytes==nil ? 404:200,httpVersion:"HTTP/1.1",headerFields:["Content-Type":EditorFile.mime(file),"Content-Length":String(body.count),"X-Content-Type-Options":"nosniff"]) else{task.didFailWithError(URLError(.badServerResponse));return}
                task.didReceive(response);if task.request.httpMethod != "HEAD"{task.didReceive(body)};task.didFinish()
            }
        }
    }
    func webView(_ webView:WKWebView,stop task:WKURLSchemeTask){active.remove(ObjectIdentifier(task))}
}
extension Studio {
    func startEditorFiles(_ ready:@escaping(Error?)->Void)throws{ready(nil)}
    func serveEditorFiles(_ config:WKWebViewConfiguration){config.setURLSchemeHandler(EditorFiles(root:resources),forURLScheme:"forma-app")}
}
#else
extension Studio {
    func startEditorFiles(_ ready:@escaping(Error?)->Void)throws{let local=try LocalServer(root:resources);server=local;local.start(ready)}
    func serveEditorFiles(_ config:WKWebViewConfiguration){}
}
#endif

/** Files a person chose stay reachable after a relaunch through security-scoped bookmarks, kept only in this app's preferences.
 * Outside the sandbox every call is a no-op. */
enum FileAccess {
    private static var held=Set<String>()
    /** Access lasts until quit: a window, its saves and its versions all return to the same file. */
    static func begin(_ url:URL){guard Edition.isStore,!held.contains(url.path),url.startAccessingSecurityScopedResource() else{return};held.insert(url.path)}
    static func bookmark(_ url:URL?)->Data? {guard Edition.isStore,let url else{return nil};return try? url.bookmarkData(options:.withSecurityScope,includingResourceValuesForKeys:nil,relativeTo:nil)}
    /** A moved or renamed file comes back at its new place. */
    static func resolve(_ data:Data)->URL? {
        guard Edition.isStore else{return nil};var stale=false
        guard let url=try? URL(resolvingBookmarkData:data,options:[.withSecurityScope,.withoutUI],relativeTo:nil,bookmarkDataIsStale:&stale) else{return nil}
        begin(url);return url.standardizedFileURL.resolvingSymlinksInPath()
    }
}

#if FORMA_SHIPPING
import AppKit
/** The native self-checks reach into WebKit internals, so the build sent to Apple leaves them out. */
extension Studio {
    func runSmoke(_ document:DocumentWindow){}
    func finishLifecycleSmoke(){}
}
#endif
