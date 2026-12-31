#!/usr/bin/env bash
# Build the AMO *listed* package: same files as scripts/pack-firefox.sh, but
# the manifest drops browser_specific_settings.gecko.update_url — AMO rejects
# update_url in listed add-ons because AMO itself serves their updates.
# The repo manifest keeps update_url for the self-hosted GitHub track; only
# this staging copy is stripped.
#
# Outputs:
#   dist/amo-listed/                              staging dir (web-ext --source-dir)
#   dist/muse-auto-approve-amo-listed-<ver>.zip   manual Developer Hub upload
set -euo pipefail

cd "$(dirname "$0")/.."
version=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])")
stage="dist/amo-listed"
out="dist/muse-auto-approve-amo-listed-${version}.zip"

rm -rf "$stage"
mkdir -p "$stage"
cp -r manifest.json _locales icons shared.js guard.js trust.js content.js bridge.js background.js i18n.js ui.css \
  popup.html popup.css popup.js options.html options.css options.js welcome.html welcome.css welcome.js \
  "$stage/"

python3 - "$stage/manifest.json" <<'EOF'
import json, sys
path = sys.argv[1]
manifest = json.load(open(path))
manifest.get('browser_specific_settings', {}).get('gecko', {}).pop('update_url', None)
with open(path, 'w') as f:
    json.dump(manifest, f, indent=2)
    f.write('\n')
EOF

rm -f "$out"
(cd "$stage" && zip -qr "../$(basename "$out")" .)
echo "$out"
