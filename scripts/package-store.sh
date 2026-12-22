#!/bin/bash
# Builds the sandboxed Mac App Store edition. It never touches build/Forma.app or the website installers.
#   scripts/package-store.sh check     sandboxed copy that keeps the native self-checks, for this Mac only
#   scripts/package-store.sh archive   Xcode archive for upload, without the self-checks
# STORE_BUILD sets CFBundleVersion, which must rise with every upload. REUSE_DIST=1 skips the editor build.
# See docs/MAC-APP-STORE.md.
set -euo pipefail
cd "$(dirname "$0")/.."
MODE="${1:-check}"
FLAGS=(-D FORMA_STORE)
case "$MODE" in
 check) BASE_ID=com.oanarinaldi.forma.check ;;
 archive) BASE_ID=com.oanarinaldi.forma; FLAGS+=(-D FORMA_SHIPPING) ;;
 *) echo "Usage: $0 [check|archive]" >&2; exit 2 ;;
esac
export BASE_ID
# Any team certificate works here: Xcode signs again for distribution when it exports the archive.
IDENTITY="${SIGNING_IDENTITY:-16B4420E76E5FB9B5EB8C984B5A54C07D7E8B739}"
[[ -n "${REUSE_DIST:-}" ]] || npm run build
WORK="build/store/$MODE"
APP="$WORK/Forma.app"
rm -rf "$WORK"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
ditto dist "$APP/Contents/Resources/editor"
# The helper runs outside the app and cannot work with a sandboxed one.
rm -f "$APP/Contents/Resources/editor/oanarina-mcp.zip"
cp LICENSE "$APP/Contents/Resources/LICENSE.txt"
cp public/icon.icns "$APP/Contents/Resources/icon.icns"
cp macos/store/PrivacyInfo.xcprivacy "$APP/Contents/Resources/PrivacyInfo.xcprivacy"
# Example projects for pictures of the app. See scripts/showcase.
if [[ "$MODE" == check && -n "${SHOWCASE_DIR:-}" ]]; then ditto "$SHOWCASE_DIR" "$APP/Contents/Resources/showcase"; fi
python3 scripts/stamp-store.py macos/Info.plist "$APP/Contents/Info.plist" "$BASE_ID" "${STORE_BUILD:-}"
SDK="$(xcrun --sdk macosx --show-sdk-path)"
SOURCES=(macos/main.swift macos/Edition.swift macos/ProjectFileSafety.swift macos/NodePasteboard.swift macos/LiveContext.swift macos/NativeIntegration.swift macos/NativeDrop.swift macos/NativeServices.swift macos/extensions/OuiProject.swift macos/extensions/OuiRenderer.swift)
[[ "$MODE" == archive ]] || SOURCES+=(macos/NativeSmoke.swift macos/ClipboardNativeSmoke.swift macos/IntegrationNativeSmoke.swift macos/ServicesNativeSmoke.swift macos/AcceptanceNativeSmoke.swift macos/ShowcaseCapture.swift)
pids=()
for arch in arm64 x86_64; do
 xcrun swiftc "${SOURCES[@]}" "${FLAGS[@]}" -O -g -module-name OanarinaUITool -sdk "$SDK" -target "$arch-apple-macos13.0" -framework AppKit -framework WebKit -framework PDFKit -o "$WORK/OanarinaUITool-$arch" &
 pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done
lipo -create "$WORK/OanarinaUITool-arm64" "$WORK/OanarinaUITool-x86_64" -output "$APP/Contents/MacOS/OanarinaUITool"
dsymutil "$APP/Contents/MacOS/OanarinaUITool" -o "$WORK/OanarinaUITool.dSYM" 2>/dev/null
strip -S "$APP/Contents/MacOS/OanarinaUITool"
bash scripts/build-mac-extensions.sh "$APP" "$IDENTITY" "$APP/Contents/Info.plist"
chmod -R a+rX "$APP"
xattr -cr "$APP"
codesign --force --options runtime --timestamp=none --entitlements macos/store/Forma.entitlements --sign "$IDENTITY" "$APP"
codesign --verify --deep --strict "$APP"
node scripts/check-brand.mjs --app "$APP"
if [[ "$MODE" == archive ]]; then
 ARCHIVE="$WORK/Forma.xcarchive"
 mkdir -p "$ARCHIVE/Products/Applications" "$ARCHIVE/dSYMs"
 ditto "$APP" "$ARCHIVE/Products/Applications/Forma.app"
 ditto "$WORK/OanarinaUITool.dSYM" "$ARCHIVE/dSYMs/OanarinaUITool.dSYM"
 python3 scripts/stamp-store.py --archive "$APP/Contents/Info.plist" "$ARCHIVE/Info.plist"
fi
printf 'Built %s\n' "$APP"
