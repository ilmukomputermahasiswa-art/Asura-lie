'use strict';
/* CERITA 16 BAB. Baris dialog: [siapa, Indonesia, Inggris, aksi-adegan?]
   aksi: die/kneel/enter:'Nama', horde:n, boom:1, heli:1, stinger:1
   misi: kill | hunt (tentara) | collect | gen | goto | hold (bertahan di titik) | survive | boss */
const FULL = ['Raka','Dewi','Bima','Sari','Jaka'];
const S_ = (type, n, id, en, say, more) => ({ type, n, text:[id, en], say, ...more });

const CHAPTERS = [
{ title:['Hujan di Atas Kebohongan','Rain Over Lies'], map:'kota', env:'malam', squad:FULL, doc:1,
  intro:[
    ['Narator','Republik Varuna, pukul 23.40. Hujan baru berhenti di distrik Kalamaya.','Republic of Varuna, 11:40 PM. The rain has just stopped over Kalamaya district.'],
    ['Narator','Enam prajurit terbaik negeri ini diturunkan dari helikopter tanpa nomor. Sandi mereka: TIM ASURA.','Six of the nation\'s finest are dropped from an unmarked helicopter. Codename: ASURA TEAM.',{heli:1}],
    ['Komando','Asura, sasaran kalian sel teroris bersenjata. Distrik sudah dikosongkan. Tembak apa pun yang bergerak.','Asura, your target is an armed terror cell. The district is evacuated. Shoot anything that moves.'],
    ['Kapten Arya','Apa pun? Komando, ulangi aturan pelibatan.','Anything? Command, repeat the rules of engagement.'],
    ['Komando','Kamu dengar saya, Kapten. Jangan ulangi kesalahanmu di Sagara.','You heard me, Captain. Don\'t repeat your mistake at Sagara.'],
    ['Bima','Ramah sekali. Belum apa-apa sudah diungkit.','Lovely. Not even started and he brings that up.'],
    ['Jaka','Kalau distriknya kosong... kenapa lampu rumah itu masih menyala?','If the district is empty... why is that house still lit?'],
    ['Dewi','Adik saya, Lintang, tinggal di sini. Sudah tiga minggu teleponnya mati. Katanya banjir.','My sister Lintang lives here. Her phone has been dead for three weeks. They said it was a flood.'],
    ['Sari','Di sini tidak ada bekas banjir, Dewi. Yang ada bekas darah.','There was no flood here, Dewi. Only blood.'],
    ['Raka','Kapten, helikopternya pergi! Mereka tidak menunggu!','Captain, the chopper is leaving! They\'re not waiting!',{heli:1}],
    ['Jaka','Itu... orang? Jalannya patah-patah.','Is that... a person? It walks all wrong.',{horde:5,stinger:1}],
    ['Kapten Arya','Berhenti! Angkat tangan! ...Berhenti atau kami tembak!','Halt! Hands up! ...Stop or we fire!'],
    ['Bima','Dia sudah tidak punya rahang, Kap. Saya rasa dia tidak peduli.','He has no jaw, Cap. I don\'t think he cares.']],
  stages:[
    S_('kill',25,'Bertahan dan bunuh zombie','Survive and kill zombies',[['Sari','Seragam mereka... sebagian tentara Varuna. Orang kita sendiri.','Their uniforms... some are Varuna soldiers. Our own people.'],['Dewi','Tembak kepalanya! Badan saja tidak cukup!','Aim for the head! Body shots aren\'t enough!']]),
    S_('goto',1,'Cari sinyal radio di tanda biru','Find the radio signal at the blue marker',[['Raka','Frekuensi kita diputus dari pusat. Saya butuh titik yang tinggi.','They cut our frequency from HQ. I need a better spot.']]),
    S_('survive',70,'Lindungi Raka selagi memindai sinyal','Cover Raka while he scans',[['Jaka','Mereka datang dari mana-mana!','They\'re coming from everywhere!'],['Kapten Arya','Rapatkan barisan. Tidak ada yang ditinggal.','Close ranks. Nobody gets left behind.']])],
  outro:[
    ['Sari','Saya periksa salah satu mayat. Kartu pegawai: guru SD. Ini bukan musuh. Ini warga.','I checked a body. Staff card: elementary school teacher. These aren\'t enemies. They\'re civilians.'],
    ['Dr. Laras','...ada yang dengar? Saya dokter Laras. Kalian yang turun dari helikopter tadi?','...can anyone hear me? I\'m Doctor Laras. Were you the ones from that helicopter?'],
    ['Kapten Arya','Siapa yang memberi Anda frekuensi militer?','Who gave you a military frequency?'],
    ['Dr. Laras','Orang yang sama yang mengirim kalian. Kalian tidak dikirim untuk bertempur, Kapten.','The same people who sent you. You weren\'t sent here to fight, Captain.'],
    ['Dr. Laras','Kalian dikirim untuk MATI.','You were sent here to DIE.',{stinger:1}]] },

{ title:['Kota yang Dihapus','The Erased City'], map:'kota', env:'kabut', squad:FULL, doc:1,
  intro:[
    ['Dr. Laras','Wabah ini sudah tiga minggu. Pemerintah memutus internet, menutup jalan, lalu mengumumkan banjir.','The outbreak is three weeks old. The government cut the internet, sealed the roads and announced a flood.',{enter:'Dr. Laras'}],
    ['Dewi','Lintang. Perawat di puskesmas pasar. Anda kenal dia?','Lintang. A nurse at the market clinic. Do you know her?'],
    ['Dr. Laras','Lintang membantu saya menyembunyikan rekaman. Maaf... saya kehilangan kontak sembilan hari lalu.','Lintang helped me hide the recordings. I\'m sorry... I lost contact nine days ago.'],
    ['Dewi','...Di mana rekamannya.','...Where are the recordings.'],
    ['Raka','Kapten, apa sebenarnya yang terjadi di Sagara?','Captain, what really happened at Sagara?'],
    ['Kapten Arya','Kami diperintah menembaki desa. Isinya petani. Kami menurunkan senjata.','We were ordered to fire on a village. It was full of farmers. We lowered our guns.'],
    ['Bima','Jenderal Surya sendiri yang membela kita di sidang. Tanpa dia, kita sudah dipenjara.','General Surya defended us at the tribunal. Without him we\'d be in prison.'],
    ['Kapten Arya','Dia yang membesarkan saya sejak ayah saya gugur.','He raised me after my father was killed.']],
  stages:[
    S_('collect',3,'Ambil rekaman data','Collect the data recordings',[['Dr. Laras','Hati-hati dengan yang perutnya menyala. Mereka meledak.','Watch for the ones with glowing bellies. They explode.']]),
    S_('hunt',8,'Habisi Pasukan Pembersih Varuna','Eliminate the Varuna cleanup squad',[['Jaka','Truk militer! Bantuan datang!','Military truck! Help is here!'],['Kapten Arya','TIARAP! Mereka menembak kita!','GET DOWN! They\'re shooting at us!',{stinger:1}],['Bima','Itu seragam kita sendiri!','Those are our own uniforms!']]),
    S_('kill',30,'Keluar dari kepungan','Break the encirclement',[['Raka','Tembakan tadi memancing seluruh kota.','All that gunfire woke the whole city.']])],
  outro:[
    ['Rekaman','"Proyek ASURA. Tujuan: prajurit yang tidak bisa mati. Penanggung jawab lapangan: Jenderal S. W."','"Project ASURA. Goal: a soldier who cannot die. Field director: General S. W."'],
    ['Jaka','Asura... mereka memakai nama tim kita.','Asura... they\'re using our team\'s name.'],
    ['Dr. Laras','Bukan, Nak. Tim kalianlah yang dinamai dari proyek itu.','No, child. Your team was named after the project.',{stinger:1}],
    ['Bima','S. W. ...Surya Wibawa? Tidak mungkin.','S. W. ...Surya Wibawa? No way.'],
    ['Kapten Arya','Inisial bukan bukti. Kita cari yang bukan inisial.','Initials aren\'t proof. We\'ll find something that is.']] },

{ title:['Jalan Lewat Hutan','Through the Forest'], map:'hutan', env:'kabut', squad:FULL, doc:1,
  intro:[
    ['Dr. Laras','Jalan utama dijaga tank. Potong lewat hutan lindung, rumah sakit ada di seberang.','Tanks hold the main road. Cut through the forest; the hospital is on the other side.'],
    ['Bima','Saya sudah enam jam tidak makan. Kalau ada zombie bawa nasi, jangan ditembak.','Six hours without food. If a zombie is carrying rice, don\'t shoot it.'],
    ['Sari','Ini. Separuh biskuit saya.','Here. Half my biscuit.'],
    ['Bima','Sari, kalau kita selamat, warung saya gratis seumur hidup buat kamu.','Sari, if we survive, you eat free at my food stall forever.'],
    ['Jaka','Kamu mau buka warung?','You\'re opening a food stall?'],
    ['Bima','Pensiun. Nasi goreng. Tidak ada yang teriak selain minta pedas.','Retirement. Fried rice. Nobody screams except for extra chili.'],
    ['Dewi','Diam. Ada yang bergerak di pohon.','Quiet. Something\'s moving in the trees.',{horde:6}]],
  stages:[
    S_('goto',1,'Ikuti jalur ke pos hutan','Follow the trail to the ranger post',[['Raka','Jangan keluar dari jalur.','Stay on the trail.']]),
    S_('kill',35,'Bersihkan pos hutan','Clear the ranger post',[['Sari','Yang merangkak! Lihat bawah!','Crawlers! Watch your feet!']]),
    S_('collect',3,'Kumpulkan obat untuk rumah sakit','Gather medical supplies',[]),
    S_('goto',1,'Menuju gerbang hutan','Reach the forest gate',[['Jaka','Kenapa tiba-tiba sepi?','Why did it just go quiet?']])],
  outro:[
    ['Raka','Aduh... kaki saya kena perangkap.','Ah... my leg hit a trap.'],
    ['Sari','Cuma lecet. Jalan terus.','Just a scratch. Keep moving.'],
    ['Narator','Di depan mereka, Rumah Sakit Harapan berdiri gelap. Lalu gas tidur menyembur dari semak.','Ahead, Harapan Hospital stands dark. Then sleeping gas hisses from the bushes.',{boom:1}],
    ['Kapten Arya','Tahan napas! Tahan...','Hold your breath! Hold...',{kneel:'Kapten Arya'}]] },

{ title:['Tanpa Senjata','Unarmed'], map:'rs', env:'gelap', squad:[], doc:1, noWeapon:true,
  intro:[
    ['Narator','Arya terbangun sendirian di lantai dingin. Senjatanya hilang. Timnya hilang.','Arya wakes alone on a cold floor. His weapons are gone. His team is gone.'],
    ['Kapten Arya','Raka? Dewi? ...Ada yang dengar?','Raka? Dewi? ...Anyone?'],
    ['Dr. Laras','Jangan bersuara. Di lantai ini ada yang tidak bisa mati.','Don\'t make a sound. There\'s something on this floor that cannot die.'],
    ['Dr. Laras','Pasien menyebutnya Si Penjagal. Peluru tidak berguna. Lari. Atau sembunyi di loker.','The patients called him the Butcher. Bullets are useless. Run. Or hide in a locker.',{stinger:1}],
    ['Kapten Arya','Berapa jauh pintu keluarnya?','How far is the exit?'],
    ['Dr. Laras','Terkunci. Kamu butuh tiga kartu akses.','Locked. You need three access cards.']],
  stages:[
    S_('collect',3,'Cari kartu akses. Jangan tertangkap!','Find the access cards. Don\'t get caught!',[['Dr. Laras','Lari menguras tenaga. Jangan sampai habis.','Running drains you. Don\'t run dry.']]),
    S_('goto',1,'Lari ke pintu keluar!','Run for the exit!',[['Dr. Laras','Pintunya membuka, tapi dia mendengarnya! LARI!','The door is opening, but he heard it! RUN!']])],
  outro:[
    ['Jaka','Kapten! Di sini! Cepat masuk!','Captain! Here! Get in!',{enter:'Jaka'}],
    ['Jaka','Semua lengkap. Senjata kita disimpan di ruang jenazah.','Everyone\'s here. They put our guns in the morgue.'],
    ['Kapten Arya','Yang menaruh kita di sini tidak mau kita mati cepat. Mereka sedang mengamati.','Whoever put us here didn\'t want a quick death. They\'re watching us.']] },

{ title:['Ruang Operasi','The Operating Room'], map:'rs', env:'lab', squad:FULL, doc:1,
  intro:[
    ['Sari','Raka, lenganmu. Itu bukan goresan perangkap.','Raka, your arm. That\'s no trap scratch.'],
    ['Raka','...Kena gigit waktu di hutan.','...Got bitten back in the forest.'],
    ['Jaka','APA?!','WHAT?!'],
    ['Raka','Lihat. Lukanya sudah menutup sendiri.','Look. The wound already closed.'],
    ['Sari','Tidak demam, pupil normal. Secara medis ini mustahil. Saya perlu memeriksa darahnya.','No fever, normal pupils. Medically impossible. I need to test his blood.'],
    ['Raka','Kapten, kalau mata saya berubah, jangan ragu. Cuma tolong bilang ke Nisa, ayahnya bukan teroris.','Captain, if my eyes change, don\'t hesitate. Just tell Nisa her father wasn\'t a terrorist.'],
    ['Kapten Arya','Kamu sendiri yang akan bilang ke anakmu.','You\'ll tell your daughter yourself.']],
  stages:[
    S_('hold',75,'Jaga area saat Sari memeriksa darah','Hold the area while Sari tests the blood',[['Sari','Beri saya satu menit lebih!','Give me one more minute!']]),
    S_('kill',40,'Bersihkan bangsal','Clear the ward',[['Bima','Pasiennya tidak mau antre!','These patients won\'t queue!']]),
    S_('goto',1,'Keluar lewat ambulans','Exit through the ambulance bay',[])],
  outro:[
    ['Sari','Darahnya membunuh virus. Kapten... saya juga periksa darah saya. Sama.','His blood kills the virus. Captain... I tested mine too. Same result.'],
    ['Kapten Arya','Suntikan "vitamin" tiap bulan.','Those monthly "vitamin" shots.'],
    ['Sari','Kita semua sudah disiapkan untuk ini. Bertahun-tahun.','We were all prepared for this. For years.',{stinger:1}]] },

{ title:['Gerbang Pelabuhan','The Harbor Gate'], map:'pelabuhan', env:'malam', squad:FULL, doc:1,
  intro:[
    ['Dr. Laras','Laboratorium hanya bisa dicapai lewat gorong-gorong di pelabuhan. Gerbangnya butuh listrik.','The lab can only be reached through the harbor sewers. The gate needs power.'],
    ['Bima','Nisa, Lintang, warung nasi goreng. Banyak alasan buat tidak mati malam ini.','Nisa, Lintang, a fried rice stall. Plenty of reasons not to die tonight.'],
    ['Jaka','Bang Bima, resep rahasianya apa?','Bima, what\'s the secret recipe?'],
    ['Bima','Nanti saya ajari. Janji.','I\'ll teach you later. Promise.']],
  stages:[
    S_('gen',3,'Nyalakan generator gerbang','Start the gate generators',[['Raka','Suara mesinnya memancing mereka.','The engine noise is drawing them.']]),
    S_('hunt',12,'Hadapi tentara di dermaga','Fight the soldiers on the docks',[['Dewi','Penembak jitu di antara kontainer!','Sniper between the containers!']]),
    S_('survive',80,'Bertahan sampai gerbang terbuka','Survive until the gate opens',[['Bima','Gerbangnya macet! Harus diputar manual!','The gate\'s jammed! It needs a manual crank!']])],
  outro:[
    ['Bima','Masuk semua! Tuasnya harus ditahan dari luar.','Everyone in! Someone has to hold the lever from outside.',{horde:14}],
    ['Kapten Arya','Tidak ada yang ditinggal. Itu perintah.','Nobody stays behind. That\'s an order.'],
    ['Bima','Maaf, Kap. Sekali ini saja saya tidak patuh.','Sorry, Cap. Just this once I\'m disobeying.'],
    ['Bima','Jaka! Resepnya: bawang putih dulu, baru nasi. Jangan terbalik!','Jaka! The recipe: garlic first, then rice. Never the other way!'],
    ['Jaka','BANG BIMA! BUKA PINTUNYA!','BIMA! OPEN THE DOOR!'],
    ['Narator','Senapan mesin itu terus menyalak selama empat puluh detik. Lalu diam.','The machine gun roared for forty more seconds. Then silence.',{die:'Bima',boom:1}],
    ['Kapten Arya','...Bima gugur. Jalan.','...Bima is gone. Move.']] },

{ title:['Di Bawah Kota','Beneath the City'], map:'sewer', env:'gelap', squad:['Raka','Dewi','Sari','Jaka'], doc:1,
  intro:[
    ['Narator','Tidak ada yang bicara selama satu jam. Hanya tetesan air.','Nobody speaks for an hour. Only dripping water.'],
    ['Jaka','Saya yang minta diajari resep. Harusnya saya yang tahan tuasnya.','I asked him for the recipe. I should have held that lever.'],
    ['Sari','Jaka. Kalau kamu yang tinggal, pengorbanannya sia-sia. Berdiri.','Jaka. If you had stayed, his sacrifice meant nothing. Stand up.'],
    ['Dewi','Ada tulisan di dinding. "Kak Dewi, ikuti panah." ...Itu tulisan Lintang.','There\'s writing on the wall. "Sis Dewi, follow the arrows." ...That\'s Lintang\'s handwriting.',{stinger:1}]],
  stages:[
    S_('goto',1,'Ikuti panah Lintang','Follow Lintang\'s arrows',[]),
    S_('kill',35,'Bertahan di terowongan','Survive the tunnels',[['Raka','Gema di sini bikin saya tidak tahu arah mereka.','The echo hides where they\'re coming from.']]),
    S_('collect',3,'Kumpulkan catatan Lintang','Collect Lintang\'s notes',[['Dewi','"Hari ke-12. Aku masih hidup. Mereka mencari darahku."','"Day 12. I\'m still alive. They want my blood."']]),
    S_('goto',1,'Cari tangga keluar','Find the way out',[])],
  outro:[
    ['Dewi','Dia lolos lewat saluran timur. Lintang masih hidup.','She escaped through the east drain. Lintang is alive.'],
    ['Kapten Arya','Selesaikan ini, lalu kita jemput dia.','We finish this, then we go get her.'],
    ['Dewi','Kalau Sagara tidak pernah terjadi, kita tidak akan di sini.','If Sagara never happened, we wouldn\'t be here.'],
    ['Kapten Arya','...Saya masih memimpikannya.','...I still dream about it.']] },

{ title:['Kilas Balik: Sagara','Flashback: Sagara'], map:'desa', env:'fajar', squad:FULL, doc:1, flashback:true,
  intro:[
    ['Narator','Dua tahun sebelumnya. Desa Sagara, pagi hari.','Two years earlier. Sagara village, morning.'],
    ['Komando','Asura, desa itu disusupi. Bakar semuanya.','Asura, the village is compromised. Burn it all.'],
    ['Bima','Disusupi apa? Ayam?','Compromised by what? Chickens?'],
    ['Kapten Arya','Komando, di sini hanya petani dan anak-anak. Kami tidak akan menembak.','Command, there are only farmers and children here. We will not fire.'],
    ['Komando','Kalau begitu, Unit Hitam yang akan menyelesaikan.','Then the Black Unit will finish it.',{stinger:1}],
    ['Kapten Arya','Turunkan senjata kepada warga. Angkat ke siapa pun yang menyakiti mereka.','Guns down for the villagers. Guns up for anyone who hurts them.']],
  stages:[
    S_('hunt',14,'Lindungi desa dari Unit Hitam','Protect the village from the Black Unit',[['Dewi','Mereka menembaki rumah warga!','They\'re shooting into the homes!'],['Jaka','Ini hari pertama saya bertugas...','This is my first day on duty...']]),
    S_('goto',1,'Periksa sumur desa','Check the village well',[['Sari','Airnya berbau logam. Ada tabung kosong di sini.','The water smells of metal. There are empty vials here.']]),
    S_('hunt',10,'Tahan sampai warga kabur','Hold them until the villagers flee',[])],
  outro:[
    ['Jenderal Surya','Arya. Kamu mempermalukan saya. Tapi... saya bangga.','Arya. You embarrassed me. And yet... I am proud.',{enter:'Jenderal Surya'}],
    ['Jenderal Surya','Ambil jaket hijau ini. Punya ayahmu.','Take this green jacket. It was your father\'s.'],
    ['Narator','Malam itu, air sumur Sagara mulai membunuh. Dan membangunkan.','That night, the Sagara well began to kill. And to wake.',{stinger:1,horde:8}]] },

{ title:['Desa yang Terbakar','The Burned Village'], map:'desa', env:'merah', squad:['Raka','Dewi','Sari','Jaka'], doc:1,
  choice:{ q:['Jaka digigit. Hanya ada SATU ampul penawar, dan ampul itu juga bukti paling kuat.','Jaka is bitten. There is only ONE antidote vial, and it is also the strongest evidence.'],
    a:{ text:['Suntikkan ke Jaka','Inject Jaka'], flag:{ jaka:true }, lines:[['Jaka','...Kapten, buktinya?','...Captain, the evidence?',{kneel:'Jaka'}],['Kapten Arya','Bukti bisa dicari. Kamu tidak.','Evidence can be found. You can\'t.'],['Sari','Demamnya turun. Dia selamat.','The fever\'s breaking. He\'ll live.']] },
    b:{ text:['Simpan sebagai bukti (+2 dokumen)','Keep it as evidence (+2 documents)'], flag:{ jaka:false, vial:true }, lines:[['Jaka','Tidak apa-apa, Kap. Bawa ampulnya. Biar semua orang tahu.','It\'s okay, Cap. Take the vial. Let everyone know.',{kneel:'Jaka'}],['Jaka','Bawang putih dulu... baru nasi... kan, Bang?','Garlic first... then rice... right, Bima?'],['Narator','Jaka tidak bangun lagi. Sari memastikan ia tidak akan pernah bangun.','Jaka did not wake. Sari made sure he never would.',{die:'Jaka'}]] } },
  intro:[
    ['Narator','Lorong itu keluar di tempat yang paling tidak ingin Arya lihat lagi.','The tunnel surfaces at the one place Arya never wanted to see again.'],
    ['Kapten Arya','Sagara. Sudah jadi abu.','Sagara. Burned to ash.'],
    ['Dr. Laras','Di sinilah wabah pertama. Kalamaya cuma percobaan kedua.','The first outbreak was here. Kalamaya was only the second trial.'],
    ['Jaka','Kapten, ada anak kecil di rumah itu... bukan. Bukan anak kecil lagi.','Captain, there\'s a child in that house... no. Not a child anymore.',{horde:7}]],
  stages:[
    S_('kill',40,'Bertahan di antara puing','Survive among the ruins',[]),
    S_('collect',3,'Ambil sampel dari sumur dan rumah','Take samples from the well and houses',[]),
    S_('survive',75,'Bertahan sampai Sari selesai','Survive until Sari is done',[['Jaka','Argh! Dia menggigit saya!','Argh! It bit me!',{stinger:1}]])],
  outro:[
    ['Sari','Kapten, Jaka kena. Dalam. Darahnya tidak cukup kuat melawan strain Sagara.','Captain, Jaka is bitten. Deep. His blood isn\'t strong enough for the Sagara strain.'],
    ['Dr. Laras','Saya punya satu ampul penawar. Hanya satu.','I have one vial of antidote. Only one.']] },

{ title:['Pangkalan Varuna','Varuna Base'], map:'pangkalan', env:'malam', squad:['Raka','Dewi','Sari','Jaka'], doc:1,
  intro:[
    ['Raka','Pesawat pembom berangkat dari pangkalan ini pukul empat pagi.','The bombers leave this base at 4 AM.'],
    ['Kapten Arya','Kalau kita sabotase radarnya, mereka tertunda. Kita ambil berkas sekalian.','Sabotage the radar and they\'re delayed. We grab the files too.'],
    ['Dewi','Menyerang pangkalan negara sendiri. Sekarang kita benar-benar teroris.','Attacking our own nation\'s base. Now we really are terrorists.'],
    ['Kapten Arya','Negara itu bukan gedung atau jenderal. Negara itu orang-orang di Kalamaya.','A country isn\'t a building or a general. It\'s the people of Kalamaya.']],
  stages:[
    S_('hunt',15,'Tembus pertahanan pangkalan','Break through the base defenses',[['Raka','Pasukan berat di menara!','Heavy troopers by the towers!']]),
    S_('gen',3,'Sabotase panel radar','Sabotage the radar panels',[]),
    S_('collect',3,'Curi berkas perintah','Steal the order files',[]),
    S_('hunt',15,'Tahan serangan balasan','Repel the counterattack',[['Sari','Mereka tidak ada habisnya!','There\'s no end to them!']])],
  outro:[
    ['Komando','Selamat malam, Asura. Terima kasih sudah membuktikan serumnya bekerja.','Good evening, Asura. Thank you for proving the serum works.'],
    ['Kapten Arya','Suara itu selama ini disamarkan... Jenderal?','That voice was filtered all along... General?'],
    ['Jenderal Surya','Kamu selalu lambat mengenali ayahmu sendiri.','You were always slow to recognize your own father.',{stinger:1}],
    ['Narator','Jaring listrik jatuh dari menara. Gelap.','An electric net drops from the tower. Darkness.',{boom:1,kneel:'Kapten Arya'}]] },

{ title:['Sel Nomor Nol','Cell Zero'], map:'pangkalan', env:'gelap', squad:[], doc:1, noWeapon:true,
  intro:[
    ['Jenderal Surya','Enam subjek. Saya hanya butuh satu yang utuh. Kamu boleh lari, Nak.','Six subjects. I only need one intact. You may run, son.'],
    ['Jenderal Surya','Saya lepaskan peliharaan saya. Anggap saja latihan.','I\'ve released my pet. Consider it training.',{stinger:1}],
    ['Raka','Kapten, ini Raka. Sel saya terbuka. Cari tiga sekering, saya nyalakan gerbang.','Captain, it\'s Raka. My cell is open. Find three fuses and I\'ll power the gate.'],
    ['Kapten Arya','Tanpa senjata lagi. Baik.','Unarmed again. Fine.']],
  stages:[
    S_('collect',3,'Cari sekering sambil bersembunyi','Find the fuses while hiding',[['Raka','Loker! Masuk loker kalau dia melihat Anda!','Lockers! Get in one if he sees you!']]),
    S_('goto',1,'Capai panel gerbang','Reach the gate panel',[]),
    S_('goto',1,'LARI KE GERBANG!','RUN TO THE GATE!',[['Dewi','Cepat, Kapten! Dia di belakang!','Faster, Captain! He\'s right behind you!']])],
  outro:[
    ['Dewi','Dapat. Senjata, rompi, dan kartu ke Laboratorium Nol.','Got them. Guns, vests, and a card to Laboratory Zero.',{enter:'Dewi'}],
    ['Raka','Kapten... suara-suara di kepala saya makin keras.','Captain... the noises in my head are getting louder.'],
    ['Sari','Waktu kita tidak banyak.','We don\'t have much time.']] },

{ title:['Laboratorium Nol','Laboratory Zero'], map:'lab', env:'lab', squad:['Raka','Dewi','Sari','Jaka'], doc:2,
  intro:[
    ['Dr. Laras','Sebelum kalian masuk, kalian harus tahu. Sayalah yang meracik serum pertamanya.','Before you go in, you must know. I made the first serum.',{enter:'Dr. Laras'}],
    ['Sari','Anda?!','You?!'],
    ['Dr. Laras','Katanya obat luka tempur. Saat saya sadar, anak saya sudah mereka sandera.','They called it a combat medicine. When I understood, they already held my son.'],
    ['Kapten Arya','Jawab itu di pengadilan. Sekarang bantu kami hidup.','Answer for it in court. Right now, help us live.']],
  stages:[
    S_('gen',3,'Nyalakan inti laboratorium','Power up the lab core',[]),
    S_('kill',45,'Hancurkan subjek percobaan','Destroy the test subjects',[['Dewi','Tabung-tabungnya pecah!','The tanks are breaking!']]),
    S_('hold',90,'Jaga komputer saat data disalin','Guard the computer while data copies',[['Dr. Laras','Enam puluh persen... jangan biarkan mereka menyentuhnya!','Sixty percent... don\'t let them touch it!']])],
  outro:[
    ['Berkas','"Subjek 01-06: kirim ke zona merah untuk panen antibodi. Jangan dievakuasi."','"Subjects 01-06: send to the red zone to harvest antibodies. Do not evacuate."'],
    ['Dr. Laras','Data selesai. Kita bisa... Sari, di belakangmu!','Data\'s done. We can... Sari, behind you!',{horde:9,stinger:1}],
    ['Sari','Bawa dokternya! Dia satu-satunya saksi!','Take the doctor! She\'s the only witness!'],
    ['Kapten Arya','SARI!','SARI!'],
    ['Sari','Saya medis, Kap. Tugas saya memastikan orang lain pulang.','I\'m the medic, Cap. My job is making sure others get home.'],
    ['Narator','Sari menutup pintu baja dari sisi yang salah, sambil tersenyum.','Sari sealed the steel door from the wrong side, smiling.',{die:'Sari',boom:1}]] },

{ title:['Ayah Nisa','Nisa\'s Father'], map:'lab', env:'merah', squad:['Dewi','Jaka'], doc:1,
  intro:[
    ['Raka','Kapten... jangan dekat-dekat.','Captain... stay back.',{enter:'Raka'}],
    ['Raka','Saya masih bisa dengar kalian. Tapi tangan saya sudah bukan milik saya.','I can still hear you. But my hands aren\'t mine anymore.',{kneel:'Raka'}],
    ['Kapten Arya','Bertahan. Kita punya data serumnya.','Hold on. We have the serum data.'],
    ['Raka','Terlambat. Hentikan saya sebelum saya melukai kalian. Dan Nisa...','Too late. Stop me before I hurt you. And Nisa...'],
    ['Raka','...bilang ayahnya pulang agak telat.','...tell her Dad will be home a little late.'],
    ['Narator','Matanya berubah merah.','His eyes turned red.',{die:'Raka',stinger:1}]],
  stages:[
    S_('boss',1,'Hentikan Raka','Stop Raka',[['Dewi','Dia masih bergerak seperti prajurit!','He still moves like a soldier!'],['Kapten Arya','Maafkan saya, Raka...','Forgive me, Raka...']],{boss:'raka'})],
  outro:[
    ['Narator','Di saku Raka ada gambar krayon: seorang tentara menggandeng anak kecil.','In Raka\'s pocket: a crayon drawing of a soldier holding a child\'s hand.',{kneel:'Kapten Arya'}],
    ['Dewi','Kapten. Berdiri. Jangan sampai gambar itu tidak pernah sampai.','Captain. Get up. That drawing has to reach her.'],
    ['Kapten Arya','Surya ada di alun-alun. Ini berakhir pagi ini.','Surya is at the city square. This ends this morning.']] },

{ title:['Jenderal yang Tidak Mati','The Undying General'], map:'kota', env:'merah', squad:['Dewi','Jaka'], doc:1,
  intro:[
    ['Jenderal Surya','Negara ini sakit. Dikepung dari luar, busuk dari dalam. Aku memberinya obat.','This nation is sick. Surrounded outside, rotting inside. I am giving it the cure.',{enter:'Jenderal Surya'}],
    ['Kapten Arya','Anda memberinya wabah. Tiga ratus ribu orang.','You gave it a plague. Three hundred thousand people.'],
    ['Jenderal Surya','Di Sagara kamu menyelamatkan empat puluh petani, lalu merasa suci.','At Sagara you saved forty farmers and felt like a saint.'],
    ['Dewi','Adik saya. Kenapa Anda memburunya?','My sister. Why are you hunting her?'],
    ['Jenderal Surya','Darahnya lebih kuat dari kalian semua.','Her blood is stronger than all of yours.'],
    ['Kapten Arya','Cukup.','Enough.'],
    ['Jenderal Surya','Kalau begitu lihat obatku bekerja pada tubuhku sendiri!','Then watch my cure work on my own body!',{stinger:1,boom:1}]],
  stages:[
    S_('hunt',10,'Habisi pengawal pribadi Surya','Take down Surya\'s bodyguards',[]),
    S_('boss',1,'Kalahkan Jenderal Surya','Defeat General Surya',[['Dr. Laras','Bidik kepalanya, jangan diam di satu tempat!','Aim for the head and keep moving!'],['Jenderal Surya','Arya... kamu tega menembak orang yang mengajarimu memegang senapan?','Arya... you\'d shoot the man who taught you to hold a rifle?'],['Kapten Arya','Anda juga mengajari untuk apa senapan itu dipakai. Anda yang lupa.','You also taught me what it\'s for. You\'re the one who forgot.']],{boss:'boss'})],
  outro:[
    ['Jenderal Surya','Jaket hijau itu... masih kamu simpan?','That green jacket... do you still have it?'],
    ['Kapten Arya','...Masih, Pak.','...I do, sir.'],
    ['Narator','Sesaat, mata merah itu kembali menjadi mata seorang ayah. Lalu padam.','For a moment the red eyes were a father\'s again. Then they went dark.'],
    ['Komando','Perintah pengeboman tetap berlaku. Otorisasi: Menteri Pertahanan.','The bombing order stands. Authorized by the Minister of Defense.',{stinger:1}]] },

{ title:['Lari Menuju Fajar','Race to Dawn'], map:'hutan', env:'fajar', squad:['Dewi','Jaka'], doc:1,
  intro:[
    ['Pilot Garuda-2','Tim Asura, ini Garuda-2, Pasukan Perdamaian. Titik jemput ada di pelabuhan. Antena di hutan harus hidup dulu.','Asura team, Garuda-2, Peacekeeping Force. Pickup is at the harbor. The forest antenna must come online first.'],
    ['Dewi','Kalau kita hidup, aku mau tidur seminggu.','If we live, I\'m sleeping for a week.'],
    ['Kapten Arya','Dua minggu. Perintah.','Two weeks. That\'s an order.']],
  stages:[
    S_('gen',3,'Hidupkan antena darurat','Power the emergency antenna',[]),
    S_('hunt',15,'Terobos blokade tentara','Break the army blockade',[['Dewi','Mereka tidak menyerah juga!','They just won\'t quit!']]),
    S_('goto',1,'Menuju jalan pelabuhan','Reach the harbor road',[])],
  outro:[
    ['Pilot Garuda-2','Sinyal diterima. Tiga menit dari sekarang.','Signal received. Three minutes out.'],
    ['Dr. Laras','Kapten, datanya bisa disiarkan dari menara pelabuhan. Tapi prosesnya lama.','Captain, the data can be broadcast from the harbor tower. But it takes time.']] },

{ title:['Fajar Evakuasi','Evacuation Dawn'], map:'pelabuhan', env:'fajar', squad:['Dewi','Jaka'], doc:1, heli:true,
  intro:[
    ['Narator','Matahari belum terbit. Seluruh kota bergerak menuju pelabuhan.','The sun is not up yet. The whole city is moving toward the harbor.',{horde:10}],
    ['Dewi','Pesan dari kamp pengungsi: "Kak, aku menunggu. Lintang."','Message from the refugee camp: "I\'m waiting, sis. Lintang."'],
    ['Kapten Arya','Berarti kamu harus pulang.','Then you have to make it home.'],
    ['Dewi','Kita.','We.']],
  stages:[
    S_('survive',150,'Bertahan sampai helikopter tiba','Survive until the helicopter arrives',[['Pilot Garuda-2','Satu setengah menit!','Ninety seconds!']]),
    S_('goto',1,'Capai helikopter','Reach the helicopter',[['Pilot Garuda-2','Saya sudah mendarat! Cepat!','I\'m down! Move!']],{heli:true})],
  outro:[
    ['Pilot Garuda-2','Naik sekarang! Pembom sepuluh menit lagi!','Get on now! Bombers are ten minutes out!',{heli:1}],
    ['Dr. Laras','Siaran belum jalan. Kalau kita pergi, buktinya ikut terbakar.','The broadcast hasn\'t started. If we leave, the evidence burns with the city.']] },
];

// keputusan terakhir menentukan ending
const DOCS_NEEDED = 10;
const FINALE = {
  q:['Siarkan semua bukti dulu, atau naik helikopter sekarang?','Broadcast all the evidence first, or board the helicopter now?'],
  a:['SIARKAN KEBENARAN (bertahan 90 detik lagi)','BROADCAST THE TRUTH (hold 90 more seconds)'],
  b:['SELAMATKAN DIRI SEKARANG','SAVE OURSELVES NOW'],
};
const BROADCAST = { title:['Siaran Terakhir','The Last Broadcast'], map:'pelabuhan', env:'fajar', squad:['Dewi','Jaka'], doc:0, heli:true, intro:[], outro:[],
  stages:[S_('hold',90,'Jaga menara siaran!','Guard the broadcast tower!',[['Kapten Arya','Seluruh dunia harus melihat ini.','The whole world has to see this.'],['Dr. Laras','Lima puluh persen!','Fifty percent!']])] };
const ENDINGS = {
  good:{ title:['GOOD ENDING — Fajar Kebenaran','GOOD ENDING — Dawn of Truth'], env:'fajar', lines:[
    ['Narator','Saat matahari terbit, seluruh dunia membaca berkas Proyek ASURA.','As the sun rose, the whole world was reading the ASURA files.',{heli:1}],
    ['Narator','Perintah pengeboman dibatalkan. Menteri Pertahanan ditangkap di ruang kerjanya.','The bombing was called off. The Minister of Defense was arrested at his desk.'],
    ['Dewi','...Lintang. Ini Kakak.','...Lintang. It\'s me.'],
    ['Narator','Serum dari darah Lintang dan Tim Asura menyembuhkan ribuan orang.','A serum from Lintang\'s and Asura\'s blood healed thousands.'],
    ['Narator','Arya mengetuk sebuah pintu, membawa gambar krayon. Seorang gadis kecil membukanya.','Arya knocked on a door holding a crayon drawing. A little girl opened it.'],
    ['Kapten Arya','Nisa? Ayahmu pahlawan. Dia pulang... lewat cerita ini.','Nisa? Your father was a hero. He comes home... in this story.'],
    ['Narator','Di kota, sebuah warung nasi goreng dibuka. Namanya: BIMA.','In the city, a fried rice stall opened. Its name: BIMA\'S.']] },
  bad:{ title:['BAD ENDING — Kebohongan yang Menang','BAD ENDING — The Lie Wins'], env:'merah', lines:[
    ['Narator','Helikopter lepas landas. Di bawahnya, pembom menghapus Kalamaya dan semua buktinya.','The helicopter lifted off. Below, bombers erased Kalamaya and every trace of proof.',{heli:1,boom:1}],
    ['Narator','Televisi negara melaporkan: "Teroris bersandi Asura meledakkan kota."','State television reported: "Terrorists codenamed Asura destroyed the city."',{boom:1}],
    ['Dewi','Kapten... tidak ada yang percaya kita.','Captain... nobody believes us.'],
    ['Dr. Laras','Maaf... saya sembunyikan gigitan ini.','I\'m sorry... I hid this bite.',{stinger:1}],
    ['Narator','Dokter itu membuka matanya. Merah. Di dalam kabin yang tertutup.','The doctor opened her eyes. Red. Inside a sealed cabin.'],
    ['Narator','Helikopter itu jatuh di ibu kota. Tidak ada yang selamat. Kecuali wabahnya.','The helicopter crashed into the capital. Nothing survived. Except the plague.',{boom:1,horde:14}]] },
};

const SURVIVAL = { title:['MODE BERTAHAN','SURVIVAL MODE'], env:'merah', squad:FULL, survival:true,
  intro:[['Pilot Garuda-2','Bantuan evakuasi tiba dalam sepuluh menit. Gelombang akan makin ganas.','Evacuation arrives in ten minutes. The waves will only get worse.'],['Bima','Sepuluh menit? Pesan makanan saja lebih cepat.','Ten minutes? Food delivery is faster.']],
  stages:[S_('survive',600,'Bertahan sampai evakuasi tiba','Survive until evacuation',[['Sari','Yang terluka, mendekat ke saya!','If you\'re hurt, come to me!'],['Pilot Garuda-2','Tentara Varuna ikut masuk! Hati-hati!','Varuna troops are moving in! Watch out!'],['Pilot Garuda-2','Dua menit lagi!','Two minutes!']],{heli:true})],
  outro:[['Pilot Garuda-2','Semua naik! Kalian berhasil!','Everyone aboard! You made it!',{heli:1}]] };

// kejutan: terbuka setelah salah satu ending
const SECRET = { title:['KEJUTAN: Balasan Raka','SECRET: Raka\'s Revenge'], map:'pangkalan', env:'merah', squad:[], zombie:true,
  intro:[['Narator','Raka belum sepenuhnya mati.','Raka was not completely gone.',{stinger:1}],['Raka','...Gelap. Lapar. Tapi aku ingat namaku. Aku ingat Nisa.','...Dark. Hungry. But I remember my name. I remember Nisa.'],['Raka','Dan aku ingat siapa yang melakukan ini.','And I remember who did this to me.'],['Narator','Kali ini, KAMU zombienya.','This time, YOU are the zombie.']],
  stages:[S_('hunt',30,'Cakar semua tentara Varuna','Claw down every Varuna soldier',[['Raka','Peluru... tidak terasa seperti dulu.','Bullets... don\'t feel like they used to.']])],
  outro:[['Narator','Pangkalan itu sunyi. Raka duduk memandangi gambar krayon sampai matahari terbit.','The base fell silent. Raka sat looking at a crayon drawing until sunrise.'],['Raka','Ayah... pulang agak telat, Nisa.','Dad\'s... going to be a little late, Nisa.']] };
