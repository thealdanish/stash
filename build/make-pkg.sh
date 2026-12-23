#!/usr/bin/env bash
# Builds dist/<name>.pkg - one-click macOS installer for the Stash panel.
set -euo pipefail
OUT="${1:-Stash-Setup-mac}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
EXT="Library/Application Support/Adobe/CEP/extensions/Stash"
mkdir -p "$WORK/root/$EXT" "$WORK/scripts" "$ROOT/dist"
cp -R "$ROOT/extension/" "$WORK/root/$EXT/"

cat > "$WORK/scripts/postinstall" <<'EOF'
#!/bin/bash
chmod -R a+rX "/Library/Application Support/Adobe/CEP/extensions/Stash"
U="$(stat -f "%Su" /dev/console 2>/dev/null || true)"
if [ -n "$U" ] && [ "$U" != "root" ]; then
  H="$(dscl . -read "/Users/$U" NFSHomeDirectory | sed 's/^NFSHomeDirectory: //')"
  for v in 9 10 11 12 13 14; do
    sudo -u "$U" defaults write "com.adobe.CSXS.$v" PlayerDebugMode 1 || true
  done
  killall -u "$U" cfprefsd 2>/dev/null || true
  # Two copies of the panel clash: move older per-user copies aside (never delete)
  CEP="$H/Library/Application Support/Adobe/CEP"
  for d in "$CEP/extensions"/*/; do
    if grep -q '"com.aldanish.stash"' "$d/CSXS/manifest.xml" 2>/dev/null; then
      sudo -u "$U" mkdir -p "$CEP/Stash-old-copies"
      mv "${d%/}" "$CEP/Stash-old-copies/$(basename "$d")-$(date +%Y%m%d-%H%M%S)" || true
    fi
  done
fi
exit 0
EOF
chmod +x "$WORK/scripts/postinstall"
pkgbuild --root "$WORK/root" --scripts "$WORK/scripts" --identifier com.aldanish.stash.pkg \
  --version 1.0.1 --install-location / "$ROOT/dist/$OUT.pkg"
