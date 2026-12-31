'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const manifest = JSON.parse(read('manifest.json'));

test('manifest is the Firefox build: event page, gecko id, no service worker', () => {
  assert.equal(manifest.background.service_worker, undefined);
  assert.deepEqual(manifest.background.scripts, ['shared.js', 'background.js']);
  const gecko = manifest.browser_specific_settings.gecko;
  assert.match(gecko.id, /^[^@\s]+@[^@\s]+$/);
  assert.deepEqual(gecko.data_collection_permissions.required, ['none']);
  assert.ok(gecko.update_url.startsWith('https://'));
  assert.ok(manifest.browser_specific_settings.gecko_android);
});

test('background.js does not call importScripts unguarded (event pages lack it)', () => {
  const bg = read('background.js');
  assert.ok(!/^importScripts\(/m.test(bg));
  assert.match(bg, /typeof importScripts === 'function'/);
});

test('every background script exists and is in the Firefox pack list', () => {
  const pack = read('scripts/pack-firefox.sh');
  for (const file of manifest.background.scripts) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} missing`);
    assert.ok(pack.includes(file), `${file} missing from scripts/pack-firefox.sh`);
  }
});
