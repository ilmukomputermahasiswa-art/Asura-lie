<p align="center"><img src="assets/logo.svg" alt="ASURA LIE" width="620"></p>

Game FPS zombie 3D bergaya PS1 (HTML + WebGL murni, tanpa library; tekstur, model, dan suara dibuat lewat kode).

Tim pasukan khusus **Asura** diterjunkan untuk memburu "teroris", ternyata dijebak oleh negaranya sendiri
di distrik Kalamaya yang sudah tercemar wabah.

Naskah lengkap dialog: [STORY.md](STORY.md) (mengandung bocoran).
Versi 3: 16 bab, 8 peta, cutscene, bahasa Indonesia/Inggris, musik, bab horor, tentara musuh, dan 2 ending.

## Cara main
Buka `index.html` di browser, atau aktifkan GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).

## Isi
- **Cerita 16 bab** dengan cutscene 3D, dialog dwibahasa, anggota tim yang gugur, 2 keputusan, **good ending** dan **bad ending**
- **8 peta**: kota, hutan, rumah sakit, pelabuhan, gorong-gorong, desa, pangkalan militer, laboratorium
- Musuh zombie dan tentara, bab horor tanpa senjata, mode rahasia
- **Mode Bertahan** 10 menit di peta pilihan, dengan Kotak Gacha
- 20 senjata, gacha (koin dari bermain, tanpa uang asli), musik dan suara sintesis

## APK Android
Setiap push ke `main` merakit APK lewat GitHub Actions. Unduh: https://github.com/ilmukomputermahasiswa-art/Asura-lie/releases/latest/download/AsuraLie.apk

## Survival horror (4.0)

Darah tidak pulih sendiri (perban `H`, painkiller `J`), bisa berdarah, amunisi langka (pisau saat habis), kamera malam berbaterai `N`, jongkok `C`, dan Si Penjagal yang tak bisa dibunuh.

## Kontrol PC
WASD jalan · Shift lari · klik tembak · R isi ulang · E pakai · G granat · Q ganti · F perintah regu · Esc jeda

## Struktur
`js/renderer.js` grafis · `js/world.js` peta & pathfinding · `js/entities.js` zombie, senjata, bot ·
`js/textures.js` tekstur · `js/weapons.js` senjata & gacha · `js/game.js` logika · `js/story.js` cerita (edit di sini untuk menambah episode) · `js/ui.js` menu & kontrol
