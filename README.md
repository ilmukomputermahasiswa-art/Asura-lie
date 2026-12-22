<p align="center"><img src="assets/logo.svg" alt="ASURA LIE" width="620"></p>

Game FPS zombie 3D bergaya PS1 (HTML + WebGL murni, tanpa library; tekstur, model, dan suara dibuat lewat kode).

Tim pasukan khusus **Asura** diterjunkan untuk memburu "teroris", ternyata dijebak oleh negaranya sendiri
di distrik Kalamaya yang sudah tercemar wabah.

Naskah lengkap dialog: [STORY.md](STORY.md) (mengandung bocoran).

## Cara main
Buka `index.html` di browser, atau aktifkan GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).

## Isi
- **Cerita 5 episode**: Hujan di Atas Kebohongan, Kota yang Dihapus, Laboratorium Nol, Jenderal yang Tidak Mati, Fajar Evakuasi
- **Mode Bertahan**: tahan 10 menit sampai helikopter evakuasi tiba, lalu naik ke helipad
- **5 bot rekan**: Raka (penyerbu), Dewi (runduk), Bima (berat), Sari (medis), Jaka (pendobrak)
- **8 jenis zombie**: Mayat Berjalan, Pelari, Perayap, Peludah Asam, Peledak, Penjerit, Algojo, Boss Jenderal Surya
- 20 senjata dalam 4 kelangkaan, gacha (koin dari bermain, tanpa uang asli), gudang senjata, level senjata
- Kotak Gacha di dalam pertempuran, bidik (ADS), teropong, granat, radar, kontrol HP dan PC

## APK Android
Setiap push ke `main` merakit APK lewat GitHub Actions. Unduh: https://github.com/ilmukomputermahasiswa-art/Asura-lie/releases/latest/download/AsuraLie.apk

## Kontrol PC
WASD jalan · Shift lari · klik tembak · R isi ulang · E pakai · G granat · Q ganti · F perintah regu · Esc jeda

## Struktur
`js/renderer.js` grafis · `js/world.js` peta & pathfinding · `js/entities.js` zombie, senjata, bot ·
`js/textures.js` tekstur · `js/weapons.js` senjata & gacha · `js/game.js` logika · `js/story.js` cerita (edit di sini untuk menambah episode) · `js/ui.js` menu & kontrol
