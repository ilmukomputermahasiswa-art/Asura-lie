'use strict';
/* LOST SIGNAL — 8 bab. Baris: [siapa, Indonesia, Inggris, aksi?]
   aksi adegan: die/kneel/enter:'Nama', horde:n, boom:1, stinger:1, music
   misi: collect | gen | talk | loot | door | goto | escape | hide | kill | hunt | survive | hold | boss */
const S_ = (type, n, id, en, more) => ({ type, n, text:[id, en], ...more });
const NPC = (name, lines, give) => ({ name, lines, give });

const CHAPTERS = [
{ title:['Jatuh','The Fall'], map:'jatuh', env:'gelap', weather:'badai', guns:[], doc:1, ride:'heli', wreck:1,
  pre:{ map:'kabin', env:'gelap', squad:['Captain Cole','Diana','Ben'], lines:[
    ['Narrator','Republik Varuna. Tengah malam. Sebuah helikopter tanpa nomor menembus badai.','Republic of Varuna. Midnight. An unmarked helicopter cuts through the storm.'],
    ['Captain Cole','Dengar. Sasaran kita sel teroris di Kalamaya. Distrik sudah dikosongkan.','Listen. Our target is a terror cell in Kalamaya. The district is evacuated.'],
    ['Ben','Habis ini aku mau buka warung nasi goreng. Serius.','After this I\'m opening a fried rice stall. I mean it.'],
    ['Diana','Adikku, Lily, tinggal di sana. Sudah tiga minggu teleponnya mati.','My sister Lily lives there. Her phone has been dead for three weeks.'],
    ['Ben','Ryan, itu gambar siapa?','Ryan, whose drawing is that?'],
    ['Ryan','Nina. Anakku. Katanya ini aku... naik helikopter.','Nina. My daughter. She says that\'s me... in a helicopter.'],
    ['Diana','Kap, kenapa pilotnya memakai parasut?','Cap, why is the pilot wearing a parachute?',{stinger:1}],
    ['Captain Cole','PEGANGAN!','HOLD ON!',{boom:1}]] },
  cine:'crash',
  // adegan sesudah jatuh berlangsung di samping bangkai helikopter
  pose:{ center:{ x:-.5, z:-5.5 }, ryan:[-.5,-3.5,Math.PI], down:['Ben','Diana'], kneel:['Captain Cole','Ryan'] },
  intro:[
    ['Ryan','...Kapten? Ben? Siapa saja... jawab.','...Captain? Ben? Anyone... answer me.',{die:'Ben'}],
    ['Captain Cole','Ryan... pilot itu... melompat. Kita dijatuhkan.','Ryan... the pilot... jumped. They dropped us.',{kneel:'Captain Cole'}],
    ['Diana','Kalau kamu ketemu Lily... kasih ini. Kalung tentaraku.','If you find Lily... give her this. My dog tag.',{die:'Diana',music:'farewell'}],
    ['Captain Cole','Telepon satelitku... ambil. Jangan percaya Komando. Pulanglah ke anakmu.','My satellite phone... take it. Don\'t trust Command. Go home to your girl.',{die:'Captain Cole'}],
    ['Narrator','Tiga orang tidak akan pulang. Ryan sendirian. Dan sesuatu di hutan mendengar ledakan itu.','Three will never go home. Ryan is alone. And something in the forest heard the blast.',{stinger:1}]],
  stages:[
    S_('collect',1,'Ambil telepon satelit Kapten Cole','Take Captain Cole\'s satellite phone', { item:'phone', near:1, at:[-2.2,-5] }),
    S_('loot',1,'Cari senjata di mayat prajurit','Find a weapon on a dead soldier', { gun:'g9', at:[6,-3], say:[['Dr. Laura','...halo? Ini frekuensi Cole? Saya dokter Laura. Dengar baik-baik: jangan berteriak.','...hello? Is this Cole\'s line? I\'m Doctor Laura. Listen carefully: do not shout.'],['Ryan','Kapten sudah gugur. Saya Ryan.','The captain is gone. This is Ryan.']] }),
    S_('door',1,'Masuk ke pos jagawana','Get inside the ranger post', { to:'ruang', chase:'jangkung', say:[['Dr. Laura','Sinyal Anda hilang? Itu artinya salah satu "mereka" dekat. Peluru tidak akan cukup. LARI.','Losing signal? That means one of "them" is close. Bullets won\'t do it. RUN.']] }),
    S_('talk',1,'Bicara dengan orang di dalam pos','Talk to the man inside', { npc:NPC('Tom',[
      ['Tom','Turunkan senjatamu, Nak. Aku cuma penjaga hutan. Yang di luar itu... dulu juga penjaga hutan.','Lower your gun, son. I\'m just a ranger. The thing outside... used to be one too.'],
      ['Ryan','Apa yang terjadi di negara ini?','What happened to this country?'],
      ['Tom','Tiga minggu lalu truk tentara masuk hutan. Besoknya, burung berhenti berbunyi.','Three weeks ago army trucks came into the forest. The next day, the birds stopped singing.'],
      ['Tom','Pergilah ke Desa Sagara. Nyalakan suar di lapangan, biar heli Pasukan Perdamaian melihatmu.','Go to Sagara village. Light the flare in the field so the peacekeepers\' helicopter can see you.'],
      ['Ryan','Bapak ikut?','Are you coming?'],
      ['Tom','Istriku dikubur di belakang pos ini. Aku sudah berjanji tidak meninggalkannya.','My wife is buried behind this post. I promised not to leave her.']], 'ammo') }),
    S_('door',1,'Keluar dari pos','Leave the post', { to:'jatuh' }),
    S_('goto',1,'Nyalakan suar di titik jemput','Light the flare at the pickup point', { heli:1 })],
  outro:[
    ['Eagle-2 Pilot','Di sini Eagle-2, Pasukan Perdamaian. Saya lihat suar Anda. Turun dalam sepuluh detik.','Eagle-2, Peacekeeping Force. I see your flare. Ten seconds.'],
    ['Ryan','Bawa aku ke Sagara. Ada janji yang harus kutepati.','Take me to Sagara. I have a promise to keep.']] },

{ title:['Desa yang Diam','The Silent Village'], map:'desa', env:'malam', weather:'hujan', guns:['g9'], doc:1, ride:'truck', folk:2,
  intro:[
    ['Eagle-2 Pilot','Saya tidak bisa menunggu di sini. Cari Lily, saya pantau lewat telepon satelit.','I can\'t wait here. Find Lily, I\'ll be on the sat phone.'],
    ['Nina','Ayah? Ini Nina. Ayah di mana? Kok suaranya hujan?','Daddy? It\'s Nina. Where are you? Why does it sound like rain?'],
    ['Ryan','Ayah lagi kerja, Sayang. Sudah makan?','Daddy\'s working, sweetheart. Have you eaten?'],
    ['Nina','Sudah. Ayah janji pulang sebelum ulang tahunku ya.','Yes. Promise you\'ll be home before my birthday.'],
    ['Ryan','...Janji.','...Promise.']],
  stages:[
    S_('talk',1,'Tanya warga yang bertahan','Ask a survivor for help', { npc:NPC('Lily',[
      ['Lily','Seragam itu... Kakakku bersamamu? Diana?','That uniform... is my sister with you? Diana?'],
      ['Ryan','Dia memintaku memberikan ini.','She asked me to give you this.',{music:'farewell'}],
      ['Lily','...Tidak. Dia bilang akan menjemputku. Dia selalu menepati kata-katanya.','...No. She said she\'d come for me. She always kept her word.',{kneel:'Lily'}],
      ['Ryan','Dia menepatinya. Lewat aku.','She did. Through me.'],
      ['Lily','Genset desa mati. Kalau lampu menyala, warga yang sembunyi bisa berkumpul. Carikan bensin.','The village generator is dead. With lights on, the hidden villagers can gather. Find fuel.']], 'bandage') }),
    S_('collect',3,'Kumpulkan jeriken bensin','Collect fuel cans', { item:'fuel' }),
    S_('gen',1,'Hidupkan genset desa','Start the village generator', { say:[['Lily','Hati-hati. Suaranya akan memanggil mereka.','Careful. The noise will call them.']] }),
    S_('survive',60,'Lindungi warga sampai berkumpul','Protect the villagers while they gather', { say:[['Lily','Tahan mereka! Anak-anak masih di jalan!','Hold them back! The children are still coming!'],['Ryan','Aku tidak ke mana-mana!','I\'m not going anywhere!']] }),
    S_('talk',1,'Kembali ke Lily','Return to Lily', { npc:NPC('Lily',[
      ['Lily','Sebelas orang selamat. Kakak pasti bangga.','Eleven survivors. My sister would be proud.'],
      ['Lily','Dokter Laura ada di kota. Truk tua di ujung jalan masih bisa jalan. Pakai itu.','Doctor Laura is in the city. The old truck down the road still runs. Take it.'],
      ['Lily','Dan ini. Senapan almarhum ayahku.','And this. My late father\'s shotgun.']], 'pompa') })],
  outro:[['Lily','Ryan. Jangan mati. Sudah cukup.','Ryan. Don\'t die. Enough have.']] },

{ title:['Kota Tanpa Sinyal','No Signal City'], map:'kota', env:'malam', weather:'hujan', guns:['g9','pompa'], doc:1, ride:'walk', folk:2,
  intro:[
    ['Dr. Laura','Ryan, saya di apotek dekat alun-alun. Ambulans yang terbakar itu patokannya.','Ryan, I\'m at the pharmacy near the square. Look for the burning ambulance.'],
    ['General Stone','Sersan Ryan. Kamu masih hidup. Mengesankan.','Sergeant Ryan. Still alive. Impressive.'],
    ['Ryan','Anda yang menjatuhkan kami.','You brought us down.'],
    ['General Stone','Negara yang menjatuhkan kalian. Aku hanya menandatangani.','The nation brought you down. I only signed.',{stinger:1}]],
  stages:[
    S_('door',1,'Masuk ke apotek','Enter the pharmacy', { to:'ruang' }),
    S_('talk',1,'Temui Dokter Laura','Meet Doctor Laura', { npc:NPC('Dr. Laura',[
      ['Dr. Laura','Anda lebih muda dari suara Anda. Duduk. Lukanya saya lihat.','You\'re younger than you sound. Sit. Let me see that wound.'],
      ['Ryan','Dokter tahu soal wabah ini sejak awal, kan?','You\'ve known about this plague from the start, haven\'t you?'],
      ['Dr. Laura','Saya... ikut membuatnya.','I... helped make it.',{stinger:1}],
      ['Dr. Laura','Penawarnya bisa dibuat. Bahannya ada di Rumah Sakit Harapan. Tapi butuh daya listrik dulu.','A cure can be made. The ingredients are at Hope Hospital. But we need power first.']], 'pill') }),
    S_('door',1,'Keluar ke jalan','Go back outside', { to:'kota' }),
    S_('collect',3,'Cari sekring gardu listrik','Find the substation fuses', { item:'fuse', say:[['Dr. Laura','Sekringnya tersebar. Dengarkan sekeliling sebelum mengambil.','The fuses are scattered. Listen before you grab them.']] }),
    S_('gen',2,'Pasang sekring di dua gardu','Install the fuses at two substations'),
    S_('escape',1,'Sesuatu datang! Lari ke titik jemput','Something is coming! Run to the pickup', { chase:'jagal', heli:1, say:[['Dr. Laura','Itu Si Penjagal. Jangan dilawan. Sembunyi di loker kalau terpaksa!','That\'s the Butcher. Don\'t fight it. Hide in a locker if you must!']] })],
  outro:[['Eagle-2 Pilot','Naik! Atap rumah sakit satu-satunya tempat saya bisa turun.','Get in! The hospital roof is the only place I can land.']] },

{ title:['Bangsal Jerit','The Screaming Ward'], map:'rs', env:'gelap', weather:'badai', guns:['g9'], doc:1, ride:'walk',
  intro:[
    ['Ryan','Senapanku jatuh di atap. Tinggal pistol.','My shotgun went off the roof. Only the pistol left.'],
    ['Dr. Laura','Jangan khawatirkan itu. Ada pasien yang... tidak pernah keluar dari sini.','Don\'t worry about that. There\'s a patient who... never left this place.'],
    ['Dr. Laura','Kami memanggilnya Si Pengantin. Dia diam selama Anda menatapnya.','We called her the Bride. She stays still while you watch her.',{stinger:1}]],
  stages:[
    S_('collect',3,'Ambil sampel penawar','Collect cure samples', { item:'medicine', chase:'pengantin' }),
    S_('door',1,'Masuk ke ruang arsip','Enter the records room', { to:'ruang' }),
    S_('collect',1,'Putar rekaman di meja arsip','Play the tape on the desk', { item:'tape', near:1 }),
    S_('talk',1,'Periksa suster yang terluka','Check on the wounded nurse', { npc:NPC('Nurse Wendy',[
      ['Nurse Wendy','Jangan dekat-dekat. Saya sudah digigit sejak sore.','Stay back. I was bitten this afternoon.'],
      ['Ryan','Kami punya sampel penawar.','We have cure samples.'],
      ['Nurse Wendy','Simpan untuk yang masih sempat. Tolong... bilang pada ibu saya, saya tidak lari dari pasien.','Save it for someone with time. Please... tell my mother I didn\'t abandon my patients.',{die:'Nurse Wendy',music:'farewell'}]], 'bandage') }),
    S_('door',1,'Keluar dari ruang arsip','Leave the records room', { to:'rs' }),
    S_('escape',1,'Capai tangga darurat','Reach the emergency stairs', { chase:'pengantin' })],
  outro:[['Dr. Laura','Atap sudah penuh. Lewat gorong-gorong. Itu satu-satunya jalan ke pangkalan.','The roof is overrun. Go through the sewers. It\'s the only way to the base.']] },

{ title:['Di Bawah Tanah','Underground'], map:'sewer', env:'gelap', weather:'malam', guns:[], doc:1, ride:'heli', lost:1,
  intro:[
    ['Ryan','Airnya naik. Senjataku hanyut.','The water surged. My weapons are gone.'],
    ['Ryan','Dokter? Dokter Laura? ...Sinyal hilang.','Doctor? Doctor Laura? ...Signal lost.'],
    ['Narrator','Tanpa peta. Tanpa senjata. Hanya napasnya sendiri. Dan napas lain.','No map. No weapon. Only his own breathing. And someone else\'s.',{stinger:1}]],
  stages:[
    S_('gen',2,'Nyalakan dua pompa air','Start the two water pumps', { chase:'merayap' }),
    S_('collect',2,'Cari dua katup pintu air','Find two floodgate valves', { item:'valve', chase:'mekar' }),
    S_('hide',45,'Mereka berdua datang. Sembunyi dan bertahan!','Both are coming. Hide and survive!', { chase:'merayap', chase2:'mekar' }),
    S_('escape',1,'Lari ke tangga keluar','Run to the exit ladder', { chase:'jangkung' })],
  outro:[
    ['Eagle-2 Pilot','Ryan! Akhirnya! Sinyalmu muncul lagi.','Ryan! Finally! Your signal is back.'],
    ['Nina','Ayah, aku mimpi Ayah di tempat gelap. Ayah takut?','Daddy, I dreamed you were somewhere dark. Were you scared?'],
    ['Ryan','Takut, Nak. Terus Ayah ingat kamu.','I was, honey. Then I thought of you.']] },

{ title:['Pangkalan Pengkhianat','Traitor Base'], map:'pangkalan', env:'malam', weather:'badai', guns:['g9'], doc:1, ride:'walk',
  intro:[
    ['Dr. Laura','Lab Nol ada di bawah pangkalan ini. Prajuritnya diperintah menembak siapa pun.','Lab Zero is under this base. The soldiers have orders to shoot anyone.'],
    ['Ryan','Mereka cuma menjalankan perintah. Seperti aku kemarin.','They\'re just following orders. Like me, yesterday.']],
  stages:[
    S_('loot',1,'Ambil senapan serbu dari prajurit gugur','Take a rifle from a fallen soldier', { gun:'ar7' }),
    S_('hunt',8,'Terobos penjagaan','Break through the guards'),
    S_('talk',1,'Ada prajurit menyerah. Bicara dengannya','A soldier surrenders. Talk to him', { npc:NPC('Corporal Jay',[
      ['Corporal Jay','Jangan tembak! Saya baru dua puluh tahun. Katanya kalian teroris.','Don\'t shoot! I\'m only twenty. They told us you were terrorists.'],
      ['Ryan','Lihat aku. Apa aku kelihatan seperti itu?','Look at me. Do I look like one?'],
      ['Corporal Jay','...Tidak, Pak. Ambil amunisi saya. Kartu aksesnya ada di gudang.','...No, sir. Take my ammo. The keycard is in the depot.']], 'ammo') }),
    S_('collect',1,'Ambil kartu akses','Get the access card', { item:'card', chase:'jagal' }),
    S_('door',1,'Buka pintu menuju Lab Nol','Open the door to Lab Zero', { to:'ruang' })],
  outro:[['Narrator','Pintu lift terbuka. Ke bawah. Ke tempat semuanya dimulai.','The lift opens. Downward. To where it all began.']] },

{ title:['Asal Mula','Origin'], map:'lab', env:'lab', weather:'malam', guns:['g9','ar7'], doc:1, ride:'heli',
  intro:[
    ['Dr. Laura','Ryan, sebelum Anda jalan lebih jauh... Anda harus tahu asalnya.','Ryan, before you go further... you need to know where it came from.'],
    ['Dr. Laura','Lima tahun lalu. Ruangan ini.','Five years ago. This room.',{memory:['Dr. Laura','General Stone','Danny'], music:'sad'}],
    ['General Stone','Anakku lumpuh sejak perang perbatasan. Kamu bilang serum itu menumbuhkan saraf.','My son has been paralyzed since the border war. You said the serum regrows nerves.'],
    ['Dr. Laura','Belum siap, Jenderal. Di tikus, jantungnya berhenti... lalu bergerak lagi.','It isn\'t ready, General. In mice the heart stops... then moves again.'],
    ['Danny','Tidak apa-apa, Yah. Aku cuma ingin berdiri sekali lagi.','It\'s okay, Dad. I just want to stand one more time.'],
    ['Narrator','Danny berdiri pada hari ketiga. Pada hari keempat, dia tidak lagi mengenal ayahnya.','On the third day Danny stood. On the fourth, he no longer knew his father.',{stinger:1}],
    ['General Stone','Negara melihat prajurit yang tidak bisa mati. Aku melihat anakku. Lanjutkan.','The state saw soldiers who cannot die. I saw my son. Continue.'],
    ['Dr. Laura','Saya lanjutkan. Itu dosa saya. Tiga minggu lalu tangki utamanya bocor ke sungai.','I continued. That is my sin. Three weeks ago the main tank leaked into the river.',{now:1}]],
  stages:[
    S_('collect',3,'Kumpulkan data penelitian','Collect the research data', { item:'tape', chase:'mekar' }),
    S_('talk',1,'Temui Dokter Laura di pos steril','Meet Doctor Laura at the clean post', { npc:NPC('Dr. Laura',[
      ['Dr. Laura','Saya menyusul lewat lift servis. Penawarnya jadi. Tapi Stone ada di ruang tangki.','I came down the service lift. The cure is ready. But Stone is in the tank room.'],
      ['Dr. Laura','Dia menyuntik dirinya sendiri. Dia bilang ingin menemani Danny.','He injected himself. He said he wants to keep Danny company.']], 'ammo') }),
    S_('boss',1,'Hadapi Jenderal Stone','Face General Stone', { boss:'boss', say:[['General Stone','Kamu punya anak, Ryan. Apa yang TIDAK akan kamu lakukan untuknya?','You have a child, Ryan. What would you NOT do for her?'],['Ryan','Mengorbankan anak orang lain.','Sacrifice other people\'s children.']] })],
  outro:[
    ['General Stone','Danny... Ayah datang...','Danny... Dad\'s coming...'],
    ['Dr. Laura','Menara pelabuhan bisa menyiarkan datanya ke seluruh dunia. Ayo.','The harbor tower can broadcast the data worldwide. Let\'s go.']] },

{ title:['Siaran Terakhir','The Last Broadcast'], map:'pelabuhan', env:'fajar', weather:'hujan', guns:['g9','ar7'], doc:1, folk:2,
  intro:[
    ['Eagle-2 Pilot','Pembom pemerintah berangkat saat matahari terbit. Saya punya bahan bakar untuk sekali jemput.','Government bombers leave at sunrise. I have fuel for one pickup.'],
    ['Lily','Ryan! Kami menyusul lewat laut. Warga desa ikut semua.','Ryan! We came by sea. The whole village is here.',{enter:'Lily'}],
    ['Nina','Ayah, hari ini ulang tahunku.','Daddy, today is my birthday.'],
    ['Ryan','...Ayah tahu, Sayang. Selamat ulang tahun.','...I know, sweetheart. Happy birthday.']],
  stages:[
    S_('gen',3,'Sambungkan tiga pemancar','Connect three transmitters'),
    S_('survive',75,'Bertahan selagi data diunggah','Survive while the data uploads', { say:[['Dr. Laura','Empat puluh persen! Jangan sampai mereka menyentuh kabel!','Forty percent! Don\'t let them touch the cables!'],['Lily','Perahu warga siap!','The boats are ready!']], chase:'jagal' }),
    S_('escape',1,'Ke titik jemput!','To the pickup!', { heli:1, chase:'jangkung' })],
  outro:[['Eagle-2 Pilot','Saya sudah mendarat. Unggahannya sembilan puluh persen. Naik atau tunggu?','I\'m down. Upload at ninety percent. Board or wait?']] },
];

const DOCS_NEEDED = 5;
// [nama, x, z, arah]: tiga rekan yang gugur di samping bangkai helikopter
const FALLEN = [['Captain Cole',-2.9,-6.5,.5], ['Diana',1.7,-5.6,-.7], ['Ben',-3.6,-8.6,1.4]];
const FINALE = {
  q:['Unggahan 90%. Menunggu sampai selesai, atau naik sekarang demi Nina?','Upload at 90%. Wait for it to finish, or board now for Nina?'],
  a:['SELESAIKAN SIARANNYA','FINISH THE BROADCAST'], b:['PULANG SEKARANG','GO HOME NOW'],
};
const ENDINGS = {
  good:{ title:['GOOD ENDING — Ayah Pulang','GOOD ENDING — Dad Comes Home'], env:'fajar', map:'desa', squad:['Lily','Nina','Dr. Laura'], lines:[
    ['Narrator','Seratus persen. Seluruh dunia melihat wajah Proyek Lonceng Pagi.','One hundred percent. The whole world saw the face of Project Morning Bell.'],
    ['Narrator','Pembom ditarik kembali. Menteri Pertahanan ditangkap. Penawar dibagikan.','The bombers were recalled. The Defense Minister was arrested. The cure was handed out.'],
    ['Narrator','Sebulan kemudian, di Desa Sagara, sebuah warung dibuka. Namanya: BEN.','A month later a food stall opened in Sagara. Its name: BEN\'S.'],
    ['Nina','Ayah! Gambarku masih Ayah simpan?','Daddy! Did you keep my drawing?',{music:'farewell'}],
    ['Ryan','Selalu. Cuma agak basah. Dan ada tiga teman yang Ayah tambahkan.','Always. A bit wet. And I added three friends to it.',{kneel:'Ryan'}],
    ['Nina','Mereka naik helikopter juga?','Are they in the helicopter too?'],
    ['Ryan','Iya. Mereka yang mengantar Ayah pulang.','Yes. They\'re the ones who got me home.']] },
  bad:{ title:['BAD ENDING — Sinyal Hilang','BAD ENDING — Signal Lost'], env:'merah', map:'kota', squad:['Dr. Laura'], lines:[
    ['Narrator','Helikopter lepas landas. Unggahan terhenti di sembilan puluh persen.','The helicopter lifted off. The upload froze at ninety percent.',{boom:1}],
    ['Narrator','Televisi negara melaporkan: "Teroris bersandi Asura menghancurkan Kalamaya."','State television reported: "Terrorists codenamed Asura destroyed Kalamaya."',{boom:1}],
    ['Nina','Ayah? Kata TV, Ayah orang jahat. Itu bohong kan? ...Ayah?','Daddy? TV says you\'re a bad man. That\'s a lie, right? ...Daddy?'],
    ['Narrator','Ryan tidak bisa menjawab. Gigitan di lengannya sudah berwarna hitam.','Ryan couldn\'t answer. The bite on his arm had turned black.',{horde:10,stinger:1}]] },
};
const SURVIVAL = { title:['MODE BERTAHAN','SURVIVAL MODE'], env:'merah', guns:[], survival:true,
  intro:[['Eagle-2 Pilot','Evakuasi tiba dalam sepuluh menit. Anda sendirian di bawah sana.','Evacuation arrives in ten minutes. You are alone down there.'],['Ryan','Sudah biasa.','I\'m used to it.']],
  stages:[S_('survive',600,'Bertahan sampai evakuasi tiba','Survive until evacuation', { heli:1, say:[['Eagle-2 Pilot','Lima menit! Gelombang membesar!','Five minutes! The waves are growing!'],['Eagle-2 Pilot','Dua menit lagi!','Two minutes!']] })],
  outro:[['Eagle-2 Pilot','Naik! Anda berhasil!','Get in! You made it!']] };
const SECRET = { title:['KEJUTAN: Kamu Zombienya','SECRET: You Are the Zombie'], map:'pangkalan', env:'merah', weather:'badai', guns:[], zombie:true,
  intro:[['Narrator','Di akhir yang lain, Ryan tidak pernah mati. Dia hanya lapar.','In another ending Ryan never died. He only got hungry.',{stinger:1}],['Ryan','Aku masih ingat namaku. Aku ingat siapa yang melakukan ini.','I still remember my name. I remember who did this.']],
  stages:[S_('hunt',20,'Cakar tentara Varuna','Claw down the Varuna soldiers')],
  outro:[['Ryan','Ayah... pulang agak telat, Nina.','Dad\'s... going to be a little late, Nina.']] };
