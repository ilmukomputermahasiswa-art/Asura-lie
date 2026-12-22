'use strict';
/* Adegan tambahan: kenangan (sepia), percakapan di tengah misi, dan epilog. */
(() => {
  const L = (who, id, en, o) => [who, id, en, o];
  const mem = names => ({ memory:names, music:'sad' }), now = { now:1 };

  // PROLOG: malam sebelum penugasan
  CHAPTERS[0].intro.unshift(
    L('Narator','Malam sebelum penugasan. Barak Tim Asura.','The night before deployment. Asura Team barracks.',mem(['Kapten Arya','Raka','Dewi','Bima','Sari','Jaka'])),
    L('Bima','Nasi goreng spesial komandan! Gratis, karena dompet saya sudah menyerah.','Commander\'s special fried rice! Free, because my wallet surrendered.'),
    L('Raka','Nisa, Ayah cuma dua hari. Gambarnya simpan dulu, ya. ...Kasih sekarang? Baiklah.','Nisa, Daddy\'s only gone two days. Save the drawing for me. ...Now? Alright.'),
    L('Nisa','Itu Ayah, itu aku. Ayah pegang tanganku biar tidak hilang.','That\'s Daddy, that\'s me. Daddy holds my hand so he won\'t get lost.',{enter:'Nisa'}),
    L('Jaka','Bang, ajari saya masak. Ibu saya tidak percaya saya bisa hidup sendiri.','Teach me to cook. My mom doesn\'t believe I can survive on my own.'),
    L('Bima','Pulang dari misi ini. Janji.','After this mission. Promise.'),
    L('Dewi','Lintang, Kakak minta maaf soal pertengkaran kemarin. Angkat teleponnya... tolong.','Lintang, I\'m sorry about our fight. Pick up... please.'),
    L('Sari','Kalian semua, suntikan vitamin. Perintah dari atas.','Everyone, vitamin shots. Orders from above.'),
    L('Kapten Arya','Tidur. Besok kita pergi berenam, pulang berenam.','Sleep. Tomorrow six of us go out, and six of us come home.'),
    L('Narator','Itu terakhir kalinya mereka tertawa bersama.','It was the last time they laughed together.',{music:'farewell'}));

  const mid = (c, s, lines) => { CHAPTERS[c].stages[s].scene = lines; };
  mid(0, 2, [
    L('Jaka','Kapten... tangan saya tidak bisa berhenti gemetar. Tadi itu ibu-ibu. Dia pakai celemek.','Captain... my hands won\'t stop shaking. That was someone\'s mother. She wore an apron.',{kneel:'Jaka'}),
    L('Kapten Arya','Lihat saya. Takut itu tanda kamu masih manusia. Jangan buang.','Look at me. Fear means you\'re still human. Don\'t throw it away.'),
    L('Jaka','Kalau saya jadi seperti mereka?','And if I become one of them?'),
    L('Bima','Tidak akan. Kamu masih utang belajar masak sama saya.','You won\'t. You still owe me a cooking lesson.')]);
  mid(1, 2, [
    L('Dewi','Syal biru ini... saya yang belikan. Ulang tahunnya yang ke-20.','This blue scarf... I bought it. For her twentieth birthday.',{kneel:'Dewi'}),
    L('Narator','Lima belas tahun sebelumnya.','Fifteen years earlier.',mem(['Dewi','Lintang'])),
    L('Lintang','Kak, kalau aku tersesat, Kakak cari aku?','Sis, if I get lost, will you look for me?'),
    L('Dewi','Sampai ujung dunia. Bawel.','To the end of the world. Silly.'),
    L('Dewi','Darahnya belum kering lama. Dia masih hidup, Kapten. Saya tahu.','The blood hasn\'t been dry long. She\'s alive, Captain. I know it.',now)]);
  mid(2, 2, [
    L('Narator','Di pos hutan, mereka berani menyalakan api untuk pertama kalinya.','At the ranger post, they dare to light a fire for the first time.',{music:'sad'}),
    L('Sari','Waktu kecil saya kira dokter bisa menyembuhkan semua orang.','As a child I thought doctors could heal everyone.'),
    L('Sari','Ibu saya meninggal di antrean puskesmas. Sejak itu saya tidak mau ada yang mati menunggu.','My mother died waiting in a clinic queue. Since then, nobody dies waiting on my watch.'),
    L('Raka','Nisa pasti belum tidur. Dia selalu menunggu suara motor saya.','Nisa\'s still up. She always waits for the sound of my motorbike.'),
    L('Bima','Kalau kita selamat, semua datang ke warung saya. Termasuk Kapten yang tidak pernah senyum.','If we live, you all come to my stall. Even the Captain who never smiles.'),
    L('Kapten Arya','...Saya pesan yang pedas.','...I\'ll have the spicy one.'),
    L('Dewi','Dia senyum! Catat tanggalnya!','He smiled! Write down the date!')]);
  mid(3, 1, [
    L('Narator','Di balik pintu terkunci, Arya teringat suara yang dulu membuatnya berani.','Behind a locked door, Arya remembers the voice that once made him brave.',mem(['Kapten Arya','Jenderal Surya'])),
    L('Kapten Arya','Om, saya takut gelap.','Uncle, I\'m afraid of the dark.'),
    L('Jenderal Surya','Ayahmu juga. Dia bilang: berjalanlah, gelap tidak bisa ikut berjalan.','So was your father. He said: keep walking, the dark can\'t walk with you.'),
    L('Kapten Arya','Om tidak akan pergi?','You won\'t leave?'),
    L('Jenderal Surya','Tidak akan pernah, Nak.','Never, son.'),
    L('Kapten Arya','...Kartunya lengkap. Jalan.','...I have all the cards. Keep walking.',now)]);
  mid(4, 2, [
    L('Raka','Jaka, rekam saya. Kalau baterainya masih ada.','Jaka, record me. If there\'s battery left.',{kneel:'Raka'}),
    L('Raka','Nisa, ini Ayah. Ayah agak capek. Tapi gambarmu masih di saku.','Nisa, it\'s Daddy. I\'m a little tired. But your drawing is still in my pocket.',{music:'farewell'}),
    L('Raka','Kalau nanti kamu takut, pegang tanganmu sendiri. Anggap itu tangan Ayah.','If you\'re ever scared, hold your own hand. Pretend it\'s mine.'),
    L('Raka','...Matikan, Jak. Cukup.','...Turn it off, Jak. That\'s enough.'),
    L('Jaka','Ini saya simpan. Abang sendiri yang akan menghapusnya nanti.','I\'m keeping this. You can delete it yourself, later.')]);
  mid(5, 2, [
    L('Bima','Ini. Kaleng sarden terakhir. Bagi enam.','Here. The last can of sardines. Split it six ways.',{music:'sad'}),
    L('Jaka','Abang tidak ambil?','You\'re not taking any?'),
    L('Bima','Sudah kenyang lihat kalian hidup.','Seeing you alive fills me up.'),
    L('Bima','Kap, Ibu saya di kampung. Kalau ada apa-apa... bilang anaknya tidak lari.','Cap, my mother\'s back home. If anything happens... tell her her son didn\'t run.'),
    L('Kapten Arya','Bilang sendiri.','Tell her yourself.'),
    L('Bima','Siap, Kap.','Yes, Cap.')]);
  mid(6, 2, [
    L('Jaka','Di saku rompi saya ada kertas. Tulisan Bang Bima. Kapan dia masukkan?','There\'s a note in my vest pocket. Bima\'s handwriting. When did he put it there?',{kneel:'Jaka',music:'farewell'}),
    L('Narator','Kenangan.','A memory.',mem(['Bima','Jaka'])),
    L('Bima','Masak itu soal sabar, Jak. Api kecil. Jangan ditinggal.','Cooking is patience, Jak. Low flame. Never walk away from it.'),
    L('Bima','Orang juga begitu. Yang kamu sayang, jangan ditinggal.','People too. The ones you love, you never walk away from.'),
    L('Jaka','"Bawang putih dulu. Kamu pasti bisa, Dik." ...Dia panggil saya adik.','"Garlic first. You can do it, little brother." ...He called me brother.',now),
    L('Dewi','Berdiri, Dik. Kita jalan bareng.','Get up, little brother. We walk together.')]);
  mid(8, 2, [
    L('Kapten Arya','Di sumur ini dulu seorang nenek memberi saya air minum.','At this well, an old woman once gave me water.',mem(['Kapten Arya'])),
    L('Narator','"Terima kasih sudah tidak menembak cucu saya," katanya waktu itu.','"Thank you for not shooting my grandson," she had said.'),
    L('Kapten Arya','Saya pikir kami menyelamatkan mereka.','I thought we had saved them.',now),
    L('Sari','Kalian memberi mereka dua tahun, Kap. Dua tahun itu bukan nol.','You gave them two years, Cap. Two years isn\'t nothing.')]);
  mid(9, 3, [
    L('Raka','Berkas ini... daftar keluarga kita. Alamat, sekolah anak.','This file... a list of our families. Addresses, our kids\' schools.'),
    L('Raka','Nisa. Ada foto Nisa. Difoto dari seberang jalan.','Nisa. There\'s a photo of Nisa. Taken from across the street.',{kneel:'Raka',music:'farewell'}),
    L('Kapten Arya','Mereka tidak akan menyentuhnya. Saya janji.','They won\'t touch her. I promise.'),
    L('Raka','Jangan janji buat saya, Kap. Janji buat dia.','Don\'t promise me, Cap. Promise her.')]);
  mid(11, 2, [
    L('Sari','Dokter, anak Anda umur berapa?','Doctor, how old is your son?',{enter:'Dr. Laras'}),
    L('Dr. Laras','Tujuh. Dia alergi udang dan suka pura-pura tidur.','Seven. He\'s allergic to shrimp and loves pretending to be asleep.'),
    L('Dr. Laras','Saya tidak pantas diselamatkan, Sari.','I don\'t deserve to be saved, Sari.',{music:'sad'}),
    L('Sari','Saya tidak memilih pasien. Anak itu butuh ibunya pulang.','I don\'t choose my patients. That boy needs his mother home.')]);
  mid(13, 1, [
    L('Narator','Dua puluh tahun lalu, di hari pemakaman ayah Arya.','Twenty years ago, the day Arya\'s father was buried.',mem(['Jenderal Surya','Kapten Arya'])),
    L('Jenderal Surya','Ayahmu mati karena tidak ada obat yang cukup cepat.','Your father died because no medicine was fast enough.'),
    L('Jenderal Surya','Aku bersumpah, tidak akan ada lagi anak yang menangis seperti kamu hari ini.','I swear no child will ever cry again the way you cry today.'),
    L('Narator','Sumpah itu lahir dari cinta. Lalu membusuk menjadi Proyek ASURA.','That vow was born of love. Then it rotted into Project ASURA.',{music:'farewell'}),
    L('Kapten Arya','Anda ingin tidak ada anak menangis, Pak. Lihat kota ini.','You wanted no child to cry, sir. Look at this city.',now)]);
  mid(14, 2, [
    L('Jaka','Fajar. Saya kira saya tidak akan lihat lagi.','Dawn. I didn\'t think I\'d see one again.',{music:'farewell'}),
    L('Dewi','Bima suka fajar. Katanya waktu terbaik buat belanja bawang.','Bima loved dawn. Best time to buy garlic, he said.'),
    L('Dewi','Sari suka karena pasiennya sudah tidur. Raka karena anaknya bangun.','Sari loved it because her patients slept. Raka because his daughter woke.'),
    L('Kapten Arya','Kita lihat buat mereka.','We watch it for them.')]);
  CHAPTERS[15].intro.push(
    L('Kapten Arya','Sebelum naik. Sebut nama.','Before we board. Say the names.',{music:'farewell'}),
    L('Jaka','Bima.','Bima.'), L('Dewi','Sari.','Sari.'), L('Kapten Arya','Raka.','Raka.'));

  // EPILOG
  ENDINGS.good.lines.splice(5, 0,
    L('Nisa','Om yang namanya Arya? Ayah bilang Om tidak pernah senyum.','Are you Uncle Arya? Daddy said you never smile.',mem(['Kapten Arya','Nisa'])),
    L('Narator','Arya memutar rekaman di tangannya. Suara Raka memenuhi ruang tamu kecil itu.','Arya plays the recording. Raka\'s voice fills the little living room.',{music:'farewell'}),
    L('Raka','"Kalau nanti kamu takut, pegang tanganmu sendiri. Anggap itu tangan Ayah."','"If you\'re ever scared, hold your own hand. Pretend it\'s mine."'),
    L('Nisa','...Sekarang Ayah sudah pulang, ya?','...So Daddy\'s home now?'),
    L('Kapten Arya','Iya. Dia sudah pulang.','Yes. He\'s home.'));
  ENDINGS.good.lines.push(
    L('Jaka','Bawang putih dulu, Bang. Saya tidak terbalik.','Garlic first, Bima. I didn\'t get it backwards.',{now:1,music:'farewell'}),
    L('Lintang','Kak, kursi yang empat itu buat siapa? Kenapa piringnya diisi?','Sis, who are those four chairs for? Why are the plates full?',{enter:'Lintang'}),
    L('Dewi','Buat keluarga Kakak.','For my family.'),
    L('Kapten Arya','Berenam kita pergi. Malam ini, berenam kita pulang.','Six of us left. Tonight, all six come home.'),
    L('Narator','Untuk mereka yang menahan pintu, agar kita bisa bercerita.','For those who held the door, so that we could tell the story.'));
  ENDINGS.bad.lines.unshift(
    L('Kapten Arya','Maaf, kalian semua. Saya pilih yang hidup, dan membuang alasan kalian mati.','I\'m sorry, all of you. I chose living, and threw away what you died for.',{music:'sad'}));
  ENDINGS.bad.lines.push(
    L('Narator','Di sebuah rumah kecil, seorang anak masih menunggu suara motor ayahnya.','In a small house, a child still waits for the sound of her father\'s motorbike.',{memory:['Nisa'],music:'farewell'}),
    L('Nisa','...Ayah?','...Daddy?'));
  // musik per bab
  CHAPTERS[7].music = 'sad'; CHAPTERS[3].music = 'horror'; CHAPTERS[10].music = 'horror';
})();
