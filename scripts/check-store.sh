#!/bin/bash
# Runs one native self-check in the sandboxed check build. Build it first with scripts/package-store.sh check.
#   scripts/check-store.sh smoke-test        FORMA_ACCEPTANCE=save,export scripts/check-store.sh acceptance-smoke-test
# The checks share one port, so run them one at a time.
set -uo pipefail
cd "$(dirname "$0")/.."
APP=build/store/check/Forma.app/Contents/MacOS/OanarinaUITool
"$APP" "--$1" 2>&1 | while IFS= read -r line; do
 case "$line" in
  "forma-check-kill "*) kill -9 "${line#forma-check-kill }" ;;
  *) printf '%s\n' "$line" ;;
 esac
done
exit "${PIPESTATUS[0]}"
