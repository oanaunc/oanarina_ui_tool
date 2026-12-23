# Mac App Store edition

Forma ships in two editions from the same source.

| | Website edition | App Store edition |
| --- | --- | --- |
| Bundle identifier | `com.oanarinaldi.uitool` | `com.oanarinaldi.forma` |
| Local server | 127.0.0.1:51981 | none, `forma-app://editor` |
| App Sandbox | no | yes |
| Built by | `scripts/build-mac.sh`, `scripts/package-mac.sh` | `scripts/package-store.sh` |

The separate identifier and port let both sit on one Mac. Their recovery copies, preferences and local files are separate too: nothing moves from one to the other, so save a `.oui` file to carry work across.

## What differs

- `FORMA_STORE` selects the edition in Swift (`macos/Edition.swift`), and the page learns it from the bridge (`src/edition.ts`).
- Files and folders a person picks stay reachable after a relaunch through security-scoped bookmarks, kept in the app's own preferences.
- Saves use file coordination, because a sandboxed app cannot make the sibling `.oanarina-mcp.lock`.
- The outside helper, live context, the feature register and the website installer links are hidden. They need files next to the project, or programs outside the sandbox.
- `FORMA_SHIPPING` leaves the native self-checks out of the uploaded app.

## Build and check

    scripts/package-store.sh check
    scripts/check-store.sh smoke-test
    FORMA_ACCEPTANCE=save,export scripts/check-store.sh acceptance-smoke-test

The checks share one port and use real events, so run them one at a time on a quiet Mac. Their files sit in the app's container, so they cannot prove access to files elsewhere. Check that by hand: open a project from another folder, quit, reopen the app, edit and save.

On 1.0.6 build 25 every acceptance group passed on macOS 27. Real clicks and keys from someone using the Mac make groups fail at random, so rerun a failed group alone.

## Upload

    STORE_BUILD=26 scripts/package-store.sh archive
    xcodebuild -exportArchive -archivePath build/store/archive/Forma.xcarchive -exportOptionsPlist <options> -exportPath <folder> -allowProvisioningUpdates

`STORE_BUILD` must rise with every upload. The options file sets `method` to `app-store-connect`, automatic signing, the team and `destination` to `upload`. Build 23 of 1.0.5 was the first upload; 1.0.6 is build 25. Apple stopped build 23 over `com.apple.security.network.server`, so the store edition no longer has a local server: `EditorFiles` in `macos/Edition.swift` hands the bundled files to WebKit under `forma-app://editor`. The website edition keeps `127.0.0.1:51981`, because existing local files are stored under that address.

The listing text is in `docs/app-store`. The store pictures come from the check build: `scripts/showcase/build.mjs` makes the example projects, `SHOWCASE_DIR` adds them with a `plan.json` to the check app, and `FORMA_ACCEPTANCE=showcase` prints each picture as base64. `scripts/showcase/films.mjs <projects folder>` writes that plan with the pictures and four films; `FORMA_SHOWCASE=film-design` runs one entry. A film prints one JPEG per frame as `forma-frame <name> <number> <ms> <base64>`, sent with real mouse and key events; assemble at 30 fps and convert the JPEG colors to BT.709.
