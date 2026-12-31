#!/usr/bin/env node
// Re-apply the Firefox port on top of an upstream (Chrome) tree.
// Idempotent: safe to run on an already-ported tree. The sync workflow runs
// this after merging a new upstream release, so every Firefox-specific change
// must live here (or in files upstream does not have), never as a hand edit
// that a merge could silently drop.
//
// Required anchors fail loudly: if upstream restructures the code, the sync
// stops and a human looks, instead of shipping a half-ported extension.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(root, f), s);

const FORK_REPO = 'https://github.com/dennysetiaon3-create/muse-auto-approve';
const EXTENSION_ID = 'muse-auto-approve-firefox@dennysetiaon3-create.github.io';

// --- manifest.json -----------------------------------------------------------
// Firefox has no extension service workers: the background runs as an event
// page from background.scripts, with shared.js loaded before background.js
// (that is what importScripts did in Chrome). MV3 signing needs an explicit
// gecko id, and new AMO submissions need a data-collection declaration
// (this extension collects nothing; settings and log stay in local/sync
// storage). data_collection_permissions needs Firefox 140+ desktop /
// 142+ Android, which also covers world:"MAIN" (128+) and storage.session.
const manifest = JSON.parse(read('manifest.json'));
manifest.background = { scripts: ['shared.js', 'background.js'] };
manifest.browser_specific_settings = {
  gecko: {
    id: EXTENSION_ID,
    strict_min_version: '140.0',
    data_collection_permissions: { required: ['none'] },
    update_url: `${FORK_REPO}/releases/latest/download/updates.json`,
  },
  gecko_android: { strict_min_version: '142.0' },
};
write('manifest.json', JSON.stringify(manifest, null, 2) + '\n');

// --- text patches ------------------------------------------------------------
function patch(file, from, to, { required = true } = {}) {
  const src = read(file);
  if (src.includes(to)) return; // already applied
  if (!src.includes(from)) {
    const msg = `${file}: anchor not found: ${from.slice(0, 80)}`;
    if (required) throw new Error(msg);
    console.warn(`warning: ${msg} (skipped)`);
    return;
  }
  write(file, src.split(from).join(to));
}

// Event pages have no importScripts; shared.js is already loaded via
// background.scripts there. Keep the call for Chrome service workers.
patch(
  'background.js',
  "importScripts('shared.js');",
  "// Firefox loads shared.js via background.scripts (event page, no importScripts);\n" +
    "// Chrome's service worker still needs the explicit import.\n" +
    "if (typeof AAM === 'undefined' && typeof importScripts === 'function') importScripts('shared.js');",
);

// Firefox tabs.create wants a full URL for extension pages.
patch(
  'background.js',
  "chrome.tabs.create({ url: 'welcome.html' });",
  "chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') });",
);

// Point help/issue/changelog links at this fork, not upstream/Chrome store.
patch(
  'shared.js',
  "const REPO_URL = 'https://github.com/homieyangg/muse-auto-approve';",
  `const REPO_URL = '${FORK_REPO}';`,
  { required: false },
);
patch(
  'shared.js',
  "const STORE_URL = 'https://chromewebstore.google.com/detail/hbcimibdadjhancbpjibbhnhlcflmoii';",
  `const STORE_URL = '${FORK_REPO}/releases';`,
  { required: false },
);
for (const file of ['popup.js', 'options.js']) {
  patch(file, 'rate: `${AAM.STORE_URL}/reviews`,', 'rate: AAM.STORE_URL,', { required: false });
}

// Upstream's pack test assumes a Chrome service_worker manifest.
patch(
  'tests/pack.test.js',
  'files.push(manifest.background.service_worker, manifest.action.default_popup, manifest.options_ui.page);',
  'files.push(...(manifest.background.scripts ?? [manifest.background.service_worker]), manifest.action.default_popup, manifest.options_ui.page);',
  { required: false },
);

// The open-tabs harness mocks chrome.runtime without getURL, which the
// welcome-page patch above now calls.
patch(
  'tests/open-tabs.test.js',
  '        getManifest: () => MANIFEST,',
  '        getManifest: () => MANIFEST,\n        getURL: p => p,',
  { required: false },
);

// Upstream's Chrome release workflow must not run in this fork (it would
// also fire on our v<version>-firefox tags and fail its version check).
patch(
  '.github/workflows/release.yml',
  'jobs:\n  release:\n    runs-on: ubuntu-latest',
  "jobs:\n  release:\n    if: github.repository == 'homieyangg/muse-auto-approve'\n    runs-on: ubuntu-latest",
  { required: false },
);

// Pointer at the top of the upstream README so visitors find the Firefox docs.
const readme = read('README.md');
if (!readme.includes('README.firefox.md')) {
  const pointer =
    '> **Firefox:** this fork is the Firefox build. Install, signing, and the\n' +
    '> automatic upstream-sync setup are documented in [README.firefox.md](README.firefox.md).\n\n';
  const h1 = readme.indexOf('\n', readme.indexOf('<h1'));
  write('README.md', readme.slice(0, h1 + 1) + '\n' + pointer + readme.slice(h1 + 1));
}

console.log(`Firefox port applied (manifest version ${manifest.version}).`);
