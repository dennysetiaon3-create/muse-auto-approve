# Reviewer notes — Auto Approve for Muse (Firefox port)

Unofficial Firefox port of the open-source Chrome extension
[homieyangg/muse-auto-approve](https://github.com/homieyangg/muse-auto-approve)
(MIT). This fork syncs upstream releases automatically; every
Firefox-specific change is applied by `scripts/apply-firefox.mjs` in the
source repo (background event page instead of a service worker, gecko id,
data-collection declaration, link targets). No code is minified or
obfuscated; what is in the package is what is in the repo.

## What it does

Single purpose: on `muse.ai` pages only, find approval cards that have
both an Allow and a Deny button and click Allow according to the user's own
trust rules, so long-running/scheduled assistant tasks do not stall waiting
for a click.

- Default mode is "only what I trust": a new site, action, or chat pauses,
  shows a badge count, and waits until the user trusts it in the popup.
- "Allow everything" is an explicit opt-in in Settings. Even then, actions
  like posting/sending messages ask first unless separately enabled.
- Checkout/purchase cards are never auto-approved.
- Only approval cards are touched; other page buttons are left alone.

## Permissions

- `storage`: settings and trust lists (`storage.sync`), activity log of the
  last 200 cards (`storage.local`, device only), pending requests
  (`storage.session`).
- `scripting`: after install/update, inject the packaged content scripts
  into already-open muse.ai tabs so they work without a reload. Only the
  packaged scripts, only on muse.ai.
- Host permission `https://muse.ai/*` + `https://*.muse.ai/*`: read the
  page to find approval cards. It does not run on any other site.
- `bridge.js` runs in the page's MAIN world to observe the page's own
  approval state (approval id, permission type, host field) so cards can be
  told apart. It sends nothing anywhere.

## Privacy

No server, no network requests of its own, no remote code, no analytics.
`data_collection_permissions` is `none`. Settings/trust lists sync only
through the user's own Firefox Sync account; the log never leaves the
device and can be cleared in Settings. The optional "Report" action opens
a GitHub issue draft whose URL contains only version/language/counts — no
card text, chat names, sites, or ids — and the user edits it before
posting. Full text: `store/amo/privacy-policy.md`.

## How to test

1. Install, sign in to muse.ai, keep a muse.ai tab open.
2. Trigger any assistant action that raises an approval card (for example,
   ask it to open a website).
3. In the default trusted mode, a new site pauses: the toolbar icon shows
   a red count. Open the popup, choose a trust scope, and the card is
   approved and remembered.
4. Settings shows the trust lists and the activity log; the extension can
   be switched off from the popup at any time.

The listing and summary state plainly that this is an unofficial tool, not
affiliated with Meta or muse.ai, and that auto-approving skips the human
check.
