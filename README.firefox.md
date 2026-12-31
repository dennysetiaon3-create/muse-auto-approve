# Auto Approve for Muse — versi Firefox

Fork Firefox dari [homieyangg/muse-auto-approve](https://github.com/homieyangg/muse-auto-approve)
(ekstensi Chrome yang mengklik Allow pada kartu approval muse.ai).
Semua fitur dan logika sama dengan upstream; yang diubah hanya lapisan
browsernya, dan perubahan itu diterapkan ulang secara otomatis setiap ada
rilisan upstream baru.

## Yang diubah untuk Firefox

- `manifest.json`: `background.service_worker` diganti `background.scripts`
  (`shared.js` lalu `background.js`) karena Firefox menjalankan background
  sebagai event page, bukan service worker. Ditambah
  `browser_specific_settings.gecko` (id
  `muse-auto-approve-firefox@dennysetiaon3-create.github.io`,
  `strict_min_version` 140.0, deklarasi data collection `none` — ekstensi
  ini tidak mengirim data ke mana pun — dan `update_url` ke `updates.json`
  di release repo ini) plus `gecko_android` 142.0.
- `background.js`: `importScripts('shared.js')` diberi guard (event page
  tidak punya `importScripts`; `shared.js` sudah dimuat lewat
  `background.scripts`), dan halaman welcome dibuka dengan
  `chrome.runtime.getURL(...)`.
- Tautan bantuan/issue/changelog diarahkan ke fork ini, bukan Chrome Web
  Store. Workflow rilis Chrome upstream dinonaktifkan di fork.
- Sisanya tidak disentuh: `chrome.*` API, `world: "MAIN"` content script
  (bridge), `storage.session`, dan `scripting.executeScript` semuanya
  didukung Firefox versi yang disyaratkan di atas.

Semua perubahan di atas hidup di `scripts/apply-firefox.mjs` (idempoten,
gagal keras kalau anchor upstream berubah), bukan edit manual yang bisa
hilang saat merge.

## Pasang

Firefox rilis hanya memasang ekstensi bertanda tangan Mozilla secara
permanen. Tiga jalur:

1. **Publik di AMO (permanen + update otomatis)** — paket submit-nya sudah
   disiapkan di `store/amo/` (metadata listing, catatan reviewer, privacy
   policy, langkah manual). Buat akun di
   [addons.mozilla.org](https://addons.mozilla.org), ambil API key di
   halaman developer credentials, simpan sebagai secret repo
   `AMO_JWT_ISSUER` dan `AMO_JWT_SECRET`, lalu jalankan workflow
   *Sync upstream + Firefox release* manual sekali: workflow men-submit
   versi itu ke channel **listed** AMO (`scripts/pack-amo-listed.sh`
   membangun paket tanpa `update_url`, yang ditolak AMO untuk add-on
   listed). Submit masuk antrean review Mozilla; sesudah disetujui,
   ekstensi terbit publik di AMO dan update dilayani AMO. Jalur GitHub
   Releases + `updates.json` tetap jalan untuk build self-hosted.
2. **Sementara (tanpa tanda tangan)** — unduh `.xpi` dari
   [Releases](https://github.com/dennysetiaon3-create/muse-auto-approve/releases),
   buka `about:debugging#/runtime/this-firefox`, *Load Temporary Add-on*,
   pilih file `.xpi` (atau `manifest.json` dari clone repo). Hilang saat
   Firefox ditutup.
3. **Developer / Nightly / ESR** — set `xpinstall.signatures.required` ke
   `false` di `about:config`, lalu pasang `.xpi` dari Releases seperti
   biasa.

Sesudah terpasang, pastikan izin akses ke `muse.ai` diberikan (Firefox
menanyakannya saat instalasi; bisa dicek di `about:addons` → ekstensi ini →
Permissions), lalu klik ikon toolbar untuk memastikan statusnya on.

## Update berkala mengikuti upstream

`.github/workflows/sync-upstream.yml` jalan tiap hari (03:23 UTC) dan bisa
dijalankan manual:

1. Cek rilisan terbaru upstream. Kalau sama dengan
   `.github/upstream-version.txt` dan release Firefox-nya sudah ada, berhenti.
2. Merge tag upstream itu (`-X theirs`: konflik dimenangkan upstream),
   jalankan `scripts/apply-firefox.mjs`, catat versi baru.
3. Jalankan seluruh tes (`node --test tests/*.test.js`, termasuk
   `tests/firefox.test.js`), pack `.xpi` (`scripts/pack-firefox.sh`),
   submit ke AMO listed bila secret AMO ada, buat `updates.json`.
4. Push ke `main` dan terbitkan release `v<versi>-firefox`.
5. Kalau merge/port/tes gagal, workflow membuka issue dan tidak mendorong
   apa pun yang setengah jadi.

Catatan GitHub: workflow terjadwal di fork mati secara default — aktifkan
sekali di tab **Actions**, dan set **Settings → Actions → General →
Workflow permissions** ke *Read and write permissions* (tanpa itu langkah
publish release gagal 403). GitHub juga menjeda jadwal sesudah 60 hari repo
tanpa aktivitas; menjalankan workflow manual sekali menghidupkannya lagi.

## Build lokal

```bash
node scripts/apply-firefox.mjs   # terapkan port (idempoten)
node --test tests/*.test.js      # tes
bash scripts/pack-firefox.sh     # dist/muse-auto-approve-firefox-<versi>.xpi
```
