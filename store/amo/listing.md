# Paket submit AMO listed — Auto Approve for Muse (Firefox)

Semua yang dibutuhkan untuk menerbitkan ekstensi ini secara publik di
addons.mozilla.org. Metadata mesinnya ada di `amo-metadata.json` di folder
ini; file ini pegangan manualnya.

## Langkah Denny (sekali saja)

1. Buat/masuk akun Mozilla di https://addons.mozilla.org, set nama tampilan
   developer di profil AMO (tidak tersinkron otomatis dari akun Mozilla).
2. Ambil kredensial API di https://addons.mozilla.org/developers/addon/api/key/
   — JWT issuer (`user:…`) dan JWT secret.
3. Simpan sebagai secret repo GitHub
   `dennysetiaon3-create/muse-auto-approve`:
   `AMO_JWT_ISSUER` dan `AMO_JWT_SECRET`
   (Settings → Secrets and variables → Actions).
4. Jalankan workflow **Sync upstream + Firefox release** manual sekali
   (Actions → Run workflow). Dengan secret terpasang, workflow membangun
   paket listed dan men-submit-nya ke AMO (`web-ext sign --channel listed`
   + `amo-metadata.json`); submit pertama membuat listing-nya.
5. Sesudah submit, lengkapi listing di Developer Hub: unggah screenshot
   `store/screenshot-en-1.png`, `screenshot-en-2.png`, `screenshot-en-3.png`
   (1280×800, urutan itu), cek ikon, kategori, dan privacy policy
   (`store/amo/privacy-policy.md`).
6. Tunggu review Mozilla. Submit berhasil ≠ terbit: versi masuk antrean
   review, hasil datang lewat email akun AMO. Kalau reviewer bertanya,
   jawab dari `store/amo/reviewer-notes.md`.

Alternatif manual tanpa workflow: `bash scripts/pack-amo-listed.sh`, lalu
unggah `dist/muse-auto-approve-amo-listed-<versi>.zip` di Developer Hub →
Submit a New Add-on → **On this site**.

## Isi listing

- Nama: Auto Approve for Muse
- Ringkasan: Clicks Allow on muse.ai approval cards so tasks keep
  running. Trust only what you pick. Unofficial, not affiliated with Meta.
- Kategori: Other (Firefox + Android)
- Lisensi: MIT (upstream homieyangg; port Firefox di repo ini)
- Homepage: https://github.com/dennysetiaon3-create/muse-auto-approve
- Support: https://github.com/dennysetiaon3-create/muse-auto-approve/issues
- Deskripsi panjang: ada di `amo-metadata.json` (`description.en-US`),
  disesuaikan dari listing Chrome upstream (Chrome sync → Firefox Sync,
  tautan ke fork ini, disclaimer tidak resmi).
- Screenshot: `store/screenshot-en-1..3.png`; ikon `icons/icon128.png`.

## Kenapa build listed beda dari build GitHub

AMO menolak `browser_specific_settings.gecko.update_url` pada add-on
listed (update dilayani AMO). `scripts/pack-amo-listed.sh` menyalin file
runtime ke `dist/amo-listed/` dan mencabut `update_url` hanya di salinan
itu; manifest repo tetap punya `update_url` untuk jalur self-hosted
GitHub Releases + `updates.json`. Satu id add-on, dua jalur: yang terpasang
dari AMO di-update AMO, yang terpasang dari GitHub di-update `updates.json`.

Versi tidak boleh bentrok antar-channel di AMO: jalur GitHub tidak pernah
di-submit sebagai unlisted, jadi nomor versi upstream (mis. 1.7.3) bebas
dipakai listed. Jangan submit build GitHub sebagai unlisted dengan versi
yang sama sesudah listed terbit.

## Risiko review

Fungsi ekstensi ini mengklik approval otomatis. Reviewer bisa menanya atau
menolak atas kebijakan. Mitigasi yang sudah disiapkan: mode default
"only what I trust" (yang baru berhenti menunggu pengguna), kartu
checkout/pembelian tidak pernah di-auto-approve, tidak ada server/remote
code/pengumpulan data, izin host hanya `muse.ai`, disclaimer tidak resmi
di nama ringkasan dan deskripsi, catatan reviewer transparan di
`reviewer-notes.md` (juga tertanam sebagai `approval_notes` di
`amo-metadata.json`).
