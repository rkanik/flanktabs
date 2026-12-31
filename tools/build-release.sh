#!/bin/bash
#
# Build and package extension for Chrome Web Store submission
#
# Usage:
#   ./tools/build-release.sh
#
# Output:
#   releases/flanktabs-{version}.zip
#
# The zip contains the dist/ files at the archive root, so manifest.json
# is at the top level. Chrome Web Store rejects a zip that wraps dist/.

set -euo pipefail

cd "$(dirname "$0")/.."

VERSION=$(grep '"version"' public/manifest.json | sed 's/.*: "\([^"]*\)".*/\1/')

echo "Building version ${VERSION}..."

# One-shot production build. `npm run build` is watch mode and never exits.
npm run build:release

# Require a successful Vite output before packaging.
if [ ! -f dist/manifest.json ]; then
    echo "dist/manifest.json is missing. Build did not produce an extension package."
    exit 1
fi

mkdir -p releases

ZIPFILE="releases/flanktabs-${VERSION}.zip"
rm -f "$ZIPFILE"

# Prefer Info-ZIP when present. Fall back to Python so Windows Git Bash still works.
if command -v zip >/dev/null 2>&1; then
    (
        cd dist
        zip -r "../$ZIPFILE" .
    )
else
    python - "$ZIPFILE" <<'PY'
import sys
import zipfile
from pathlib import Path

zip_path = Path(sys.argv[1])
dist = Path("dist")

# Store every built file relative to dist/, so the archive root is the extension root.
with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
    for path in dist.rglob("*"):
        if path.is_file():
            archive.write(path, path.relative_to(dist).as_posix())
PY
fi

echo ""
echo "Build complete: $ZIPFILE"
echo "Ready for Chrome Web Store submission"
