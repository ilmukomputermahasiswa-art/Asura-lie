'use strict';
/* Mode Zombie: cerita Budi (Gary), karyawan teladan yang tetap masuk kerja setelah mati.
   Format teks sama seperti story6.js: "Indonesia|English|Deutsch|中文|Italiano|Русский" */
for (const [name, id, cast, look] of [
  ['Gary',      'Budi',      ['#9fe08a','#8fbf7a','#2a2a1a',null,'#4a5a70','young'],  { col:[.34,.45,.6], face:'zface1' }],
  ['Union Sue', 'Mbak Sumi', ['#c8f07a','#9ab880','#3a1a2a',null,'#7a3a6a','long'],   { col:[.6,.3,.55], face:'zface2', npc:'coat' }],
]) { NAMES_ID[name] = id; Dialog.add(name, cast, look); }

[
  // mode bertahan: minuman, cetak biru, mesin upgrade
  'Jamu Badan Baja|Iron Body Tonic|Eisenkörper-Tonikum|钢铁之躯药酒|Tonico Corpo d\'Acciaio|Тоник «Железное тело»',
  'Teh Turbo|Turbo Tea|Turbo-Tee|涡轮茶|Tè Turbo|Турбо-чай',
  'Soda Tinju Besi|Iron Fist Soda|Eisenfaust-Limo|铁拳汽水|Bibita Pugno di Ferro|Газировка «Железный кулак»',
  'Kopi Tangan Kilat|Lightning Coffee|Blitzkaffee|闪电咖啡|Caffè Fulmine|Кофе «Молния»',
  'Sirup Nyawa Cadangan|Spare Life Syrup|Ersatzleben-Sirup|备用生命糖浆|Sciroppo Vita di Scorta|Сироп «Запасная жизнь»',
  'Darah maksimal +100!|Max health +100!|Max. Gesundheit +100!|生命上限+100！|Salute massima +100!|Макс. здоровье +100!',
  'Larimu makin kencang!|You run faster!|Du rennst schneller!|你跑得更快了！|Corri più veloce!|Ты бегаешь быстрее!',
  'Pukulan dan tebasanmu makin sakit!|Your punches and slashes hit harder!|Schläge und Hiebe sitzen härter!|拳头和刀砍更狠了！|Pugni e fendenti fanno più male!|Удары и порезы стали сильнее!',
  'Isi ulang dan tembakan lebih cepat!|Faster reloads and fire rate!|Schneller nachladen und feuern!|换弹和射速更快！|Ricarica e cadenza più rapide!|Быстрее перезарядка и стрельба!',
  'Kamu punya satu nyawa cadangan.|You have one spare life.|Du hast ein Ersatzleben.|你有了一条备用命。|Hai una vita di scorta.|У тебя есть запасная жизнь.',
  'NYAWA CADANGAN TERPAKAI!|SPARE LIFE USED!|ERSATZLEBEN VERBRAUCHT!|备用生命已使用！|VITA DI SCORTA USATA!|ЗАПАСНАЯ ЖИЗНЬ ПОТРАЧЕНА!',
  '{0} sudah kamu bawa|You already carry the {0}|{0} hast du schon|你已经带着{0}了|Hai già {0}|{0} у тебя уже есть',
  'Isi peluru {0} — {1} poin|Ammo for {0} — {1} pts|Munition für {0} — {1} Pkt|{0}弹药 — {1}分|Munizioni {0} — {1} pt|Патроны {0} — {1} очк.',
  'Beli {0} — {1} poin|Buy {0} — {1} pts|{0} kaufen — {1} Pkt|购买{0} — {1}分|Compra {0} — {1} pt|Купить {0} — {1} очк.',
  '{0}: sudah diminum|{0}: already drunk|{0}: schon getrunken|{0}：已经喝过了|{0}: già bevuto|{0}: уже выпито',
  '{0} — {1} poin|{0} — {1} pts|{0} — {1} Pkt|{0} — {1}分|{0} — {1} pt|{0} — {1} очк.',
  'Mesin Upgrade: pegang senjata dulu|Upgrade machine: hold a weapon first|Upgrade-Maschine: erst Waffe nehmen|升级机：请先拿起武器|Potenziatore: impugna prima un\'arma|Станок: сначала возьми оружие',
  '{0} sudah maksimal|{0} is maxed out|{0} ist voll aufgerüstet|{0}已升到顶级|{0} è al massimo|{0} улучшено до предела',
  'Upgrade {0} — {1} poin|Upgrade {0} — {1} pts|{0} aufrüsten — {1} Pkt|升级{0} — {1}分|Potenzia {0} — {1} pt|Улучшить {0} — {1} очк.',
  '{0} MATI!|{0} IS DEAD!|{0} IST TOT!|{0}死了！|{0} È MORTO!|{0} МЁРТВ!',
  // mode zombie
  'MODE ZOMBIE|ZOMBIE MODE|ZOMBIE-MODUS|丧尸模式|MODALITÀ ZOMBIE|РЕЖИМ ЗОМБИ',
  'Sekarang kamu yang menggigit. Makan cukup banyak, lalu bermutasi jadi mini bos.|Now you do the biting. Eat enough, then mutate into a mini boss.|Jetzt beißt du. Friss genug und mutiere zum Zwischenboss.|这次轮到你咬人了。吃饱了就变异成小头目。|Ora mordi tu. Mangia abbastanza e muta in un mini boss.|Теперь кусаешь ты. Наешься и превратись в мини-босса.',
  'SIAP BERMUTASI! Tekan MUTASI.|READY TO MUTATE! Press MUTATE.|BEREIT ZUR MUTATION! Drücke MUTIEREN.|可以变异了！按“变异”。|PRONTO A MUTARE! Premi MUTA.|ГОТОВ МУТИРОВАТЬ! Жми МУТАЦИЮ.',
  'KAMU JADI MINI BOS!|YOU ARE A MINI BOSS!|DU BIST EIN ZWISCHENBOSS!|你变成小头目了！|SEI UN MINI BOSS!|ТЫ МИНИ-БОСС!',
  'Kembali ke ukuran biasa.|Back to normal size.|Wieder normale Größe.|恢复原来大小。|Di nuovo a grandezza normale.|Снова обычный размер.',
  'MUTASI|MUTATE|MUTIEREN|变异|MUTA|МУТАЦИЯ',
  'HANTAM|SMASH|ZERSCHMETTERN|猛砸|SCHIANTA|УДАР',
  'TERKAM|LEAP|SPRUNG|扑击|BALZO|ПРЫЖОК',
  'MINI BOS|MINI BOSS|ZWISCHENBOSS|小头目|MINI BOSS|МИНИ-БОСС',
  'Kartu nama karyawan|Employee name tag|Namensschild|员工胸牌|Cartellino|Бейджик',
  'Tamat. Budi kini Presiden Komisaris. Tidak ada yang menyadari bedanya.|The end. Gary is now the Chairman. Nobody has noticed the difference.|Ende. Gary ist jetzt Vorstandschef. Niemand merkt den Unterschied.|全剧终。盖瑞当上了董事长，没人发现有什么区别。|Fine. Gary ora è il presidente. Nessuno nota la differenza.|Конец. Гэри теперь председатель. Разницы никто не заметил.',
  'Bonus|Bonus|Bonus|番外|Bonus|Бонус',
  'Ulang|Try again|Nochmal|再试一次|Riprova|Ещё раз',
  'Sandbox|Sandbox|Sandbox|沙盒|Sandbox|Песочница',
  'Warga Panik|Panicking Citizen|Panischer Bürger|惊慌的市民|Cittadino nel panico|Паникующий горожанин',
  'Komandan Pembersih|Cleanup Commander|Räumkommandant|清理队指挥官|Comandante delle pulizie|Командир зачистки',
  'Manajer HRD|The HR Manager|Personalchef|人事经理|Capo del personale|Начальник кадров',
  'Presiden Komisaris|The Chairman|Der Vorstandschef|董事长|Il presidente|Председатель',
].forEach(Q);

QUIPS.zkill = [
  L('Gary','Maaf. Ini murni urusan perut.|Sorry. It\'s strictly a stomach matter.|Tut mir leid. Reine Magensache.|抱歉，纯属肚子问题。|Scusa. È solo questione di stomaco.|Извини. Чисто вопрос желудка.'),
  L('Gary','Enak. Ada rasa lembur dan kopi saset.|Tasty. Notes of overtime and instant coffee.|Lecker. Noten von Überstunden und Instantkaffee.|好吃。带着加班和速溶咖啡的风味。|Buono. Note di straordinari e caffè solubile.|Вкусно. С нотками переработки и растворимого кофе.'),
  L('Union Sue','Bagus. Itu masuk penilaian kinerja.|Good. That goes on your performance review.|Gut. Das kommt in die Leistungsbeurteilung.|很好，这个计入绩效。|Bene. Va nella valutazione annuale.|Хорошо. Это пойдёт в аттестацию.')];
QUIPS.zlow = [L('Gary','Aku sekarat. Lagi. Ini tidak adil.|I\'m dying. Again. This is so unfair.|Ich sterbe. Schon wieder. Unfair.|我又要死了。太不公平了。|Sto morendo. Di nuovo. Non è giusto.|Я умираю. Опять. Это нечестно.')];
QUIPS.zmega = [L('Gary','Akhirnya naik jabatan!|Finally, a promotion!|Endlich eine Beförderung!|总算升职了！|Finalmente una promozione!|Наконец-то повышение!')];
QUIPS.zidle = [
  L('Union Sue','Jangan bengong. Jam istirahat cuma tiga puluh menit.|Don\'t zone out. Lunch break is thirty minutes.|Nicht träumen. Pause sind nur dreißig Minuten.|别发呆，午休只有三十分钟。|Non incantarti. La pausa dura trenta minuti.|Не зевай. Обед всего тридцать минут.'),
  L('Gary','Uuugh. Artinya: aku masih punya cicilan.|Uuugh. Translation: I still have a mortgage.|Uuugh. Heißt: Mein Kredit läuft noch.|呜呃……翻译：我房贷还没还完。|Uuugh. Traduzione: ho ancora il mutuo.|Ууух. Перевод: у меня ещё ипотека.')];
QUIPS.zdeath = [
  L('Union Sue','Kamu mati dua kali. Serikat hanya menanggung sekali.|You died twice. The union only covers once.|Zweimal gestorben. Die Gewerkschaft zahlt nur einmal.|你死了两次，工会只报一次。|Sei morto due volte. Il sindacato ne copre una.|Ты умер дважды. Профсоюз оплачивает один раз.'),
  L('Narrator','Absen besok tetap wajib.|Attendance tomorrow is still mandatory.|Morgen gilt trotzdem Anwesenheitspflicht.|明天照样要打卡。|Domani la presenza resta obbligatoria.|Завтра явка всё равно обязательна.')];

const ZSTORY = [
{ title:Q('Mati Hari Senin|Dead on Monday|Tot am Montag|周一身亡|Morto di lunedì|Умер в понедельник'), map:'kota', env:'malam', weather:'hujan', guns:[], zombie:true, prey:['soldier','suit','suit'],
  intro:[
    L('Narrator','Ini Budi. Karyawan. Meninggal hari Senin. Tetap masuk kerja.|Meet Gary. Office worker. Died on Monday. Showed up anyway.|Das ist Gary. Büroangestellter. Montag gestorben. Trotzdem erschienen.|这是盖瑞，上班族。周一死了，照样来上班。|Ecco Gary. Impiegato. Morto lunedì. Si è presentato lo stesso.|Знакомьтесь: Гэри, клерк. Умер в понедельник. Всё равно вышел на работу.'),
    L('Gary','Otaaak...|Braaains...|Hiiirn...|脑子……|Cervellooo...|Мооозг...'),
    L('Narrator','Terjemahan: "Aku masih punya surel yang belum dibaca."|Translation: "I still have unread email."|Übersetzung: „Ich habe noch ungelesene Mails.“|翻译：“我还有未读邮件。”|Traduzione: «Ho ancora email non lette».|Перевод: «У меня ещё есть непрочитанные письма».'),
    L('Narrator','Pemerintah menyatakan zombie tidak ada. Tim pembersih tidak setuju, pakai peluru.|The government says zombies do not exist. The cleanup crew disagrees, with bullets.|Laut Regierung gibt es keine Zombies. Der Räumtrupp widerspricht mit Kugeln.|政府声称丧尸不存在。清理队用子弹表示反对。|Il governo dice che gli zombie non esistono. La squadra di pulizia dissente, a colpi di proiettile.|Власти заявляют, что зомби нет. Зачистка возражает пулями.')],
  stages:[
    ST('hunt',6,'Sarapan: cakar 6 orang|Breakfast: claw down 6 people|Frühstück: erwische 6 Leute|早餐：抓倒6个人|Colazione: abbatti 6 persone|Завтрак: повали 6 человек'),
    ST('talk',1,'Temui wakil serikat zombie|Meet the zombie union rep|Triff die Zombie-Betriebsrätin|会见丧尸工会代表|Incontra la sindacalista zombie|Встреться с профоргом зомби', { npc:TALK('Union Sue',[
      L('Union Sue','Anak baru? Zombie punya serikat. Iurannya satu otak per bulan.|New hire? Zombies have a union. Dues: one brain a month.|Neu hier? Zombies haben eine Gewerkschaft. Beitrag: ein Hirn pro Monat.|新来的？丧尸也有工会。会费每月一个脑子。|Nuovo? Gli zombie hanno un sindacato. Quota: un cervello al mese.|Новенький? У зомби есть профсоюз. Взнос: один мозг в месяц.'),
      L('Gary','Uuugh?|Uuugh?|Uuugh?|呜呃？|Uuugh?|Ууу?'),
      L('Union Sue','Asuransi gigi? Gigimu tinggal empat.|Dental plan? You have four teeth left.|Zahnversicherung? Du hast noch vier Zähne.|牙科保险？你就剩四颗牙了。|Assicurazione dentistica? Ti restano quattro denti.|Стоматология? У тебя осталось четыре зуба.'),
      L('Union Sue','Dengar. Makan lima orang, badanmu bermutasi. Tekan MUTASI dan hantam mereka.|Listen. Eat five people and your body mutates. Press MUTATE and smash them.|Hör zu. Nach fünf Leuten mutiert dein Körper. Drücke MUTIEREN und hau drauf.|听着，吃掉五个人身体就会变异。按“变异”，砸扁他们。|Ascolta. Dopo cinque persone il corpo muta. Premi MUTA e schiacciali.|Слушай. Съешь пятерых — тело мутирует. Жми МУТАЦИЮ и круши.')]) }),
    ST('hunt',10,'Bermutasi dan bubarkan tim pembersih|Mutate and break up the cleanup crew|Mutiere und zerschlage den Räumtrupp|变异，打散清理队|Muta e disperdi la squadra di pulizia|Мутируй и разгони зачистку', { say:[
      L('Union Sue','Ingat: warga lari, tentara menembak. Pilih menu dengan bijak.|Remember: civilians run, soldiers shoot. Order wisely.|Merke: Zivilisten rennen, Soldaten schießen. Wähle klug.|记住：平民会跑，士兵会开枪。点菜要谨慎。|Ricorda: i civili scappano, i soldati sparano. Ordina con criterio.|Помни: гражданские бегут, солдаты стреляют. Выбирай меню с умом.')] })],
  outro:[L('Union Sue','Selamat datang. Kamu dalam masa percobaan. Selamanya.|Welcome aboard. You are on probation. Forever.|Willkommen. Du bist in der Probezeit. Für immer.|欢迎入职。你处于试用期，永远的。|Benvenuto. Sei in prova. Per sempre.|Добро пожаловать. Испытательный срок — навсегда.')] },

{ title:Q('Jam Makan Siang|Lunch Break|Mittagspause|午休时间|Pausa pranzo|Обеденный перерыв'), map:'mall', env:'malam', weather:'malam', guns:[], zombie:true, prey:['suit','suit','soldier','heavy'],
  intro:[
    L('Union Sue','Mal sedang obral. Orang hidup berkumpul demi diskon. Itu prasmanan.|The mall has a sale. The living gather for discounts. That is a buffet.|Das Einkaufszentrum hat Ausverkauf. Lebende strömen herbei. Ein Büfett.|商场大促，活人为打折聚在一起。这就是自助餐。|Saldi al centro commerciale. I vivi accorrono. È un buffet.|В ТЦ распродажа. Живые сбежались за скидками. Это шведский стол.'),
    L('Gary','Uuu... dis... kon.|Uuu... dis... count.|Uuu... Ra... batt.|呜……打……折。|Uuu... scon... to.|Ууу... скид... ка.')],
  stages:[
    ST('hunt',10,'Santap 10 pembeli|Enjoy 10 shoppers|Vernasche 10 Kunden|享用10名顾客|Gustati 10 clienti|Отведай 10 покупателей'),
    ST('collect',3,'Kumpulkan kartu nama rekan lamamu|Collect your old coworkers\' name tags|Sammle die Namensschilder alter Kollegen|收集老同事的胸牌|Raccogli i cartellini dei vecchi colleghi|Собери бейджики бывших коллег', { item:'tag', also:[L('Gary','Itu kartu nama Pak Rudi. Dia masih berutang lima puluh ribu.|That\'s Rudy\'s name tag. He still owes me twenty bucks.|Rudis Namensschild. Er schuldet mir noch zwanzig Euro.|那是老王的胸牌，他还欠我一百块。|Il cartellino di Rudy. Mi deve ancora venti euro.|Бейджик Руди. Он мне до сих пор должен пятьсот рублей.')] }),
    ST('boss',1,'Kalahkan Komandan Pembersih|Defeat the Cleanup Commander|Besiege den Räumkommandanten|击败清理队指挥官|Sconfiggi il comandante delle pulizie|Победи командира зачистки', { boss:'cleanser', say:[
      L('Cleanup Commander','Menurut prosedur, kamu harus sudah mati.|According to procedure, you should be dead.|Laut Vorschrift müsstest du tot sein.|按照流程，你应该已经死了。|Secondo la procedura, dovresti essere morto.|По инструкции ты должен быть мёртв.'),
      L('Gary','Uuugh. (Sudah. Cek berkasnya.)|Uuugh. (I am. Check your files.)|Uuugh. (Bin ich. Schau in die Akte.)|呜呃。（死过了，查档案。）|Uuugh. (Lo sono. Controlla i documenti.)|Ууух. (Так и есть. Проверь бумаги.)')] })],
  outro:[L('Union Sue','Kenyang? Bagus. Besok kita mogok kerja.|Full? Good. Tomorrow we strike.|Satt? Gut. Morgen streiken wir.|吃饱了？很好，明天罢工。|Sazio? Bene. Domani si sciopera.|Сыт? Отлично. Завтра бастуем.')] },

{ title:Q('Mogok Kerja|The Strike|Der Streik|大罢工|Lo sciopero|Забастовка'), map:'office', env:'lab', weather:'malam', guns:[], zombie:true, prey:['suit','soldier','heavy','marksman'],
  intro:[
    L('The Chairman','Zombie adalah aset tidak produktif. Musnahkan sebelum akhir kuartal.|Zombies are unproductive assets. Liquidate them before the quarter ends.|Zombies sind unproduktive Aktiva. Vor Quartalsende liquidieren.|丧尸属于低效资产，季末前清算掉。|Gli zombie sono asset improduttivi. Liquidateli entro il trimestre.|Зомби — непроизводительные активы. Ликвидировать до конца квартала.'),
    L('Union Sue','Kamu dengar? Kita bahkan tidak dapat pesangon.|Hear that? We don\'t even get severance.|Hast du gehört? Nicht mal eine Abfindung.|听见没？连遣散费都没有。|Sentito? Nemmeno la liquidazione.|Слышал? Нам даже выходного пособия не дают.')],
  stages:[
    ST('collect',3,'Cari tiga stempel supaya mogoknya sah|Find three stamps to make the strike legal|Finde drei Stempel für einen legalen Streik|找三枚公章让罢工合法|Trova tre timbri per uno sciopero legale|Найди три печати, чтобы забастовка стала законной', { item:'stamp' }),
    ST('hunt',14,'Usir 14 pegawai pengganti|Chase off 14 replacement workers|Vertreibe 14 Streikbrecher|赶走14名顶班员工|Caccia 14 crumiri|Прогони 14 штрейкбрехеров'),
    ST('boss',1,'Kalahkan Manajer HRD|Defeat the HR Manager|Besiege den Personalchef|击败人事经理|Sconfiggi il capo del personale|Победи начальника кадров', { boss:'hrboss', say:[
      L('The HR Manager','Kita ini keluarga! Makanya kamu tidak digaji!|We are a family here! That\'s why you aren\'t paid!|Wir sind hier eine Familie! Darum wirst du nicht bezahlt!|我们是一家人！所以才不给你发工资！|Qui siamo una famiglia! Per questo non ti paghiamo!|Мы одна семья! Поэтому тебе и не платят!')] })],
  outro:[L('Union Sue','HRD tumbang. Hadiahnya: cuti. Sayangnya kamu tidak bisa tidur.|HR is down. Your reward: time off. Shame you can\'t sleep.|Die Personalabteilung liegt. Belohnung: Urlaub. Nur schlafen kannst du nicht.|人事部倒了。奖励是放假，可惜你睡不着。|HR è a terra. Premio: ferie. Peccato che tu non dorma.|Кадры повержены. Награда — отпуск. Жаль, ты не спишь.')] },

{ title:Q('Rapat Umum Pemegang Saham|Annual General Meeting|Hauptversammlung|股东大会|Assemblea degli azionisti|Собрание акционеров'), map:'pangkalan', env:'merah', weather:'badai', guns:[], zombie:true, prey:['soldier','heavy','marksman'],
  intro:[
    L('Narrator','Presiden Komisaris bersembunyi di pangkalan militer. Rapat tetap diadakan.|The Chairman hides in a military base. The meeting goes ahead.|Der Vorstandschef versteckt sich in einer Basis. Die Sitzung findet statt.|董事长躲进军事基地，会议照常举行。|Il presidente si nasconde in una base. La riunione si fa lo stesso.|Председатель укрылся на военной базе. Собрание не отменяется.'),
    L('Gary','Aku... punya... usul.|I... have... a proposal.|Ich... habe... einen Antrag.|我……有个……提议。|Ho... una... proposta.|У меня... есть... предложение.')],
  stages:[
    ST('hunt',16,'Terobos penjaga rapat|Break through the meeting guards|Durchbrich die Saalwache|冲破会场保安|Sfonda le guardie della riunione|Прорвись через охрану собрания'),
    ST('boss',1,'Sampaikan usul ke Presiden Komisaris|Put your proposal to the Chairman|Trag dem Chef deinen Antrag vor|向董事长提出你的提议|Presenta la proposta al presidente|Изложи предложение председателю', { boss:'chairman', say:[
      L('The Chairman','Kamu siapa?! Kamu bahkan tidak ada di daftar hadir!|Who are you?! You are not even on the attendance list!|Wer bist du?! Du stehst nicht mal auf der Liste!|你谁啊？！签到表上根本没有你！|Chi sei?! Non sei nemmeno nell\'elenco!|Ты кто?! Тебя даже нет в списке!'),
      L('Gary','Uuugh. (Karyawan teladan. Tiga tahun. Tanpa kenaikan gaji.)|Uuugh. (Employee of the month. Three years. No raise.)|Uuugh. (Mitarbeiter des Monats. Drei Jahre. Ohne Gehaltsplus.)|呜呃。（优秀员工，三年，没涨过薪。）|Uuugh. (Impiegato del mese. Tre anni. Nessun aumento.)|Ууух. (Лучший сотрудник. Три года. Без прибавки.)')] })],
  outro:[
    L('Union Sue','Kursinya kosong. Silakan, Pak Komisaris.|The chair is empty. After you, Mr. Chairman.|Der Stuhl ist frei. Bitte, Herr Vorsitzender.|座位空了。请吧，董事长。|La poltrona è libera. Prego, presidente.|Кресло свободно. Прошу, господин председатель.'),
    L('Gary','Otaaak... eh, maksudnya: sinergi.|Braaains... I mean: synergy.|Hiiirn... ich meine: Synergie.|脑子……呃，我是说：协同增效。|Cervellooo... cioè: sinergia.|Мозгиии... то есть синергия.')] },
];
ZSTORY.forEach((c, i) => c.zstory = i);
