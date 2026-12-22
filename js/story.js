'use strict';
/* SINYAL HILANG — 8 bab. Baris: [siapa, Indonesia, Inggris, aksi?]
   aksi adegan: die/kneel/enter:'Nama', horde:n, boom:1, stinger:1, music
   misi: collect | gen | talk | loot | door | goto | escape | hide | kill | hunt | survive | hold | boss */
const S_ = (type, n, id, en, more) => ({ type, n, text:[id, en], ...more });
const NPC = (name, lines, give) => ({ name, lines, give });

const CHAPTERS = [
{ title:['Jatuh','The Fall'], map:'hutan', env:'gelap', weather:'badai', guns:[], doc:1, ride:'heli',
  pre:{ map:'kabin', env:'gelap', squad:['Kapten Arya','Dewi','Bima','Sari','Jaka'], lines:[
    ['Narator','Republik Varuna. Tengah malam. Sebuah helikopter tanpa nomor menembus badai.','Republic of Varuna. Midnight. An unmarked helicopter cuts through the storm.'],
    ['Kapten Arya','Dengar. Sasaran kita sel teroris di Kalamaya. Distrik sudah dikosongkan.','Listen. Our target is a terror cell in Kalamaya. The district is evacuated.'],
    ['Bima','Habis ini aku mau buka warung nasi goreng. Serius.','After this I\'m opening a fried rice stall. I mean it.'],
    ['Dewi','Adikku, Lintang, tinggal di sana. Sudah tiga minggu teleponnya mati.','My sister Lintang lives there. Her phone has been dead for three weeks.'],
    ['Sari','Raka, itu gambar siapa?','Raka, whose drawing is that?'],
    ['Raka','Nisa. Anakku. Katanya ini aku... naik helikopter.','Nisa. My daughter. She says that\'s me... in a helicopter.'],
    ['Jaka','Kap, kenapa pilotnya memakai parasut?','Cap, why is the pilot wearing a parachute?',{stinger:1}],
    ['Kapten Arya','PEGANGAN!','HOLD ON!',{boom:1}]] },
  cine:'crash',
  intro:[
    ['Raka','...Kapten? Bima? Siapa saja... jawab.','...Captain? Bima? Anyone... answer me.',{die:'Bima'}],
    ['Kapten Arya','Raka... pilot itu... melompat. Kita dijatuhkan.','Raka... the pilot... jumped. They dropped us.',{kneel:'Kapten Arya'}],
    ['Dewi','Kalau kamu ketemu Lintang... kasih ini. Kalung tentaraku.','If you find Lintang... give her this. My dog tag.',{die:'Dewi',music:'farewell'}],
    ['Kapten Arya','Telepon satelitku... ambil. Jangan percaya Komando. Pulanglah ke anakmu.','My satellite phone... take it. Don\'t trust Command. Go home to your girl.',{die:'Kapten Arya'}],
    ['Narator','Lima orang tidak akan pulang. Raka sendirian. Dan sesuatu di hutan mendengar ledakan itu.','Five will never go home. Raka is alone. And something in the forest heard the blast.',{stinger:1}]],
  stages:[
    S_('collect',1,'Ambil telepon satelit Kapten Arya','Take Captain Arya\'s satellite phone', { item:'phone', near:1 }),
    S_('loot',1,'Cari senjata di mayat prajurit','Find a weapon on a dead soldier', { gun:'g9', say:[['Dr. Laras','...halo? Ini frekuensi Arya? Saya dokter Laras. Dengar baik-baik: jangan berteriak.','...hello? Is this Arya\'s line? I\'m Doctor Laras. Listen carefully: do not shout.'],['Raka','Kapten sudah gugur. Saya Raka.','The captain is gone. This is Raka.']] }),
    S_('door',1,'Masuk ke pos jagawana','Get inside the ranger post', { to:'ruang', chase:'jangkung', say:[['Dr. Laras','Sinyal Anda hilang? Itu artinya salah satu "mereka" dekat. Peluru tidak akan cukup. LARI.','Losing signal? That means one of "them" is close. Bullets won\'t do it. RUN.']] }),
    S_('talk',1,'Bicara dengan orang di dalam pos','Talk to the man inside', { npc:NPC('Pak Darto',[
      ['Pak Darto','Turunkan senjatamu, Nak. Aku cuma penjaga hutan. Yang di luar itu... dulu juga penjaga hutan.','Lower your gun, son. I\'m just a ranger. The thing outside... used to be one too.'],
      ['Raka','Apa yang terjadi di negara ini?','What happened to this country?'],
      ['Pak Darto','Tiga minggu lalu truk tentara masuk hutan. Besoknya, burung berhenti berbunyi.','Three weeks ago army trucks came into the forest. The next day, the birds stopped singing.'],
      ['Pak Darto','Pergilah ke Desa Sagara. Nyalakan suar di lapangan, biar heli Pasukan Perdamaian melihatmu.','Go to Sagara village. Light the flare in the field so the peacekeepers\' helicopter can see you.'],
      ['Raka','Bapak ikut?','Are you coming?'],
      ['Pak Darto','Istriku dikubur di belakang pos ini. Aku sudah berjanji tidak meninggalkannya.','My wife is buried behind this post. I promised not to leave her.']], 'ammo') }),
    S_('door',1,'Keluar dari pos','Leave the post', { to:'hutan' }),
    S_('goto',1,'Nyalakan suar di titik jemput','Light the flare at the pickup point', { heli:1 })],
  outro:[
    ['Pilot Garuda-2','Di sini Garuda-2, Pasukan Perdamaian. Saya lihat suar Anda. Turun dalam sepuluh detik.','Garuda-2, Peacekeeping Force. I see your flare. Ten seconds.'],
    ['Raka','Bawa aku ke Sagara. Ada janji yang harus kutepati.','Take me to Sagara. I have a promise to keep.']] },

{ title:['Desa yang Diam','The Silent Village'], map:'desa', env:'malam', weather:'hujan', guns:['g9'], doc:1, ride:'truck', folk:3,
  intro:[
    ['Pilot Garuda-2','Saya tidak bisa menunggu di sini. Cari Lintang, saya pantau lewat telepon satelit.','I can\'t wait here. Find Lintang, I\'ll be on the sat phone.'],
    ['Nisa','Ayah? Ini Nisa. Ayah di mana? Kok suaranya hujan?','Daddy? It\'s Nisa. Where are you? Why does it sound like rain?'],
    ['Raka','Ayah lagi kerja, Sayang. Sudah makan?','Daddy\'s working, sweetheart. Have you eaten?'],
    ['Nisa','Sudah. Ayah janji pulang sebelum ulang tahunku ya.','Yes. Promise you\'ll be home before my birthday.'],
    ['Raka','...Janji.','...Promise.']],
  stages:[
    S_('talk',1,'Tanya warga yang bertahan','Ask a survivor for help', { npc:NPC('Lintang',[
      ['Lintang','Seragam itu... Kakakku bersamamu? Dewi?','That uniform... is my sister with you? Dewi?'],
      ['Raka','Dia memintaku memberikan ini.','She asked me to give you this.',{music:'farewell'}],
      ['Lintang','...Tidak. Dia bilang akan menjemputku. Dia selalu menepati kata-katanya.','...No. She said she\'d come for me. She always kept her word.',{kneel:'Lintang'}],
      ['Raka','Dia menepatinya. Lewat aku.','She did. Through me.'],
      ['Lintang','Genset desa mati. Kalau lampu menyala, warga yang sembunyi bisa berkumpul. Carikan bensin.','The village generator is dead. With lights on, the hidden villagers can gather. Find fuel.']], 'bandage') }),
    S_('collect',3,'Kumpulkan jeriken bensin','Collect fuel cans', { item:'fuel' }),
    S_('gen',1,'Hidupkan genset desa','Start the village generator', { say:[['Lintang','Hati-hati. Suaranya akan memanggil mereka.','Careful. The noise will call them.']] }),
    S_('survive',60,'Lindungi warga sampai berkumpul','Protect the villagers while they gather', { say:[['Lintang','Tahan mereka! Anak-anak masih di jalan!','Hold them back! The children are still coming!'],['Raka','Aku tidak ke mana-mana!','I\'m not going anywhere!']] }),
    S_('talk',1,'Kembali ke Lintang','Return to Lintang', { npc:NPC('Lintang',[
      ['Lintang','Sebelas orang selamat. Kakak pasti bangga.','Eleven survivors. My sister would be proud.'],
      ['Lintang','Dokter Laras ada di kota. Truk tua di ujung jalan masih bisa jalan. Pakai itu.','Doctor Laras is in the city. The old truck down the road still runs. Take it.'],
      ['Lintang','Dan ini. Senapan almarhum ayahku.','And this. My late father\'s shotgun.']], 'pompa') })],
  outro:[['Lintang','Raka. Jangan mati. Sudah cukup.','Raka. Don\'t die. Enough have.']] },

{ title:['Kota Tanpa Sinyal','No Signal City'], map:'kota', env:'malam', weather:'hujan', guns:['g9','pompa'], doc:1, ride:'walk', folk:2,
  intro:[
    ['Dr. Laras','Raka, saya di apotek dekat alun-alun. Ambulans yang terbakar itu patokannya.','Raka, I\'m at the pharmacy near the square. Look for the burning ambulance.'],
    ['Jenderal Surya','Sersan Raka. Kamu masih hidup. Mengesankan.','Sergeant Raka. Still alive. Impressive.'],
    ['Raka','Anda yang menjatuhkan kami.','You brought us down.'],
    ['Jenderal Surya','Negara yang menjatuhkan kalian. Aku hanya menandatangani.','The nation brought you down. I only signed.',{stinger:1}]],
  stages:[
    S_('door',1,'Masuk ke apotek','Enter the pharmacy', { to:'ruang' }),
    S_('talk',1,'Temui Dokter Laras','Meet Doctor Laras', { npc:NPC('Dr. Laras',[
      ['Dr. Laras','Anda lebih muda dari suara Anda. Duduk. Lukanya saya lihat.','You\'re younger than you sound. Sit. Let me see that wound.'],
      ['Raka','Dokter tahu soal wabah ini sejak awal, kan?','You\'ve known about this plague from the start, haven\'t you?'],
      ['Dr. Laras','Saya... ikut membuatnya.','I... helped make it.',{stinger:1}],
      ['Dr. Laras','Penawarnya bisa dibuat. Bahannya ada di Rumah Sakit Harapan. Tapi butuh daya listrik dulu.','A cure can be made. The ingredients are at Harapan Hospital. But we need power first.']], 'pill') }),
    S_('door',1,'Keluar ke jalan','Go back outside', { to:'kota' }),
    S_('collect',3,'Cari sekring gardu listrik','Find the substation fuses', { item:'fuse', say:[['Dr. Laras','Sekringnya tersebar. Dengarkan sekeliling sebelum mengambil.','The fuses are scattered. Listen before you grab them.']] }),
    S_('gen',2,'Pasang sekring di dua gardu','Install the fuses at two substations'),
    S_('escape',1,'Sesuatu datang! Lari ke titik jemput','Something is coming! Run to the pickup', { chase:'jagal', heli:1, say:[['Dr. Laras','Itu Si Penjagal. Jangan dilawan. Sembunyi di loker kalau terpaksa!','That\'s the Butcher. Don\'t fight it. Hide in a locker if you must!']] })],
  outro:[['Pilot Garuda-2','Naik! Atap rumah sakit satu-satunya tempat saya bisa turun.','Get in! The hospital roof is the only place I can land.']] },

{ title:['Bangsal Jerit','The Screaming Ward'], map:'rs', env:'gelap', weather:'badai', guns:['g9'], doc:1, ride:'walk',
  intro:[
    ['Raka','Senapanku jatuh di atap. Tinggal pistol.','My shotgun went off the roof. Only the pistol left.'],
    ['Dr. Laras','Jangan khawatirkan itu. Ada pasien yang... tidak pernah keluar dari sini.','Don\'t worry about that. There\'s a patient who... never left this place.'],
    ['Dr. Laras','Kami memanggilnya Si Pengantin. Dia diam selama Anda menatapnya.','We called her the Bride. She stays still while you watch her.',{stinger:1}]],
  stages:[
    S_('collect',3,'Ambil sampel penawar','Collect cure samples', { item:'medicine', chase:'pengantin' }),
    S_('door',1,'Masuk ke ruang arsip','Enter the records room', { to:'ruang' }),
    S_('collect',1,'Putar rekaman di meja arsip','Play the tape on the desk', { item:'tape', near:1 }),
    S_('talk',1,'Periksa suster yang terluka','Check on the wounded nurse', { npc:NPC('Suster Wulan',[
      ['Suster Wulan','Jangan dekat-dekat. Saya sudah digigit sejak sore.','Stay back. I was bitten this afternoon.'],
      ['Raka','Kami punya sampel penawar.','We have cure samples.'],
      ['Suster Wulan','Simpan untuk yang masih sempat. Tolong... bilang pada ibu saya, saya tidak lari dari pasien.','Save it for someone with time. Please... tell my mother I didn\'t abandon my patients.',{die:'Suster Wulan',music:'farewell'}]], 'bandage') }),
    S_('door',1,'Keluar dari ruang arsip','Leave the records room', { to:'rs' }),
    S_('escape',1,'Capai tangga darurat','Reach the emergency stairs', { chase:'pengantin' })],
  outro:[['Dr. Laras','Atap sudah penuh. Lewat gorong-gorong. Itu satu-satunya jalan ke pangkalan.','The roof is overrun. Go through the sewers. It\'s the only way to the base.']] },

{ title:['Di Bawah Tanah','Underground'], map:'sewer', env:'gelap', weather:'malam', guns:[], doc:1, ride:'heli', lost:1,
  intro:[
    ['Raka','Airnya naik. Senjataku hanyut.','The water surged. My weapons are gone.'],
    ['Raka','Dokter? Dokter Laras? ...Sinyal hilang.','Doctor? Doctor Laras? ...Signal lost.'],
    ['Narator','Tanpa peta. Tanpa senjata. Hanya napasnya sendiri. Dan napas lain.','No map. No weapon. Only his own breathing. And someone else\'s.',{stinger:1}]],
  stages:[
    S_('gen',2,'Nyalakan dua pompa air','Start the two water pumps', { chase:'merayap' }),
    S_('collect',2,'Cari dua katup pintu air','Find two floodgate valves', { item:'valve', chase:'mekar' }),
    S_('hide',45,'Mereka berdua datang. Sembunyi dan bertahan!','Both are coming. Hide and survive!', { chase:'merayap', chase2:'mekar' }),
    S_('escape',1,'Lari ke tangga keluar','Run to the exit ladder', { chase:'jangkung' })],
  outro:[
    ['Pilot Garuda-2','Raka! Akhirnya! Sinyalmu muncul lagi.','Raka! Finally! Your signal is back.'],
    ['Nisa','Ayah, aku mimpi Ayah di tempat gelap. Ayah takut?','Daddy, I dreamed you were somewhere dark. Were you scared?'],
    ['Raka','Takut, Nak. Terus Ayah ingat kamu.','I was, honey. Then I thought of you.']] },

{ title:['Pangkalan Pengkhianat','Traitor Base'], map:'pangkalan', env:'malam', weather:'badai', guns:['g9'], doc:1, ride:'walk',
  intro:[
    ['Dr. Laras','Lab Nol ada di bawah pangkalan ini. Prajuritnya diperintah menembak siapa pun.','Lab Zero is under this base. The soldiers have orders to shoot anyone.'],
    ['Raka','Mereka cuma menjalankan perintah. Seperti aku kemarin.','They\'re just following orders. Like me, yesterday.']],
  stages:[
    S_('loot',1,'Ambil senapan serbu dari prajurit gugur','Take a rifle from a fallen soldier', { gun:'ar7' }),
    S_('hunt',8,'Terobos penjagaan','Break through the guards'),
    S_('talk',1,'Ada prajurit menyerah. Bicara dengannya','A soldier surrenders. Talk to him', { npc:NPC('Kopral Jaya',[
      ['Kopral Jaya','Jangan tembak! Saya baru dua puluh tahun. Katanya kalian teroris.','Don\'t shoot! I\'m only twenty. They told us you were terrorists.'],
      ['Raka','Lihat aku. Apa aku kelihatan seperti itu?','Look at me. Do I look like one?'],
      ['Kopral Jaya','...Tidak, Pak. Ambil amunisi saya. Kartu aksesnya ada di gudang.','...No, sir. Take my ammo. The keycard is in the depot.']], 'ammo') }),
    S_('collect',1,'Ambil kartu akses','Get the access card', { item:'card', chase:'jagal' }),
    S_('door',1,'Buka pintu menuju Lab Nol','Open the door to Lab Zero', { to:'ruang' })],
  outro:[['Narator','Pintu lift terbuka. Ke bawah. Ke tempat semuanya dimulai.','The lift opens. Downward. To where it all began.']] },

{ title:['Asal Mula','Origin'], map:'lab', env:'lab', weather:'malam', guns:['g9','ar7'], doc:1, ride:'heli',
  intro:[
    ['Dr. Laras','Raka, sebelum Anda jalan lebih jauh... Anda harus tahu asalnya.','Raka, before you go further... you need to know where it came from.'],
    ['Dr. Laras','Lima tahun lalu. Ruangan ini.','Five years ago. This room.',{memory:['Dr. Laras','Jenderal Surya','Dimas'], music:'sad'}],
    ['Jenderal Surya','Anakku lumpuh sejak perang perbatasan. Kamu bilang serum itu menumbuhkan saraf.','My son has been paralyzed since the border war. You said the serum regrows nerves.'],
    ['Dr. Laras','Belum siap, Jenderal. Di tikus, jantungnya berhenti... lalu bergerak lagi.','It isn\'t ready, General. In mice the heart stops... then moves again.'],
    ['Dimas','Tidak apa-apa, Yah. Aku cuma ingin berdiri sekali lagi.','It\'s okay, Dad. I just want to stand one more time.'],
    ['Narator','Dimas berdiri pada hari ketiga. Pada hari keempat, dia tidak lagi mengenal ayahnya.','On the third day Dimas stood. On the fourth, he no longer knew his father.',{stinger:1}],
    ['Jenderal Surya','Negara melihat prajurit yang tidak bisa mati. Aku melihat anakku. Lanjutkan.','The state saw soldiers who cannot die. I saw my son. Continue.'],
    ['Dr. Laras','Saya lanjutkan. Itu dosa saya. Tiga minggu lalu tangki utamanya bocor ke sungai.','I continued. That is my sin. Three weeks ago the main tank leaked into the river.',{now:1}]],
  stages:[
    S_('collect',3,'Kumpulkan data penelitian','Collect the research data', { item:'tape', chase:'mekar' }),
    S_('talk',1,'Temui Dokter Laras di pos steril','Meet Doctor Laras at the clean post', { npc:NPC('Dr. Laras',[
      ['Dr. Laras','Saya menyusul lewat lift servis. Penawarnya jadi. Tapi Surya ada di ruang tangki.','I came down the service lift. The cure is ready. But Surya is in the tank room.'],
      ['Dr. Laras','Dia menyuntik dirinya sendiri. Dia bilang ingin menemani Dimas.','He injected himself. He said he wants to keep Dimas company.']], 'ammo') }),
    S_('boss',1,'Hadapi Jenderal Surya','Face General Surya', { boss:'boss', say:[['Jenderal Surya','Kamu punya anak, Raka. Apa yang TIDAK akan kamu lakukan untuknya?','You have a child, Raka. What would you NOT do for her?'],['Raka','Mengorbankan anak orang lain.','Sacrifice other people\'s children.']] })],
  outro:[
    ['Jenderal Surya','Dimas... Ayah datang...','Dimas... Dad\'s coming...'],
    ['Dr. Laras','Menara pelabuhan bisa menyiarkan datanya ke seluruh dunia. Ayo.','The harbor tower can broadcast the data worldwide. Let\'s go.']] },

{ title:['Siaran Terakhir','The Last Broadcast'], map:'pelabuhan', env:'fajar', weather:'hujan', guns:['g9','ar7'], doc:1, folk:4,
  intro:[
    ['Pilot Garuda-2','Pembom pemerintah berangkat saat matahari terbit. Saya punya bahan bakar untuk sekali jemput.','Government bombers leave at sunrise. I have fuel for one pickup.'],
    ['Lintang','Raka! Kami menyusul lewat laut. Warga desa ikut semua.','Raka! We came by sea. The whole village is here.',{enter:'Lintang'}],
    ['Nisa','Ayah, hari ini ulang tahunku.','Daddy, today is my birthday.'],
    ['Raka','...Ayah tahu, Sayang. Selamat ulang tahun.','...I know, sweetheart. Happy birthday.']],
  stages:[
    S_('gen',3,'Sambungkan tiga pemancar','Connect three transmitters'),
    S_('survive',75,'Bertahan selagi data diunggah','Survive while the data uploads', { say:[['Dr. Laras','Empat puluh persen! Jangan sampai mereka menyentuh kabel!','Forty percent! Don\'t let them touch the cables!'],['Lintang','Perahu warga siap!','The boats are ready!']], chase:'jagal' }),
    S_('escape',1,'Ke titik jemput!','To the pickup!', { heli:1, chase:'jangkung' })],
  outro:[['Pilot Garuda-2','Saya sudah mendarat. Unggahannya sembilan puluh persen. Naik atau tunggu?','I\'m down. Upload at ninety percent. Board or wait?']] },
];

const DOCS_NEEDED = 5;
const FINALE = {
  q:['Unggahan 90%. Menunggu sampai selesai, atau naik sekarang demi Nisa?','Upload at 90%. Wait for it to finish, or board now for Nisa?'],
  a:['SELESAIKAN SIARANNYA','FINISH THE BROADCAST'], b:['PULANG SEKARANG','GO HOME NOW'],
};
const ENDINGS = {
  good:{ title:['GOOD ENDING — Ayah Pulang','GOOD ENDING — Dad Comes Home'], env:'fajar', map:'desa', squad:['Lintang','Nisa','Dr. Laras'], lines:[
    ['Narator','Seratus persen. Seluruh dunia melihat wajah Proyek Lonceng Pagi.','One hundred percent. The whole world saw the face of Project Morning Bell.'],
    ['Narator','Pembom ditarik kembali. Menteri Pertahanan ditangkap. Penawar dibagikan.','The bombers were recalled. The Defense Minister was arrested. The cure was handed out.'],
    ['Narator','Sebulan kemudian, di Desa Sagara, sebuah warung dibuka. Namanya: BIMA.','A month later a food stall opened in Sagara. Its name: BIMA\'S.'],
    ['Nisa','Ayah! Gambarku masih Ayah simpan?','Daddy! Did you keep my drawing?',{music:'farewell'}],
    ['Raka','Selalu. Cuma agak basah. Dan ada lima teman yang Ayah tambahkan.','Always. A bit wet. And I added five friends to it.',{kneel:'Raka'}],
    ['Nisa','Mereka naik helikopter juga?','Are they in the helicopter too?'],
    ['Raka','Iya. Mereka yang mengantar Ayah pulang.','Yes. They\'re the ones who got me home.']] },
  bad:{ title:['BAD ENDING — Sinyal Hilang','BAD ENDING — Signal Lost'], env:'merah', map:'kota', squad:['Dr. Laras'], lines:[
    ['Narator','Helikopter lepas landas. Unggahan terhenti di sembilan puluh persen.','The helicopter lifted off. The upload froze at ninety percent.',{boom:1}],
    ['Narator','Televisi negara melaporkan: "Teroris bersandi Asura menghancurkan Kalamaya."','State television reported: "Terrorists codenamed Asura destroyed Kalamaya."',{boom:1}],
    ['Nisa','Ayah? Kata TV, Ayah orang jahat. Itu bohong kan? ...Ayah?','Daddy? TV says you\'re a bad man. That\'s a lie, right? ...Daddy?'],
    ['Narator','Raka tidak bisa menjawab. Gigitan di lengannya sudah berwarna hitam.','Raka couldn\'t answer. The bite on his arm had turned black.',{horde:10,stinger:1}]] },
};
const SURVIVAL = { title:['MODE BERTAHAN','SURVIVAL MODE'], env:'merah', guns:[], survival:true,
  intro:[['Pilot Garuda-2','Evakuasi tiba dalam sepuluh menit. Anda sendirian di bawah sana.','Evacuation arrives in ten minutes. You are alone down there.'],['Raka','Sudah biasa.','I\'m used to it.']],
  stages:[S_('survive',600,'Bertahan sampai evakuasi tiba','Survive until evacuation', { heli:1, say:[['Pilot Garuda-2','Lima menit! Gelombang membesar!','Five minutes! The waves are growing!'],['Pilot Garuda-2','Dua menit lagi!','Two minutes!']] })],
  outro:[['Pilot Garuda-2','Naik! Anda berhasil!','Get in! You made it!']] };
const SECRET = { title:['KEJUTAN: Kamu Zombienya','SECRET: You Are the Zombie'], map:'pangkalan', env:'merah', weather:'badai', guns:[], zombie:true,
  intro:[['Narator','Di akhir yang lain, Raka tidak pernah mati. Dia hanya lapar.','In another ending Raka never died. He only got hungry.',{stinger:1}],['Raka','Aku masih ingat namaku. Aku ingat siapa yang melakukan ini.','I still remember my name. I remember who did this.']],
  stages:[S_('hunt',20,'Cakar tentara Varuna','Claw down the Varuna soldiers')],
  outro:[['Raka','Ayah... pulang agak telat, Nisa.','Dad\'s... going to be a little late, Nisa.']] };
