# Privacy Policy — Auto Approve for Muse (Firefox)

Auto Approve for Muse does not collect, sell, or share any user data. It
has no server and makes no network requests of its own.

- The extension only runs on `muse.ai` pages. It reads the page to find
  approval cards and clicks the approve button. To tell approvals apart, it
  also reads the approval ID, the permission type, the site a browser
  upload goes to, the approval's own host field, and which option each
  approval button stands for, which the muse page already holds. That data
  stays in your browser.
- Your settings (on/off, mode, preferences, language) and your trusted
  sites, actions, and chats are stored with `storage.sync`. If you are
  signed in to Firefox Sync, Firefox syncs them between your own browsers
  through your Mozilla account, the same way it syncs other extension
  settings. The developer never receives them.
- The activity log (the last 200 approval cards, with time, site, chat
  name, and the approval ID, permission type and host field read from
  muse) and the requests waiting for your decision are stored only on your
  device in `storage.local` and `storage.session`. You can clear the log at
  any time, and everything is removed when the extension is uninstalled.
- The permission types seen on checkout or purchase cards are kept only on
  your device in `storage.local`, one entry per permission type, so that
  Trust in the activity log is never offered for them. The entries hold
  permission type names only, no card text, chat or site. Clearing the log
  does not clear them; they are removed when the extension is uninstalled.
- Export creates a file on your computer that only you can see. Nothing is
  uploaded.
- If you click Report on an unreadable card notice, the browser opens
  GitHub with a draft issue. The URL includes the extension version,
  browser and Muse languages, card counts, layout, card and source
  categories, read errors and the last observed click type. The extension
  keeps this summary locally and leaves out card text, chat names, sites
  and IDs. You can edit the draft before posting it publicly.

Unofficial tool, not affiliated with Meta or muse.ai. Firefox port of the
open-source Chrome extension by homieyangg.

If you have questions, open an issue at
https://github.com/dennysetiaon3-create/muse-auto-approve/issues.
