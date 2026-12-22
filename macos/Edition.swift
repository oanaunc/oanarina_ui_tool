import Foundation

/** What differs between the website app and the sandboxed Mac App Store app. `FORMA_STORE` is set by scripts/package-store.sh.
 * The store app has its own identifier and port, so both can be installed and run on one Mac without sharing local data. */
enum Edition {
    #if FORMA_STORE
    static let isStore=true,name="store",port:UInt16=51983
    #else
    static let isStore=false,name="website",port:UInt16=51981
    #endif
    /** Commands that need a program outside the sandbox, or that describe the website release. */
    static let hiddenCommands:Set<String>=isStore ? ["mcp","roadmap","native-live-context"]:[]
}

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
