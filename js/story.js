'use strict';
/* CERITA. Tiap episode: briefing, percakapan radio, misi, dan penutup. */
const EPISODES = [
{ title: 'EPS 1 — Hujan di Atas Kebohongan', env: 'malam',
  intro: [
    ['Narator','Republik Varuna, pukul 23.40. Tim Asura, enam prajurit terbaik negeri ini, diterjunkan ke distrik Kalamaya.'],
    ['Komando','Sasaran kalian sel teroris bersenjata. Tidak ada warga sipil di zona. Tembak apa pun yang bergerak.'],
    ['Kapten Arya','Tidak ada warga sipil? Lalu kenapa lampu di rumah-rumah itu masih menyala?'],
    ['Dewi','Kapten... helikopter kita pergi. Mereka tidak menunggu.'],
    ['Bima','Itu bukan teroris. Lihat matanya.']],
  mission: { type: 'kill', goal: 25, text: 'Bertahan dan bunuh zombie' },
  radio: [[4,'Sari','Seragam mereka... sebagian tentara Varuna. Orang-orang kita sendiri.'],[20,'Raka','Komando, jawab! ...Frekuensinya diputus, Kapten.'],[45,'Jaka','Ada bus sekolah di sana. Aku tidak mau melihat isinya.']],
  outro: [['Raka','Aku dapat sinyal. Bukan dari Komando. Seorang dokter.'],['Dr. Laras','Kalian bukan dikirim untuk bertempur. Kalian dikirim untuk MATI. Cari rekaman saya sebelum mereka membomnya.']] },
{ title: 'EPS 2 — Kota yang Dihapus', env: 'kabut',
  intro: [
    ['Dr. Laras','Wabah ini sudah tiga minggu. Pemerintah memutus internet, lalu menyebut kota ini kena banjir.'],
    ['Dr. Laras','Saya menyembunyikan tiga rekaman data. Ambil semuanya.'],
    ['Sari','Kalau negara sudah tahu, kenapa kita yang dikirim?'],
    ['Kapten Arya','Karena kita yang menolak perintah di Operasi Sagara. Saksi yang harus hilang.']],
  mission: { type: 'collect', goal: 3, text: 'Ambil rekaman data (cahaya biru)' },
  radio: [[5,'Dewi','Ada yang menjerit... lalu semuanya berlari. Bunuh penjerit itu dulu!'],[30,'Bima','Poster hilang di mana-mana. Semua tanggalnya sama.'],[60,'Dr. Laras','Yang perutnya menyala akan meledak. Jaga jarak.']],
  outro: [['Rekaman','“Proyek ASURA. Prajurit yang tidak bisa mati. Disetujui langsung oleh Menteri Pertahanan.”'],['Jaka','Asura... mereka memakai nama tim kita.'],['Dr. Laras','Bukan. Tim kalian yang dinamai dari proyek itu.']] },
{ title: 'EPS 3 — Laboratorium Nol', env: 'lab',
  intro: [
    ['Dr. Laras','Laboratorium di bawah Kalamaya terkunci. Nyalakan tiga generator.'],
    ['Raka','Kapten... soal darah kami waktu medical check-up bulan lalu. Itu untuk apa?'],
    ['Kapten Arya','Nyalakan generator. Kita cari jawabannya di dalam.']],
  mission: { type: 'generator', goal: 3, text: 'Nyalakan generator (PAKAI di dekatnya)' },
  radio: [[8,'Sari','Listrik menyala, tapi mereka tertarik pada suaranya.'],[40,'Dewi','Yang besar itu pakai tanda pangkat. Dulu dia kolonel.'],[70,'Dr. Laras','Maafkan saya. Sayalah yang meracik serum pertamanya.']],
  outro: [['Berkas','“Subjek 01–06: kebal parsial. Kirim ke zona merah untuk panen antibodi. Jangan dievakuasi.”'],['Bima','Enam subjek. Kita berenam.'],['Komando','Selamat malam, Asura. Terima kasih sudah membuktikan serumnya bekerja.']] },
{ title: 'EPS 4 — Jenderal yang Tidak Mati', env: 'merah',
  intro: [
    ['Jenderal Surya','Anak-anakku. Negara ini sakit. Aku hanya memberinya obat.'],
    ['Kapten Arya','Anda memberinya wabah.'],
    ['Jenderal Surya','Lalu lihat obatnya bekerja pada tubuhku.'],
    ['Dr. Laras','Dia menyuntik dirinya sendiri! Bidik kepalanya, dan jangan diam di satu tempat.']],
  mission: { type: 'boss', goal: 1, text: 'Kalahkan Jenderal Surya' },
  radio: [[10,'Jaka','Dia memanggil yang lain!'],[35,'Sari','Tetap dekat! Aku rawat kalian.']],
  outro: [['Jenderal Surya','Pukul empat... pesawat pembom... tidak akan ada saksi...'],['Raka','Aku sudah kirim semua berkas ke dunia luar. Pasukan perdamaian mengirim helikopter.'],['Kapten Arya','Ke atap pasar. Kita bertahan sampai dijemput.']] },
{ title: 'EPS 5 — Fajar Evakuasi', env: 'fajar',
  intro: [
    ['Pilot Garuda-2','Asura, ETA tiga menit. Tandai helipad dan tetap hidup.'],
    ['Kapten Arya','Dengar. Kita masuk berenam. Kita pulang berenam.'],
    ['Dewi','Seluruh kota bergerak ke sini.']],
  mission: { type: 'survive', goal: 180, text: 'Bertahan sampai helikopter tiba' },
  radio: [[30,'Pilot Garuda-2','Dua setengah menit. Kami melihat gerombolan dari udara.'],[90,'Bima','Peluruku tinggal doa, Kapten!'],[150,'Pilot Garuda-2','Tiga puluh detik! Merapat ke helipad!']],
  outro: [['Narator','Saat matahari terbit, seluruh dunia membaca berkas Proyek ASURA.'],['Narator','Republik Varuna membantah. Lalu seorang penyiar berita mulai batuk di siaran langsung...'],['Kapten Arya','Ini belum selesai.'],['Narator','TAMAT MUSIM 1']] },
];
const SURVIVAL = { title: 'MODE BERTAHAN', env: 'merah', intro: [['Pilot Garuda-2','Bantuan evakuasi tiba dalam sepuluh menit. Gelombang akan makin ganas. Bertahanlah.']],
  mission: { type: 'survive', goal: 600, text: 'Bertahan sampai evakuasi tiba' }, radio: [[300,'Pilot Garuda-2','Setengah jalan, Asura!'],[480,'Pilot Garuda-2','Dua menit lagi. Isi ulang amunisi kalian!'],[570,'Pilot Garuda-2','Tiga puluh detik! Ke helipad!']],
  outro: [['Pilot Garuda-2','Semua naik! Kalian berhasil keluar hidup-hidup.']] };
