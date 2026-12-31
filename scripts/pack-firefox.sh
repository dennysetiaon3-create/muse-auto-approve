#!/usr/bin/env bash
# Build the Firefox .xpi (a zip with manifest.json at the root) containing
# only the files the extension needs at runtime. Same file list as
# scripts/pack.sh, which builds the Chrome Web Store zip.
set -euo pipefail

cd "$(dirname "$0")/.."
version=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])")
out="dist/muse-auto-approve-firefox-${version}.xpi"

mkdir -p dist
rm -f "$out"
zip -qr "$out" manifest.json _locales icons shared.js guard.js trust.js content.js bridge.js background.js i18n.js ui.css \
  popup.html popup.css popup.js options.html options.css options.js welcome.html welcome.css welcome.js
# Stable name so releases/latest/download/... links keep working
cp "$out" dist/muse-auto-approve-firefox.xpi
echo "$out"
