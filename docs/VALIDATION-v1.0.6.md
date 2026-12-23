# Forma 1.0.6 validation

Forma 1.0.6 adds four example projects, quicker sticky notes, whiteboard items that step aside, and file previews that show their photographs and text in the Mac app.

## Installer

`Forma-1.0.6.dmg` is 42,720,888 bytes, SHA-256 `d21e598092a8296823c46072a9d389910d3b684b4e6bbd5badb8077711a514cd`, build 25, from commit `5c4fc92`. Apple notarization returned Accepted for the app and the disk image, the tickets are stapled, and Gatekeeper reports Notarized Developer ID. The app on the read-only disk image matches the signed build file for file (393 files).

The bundle identifier and the address the editor loads from are the same as in 1.0.5, so files kept in the app stay where they are.

## Results

| Check | Result |
| --- | --- |
| Core tests | 4,803 passed |
| Browser interaction checks in Chromium | 2,890 passed, 3 skipped, 2 failed. Explained below |
| MCP tests | 136 passed |
| Smoke, from the read-only disk image | Passed 4 of 5 runs. Explained below |
| Lifecycle | 37 passed |
| Clipboard | 38 passed |
| Renderer restart | 3 passed |
| Integration | 86 passed |
| Acceptance | 130 checks passed in one run. The `open-lag` and `spec-file` groups need files that were not supplied |

The native checks ran from the read-only disk image.

## Failures

- The full Chromium run came before the last two commits, which changed file previews, the Templates pictures and how the App Store edition loads its files. After them, 90 related checks and the 10 local tools checks passed; the full run was not repeated. The two failures come and go, and also occur without the 1.0.6 changes.
- The first smoke run stopped while waiting for a native zoom command to settle, as it sometimes did on 1.0.4 and 1.0.5. The next four runs passed.

## Not verified

- WebKit browser checks, Quick Look, Spotlight and design file import were not run for this version.
- Physical trackpads, tablets, VoiceOver speech, printers, Intel Macs and older macOS.
