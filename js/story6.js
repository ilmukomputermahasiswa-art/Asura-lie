'use strict';
/* 6.0: komedi sinis. Celetukan, sisipan dialog, 4 bab baru, ending absurd.
   Tiap teks: "Indonesia|English|Deutsch|中文|Italiano|Русский" */
const Q = s => { const [id, en, ...more] = s.split('|'); LANG[en] = more; return [id, en]; };
const L = (who, s, opts) => [who, ...Q(s), ...(opts ? [opts] : [])];
const ST = (type, n, s, more) => S_(type, n, ...Q(s), more);
const TALK = (name, lines, give) => NPC(name, lines, give);

// ---------- karakter baru ----------
for (const [name, id, cast, look] of [
  ['Mall Cop Dave', 'Satpam Dodi',  ['#9db7ff','#b98560','#2a1a10','#20305a','#2c3c6a','big beard'], { col:[.3,.4,.75], face:'face2', scale:1.08 }],
  ['Auntie Marge',  'Bude Marni',   ['#ff9fd0','#d9a47e','#6a6a6a',null,'#c04a7a','long glasses'],   { col:[1,.45,.65], face:'face3', npc:'coat' }],
  ['Intern Kevin',  'Magang Kevin', ['#b8ff9f','#e6b08c','#3a2a18',null,'#5a8a9a','young glasses'],  { col:[.45,.8,.85], face:'face1', npc:'coat', scale:.96 }],
  ['Ms. Pemberton', 'Bu Birokrat',  ['#e8d8a0','#d6b09a','#555555',null,'#7a7260','long glasses'],   { col:[.65,.6,.48], face:'face3', npc:'coat' }],
  ['The Clearance Queen', 'Ratu Obral', ['#ff4fa0','#bcd79a','#3a1020','#d6a020','#c0206a','long'], {}],
  ['Bobo', 'Bobo', ['#6ab8ff','#f0f0ee','#ff8a10',null,'#3050c0','big'], {}],
  ['Evening Anchor', 'Penyiar Petang', ['#ffd76a','#d9a47e','#20140c',null,'#1c2448','old'], {}],
  ['Director', 'Direktur', ['#c8d8b0','#b4c2ac','#888888',null,'#4a4a50','old glasses'], {}],
  ['The Landlady', 'Ibu Kos', ['#ff7040','#c89070','#201010',null,'#e07030','long old'], {}],
]) { NAMES_ID[name] = id; Dialog.add(name, cast, look); }

// ---------- teks antarmuka & pesan permainan ----------
[
  'Selamat datang di Sandbox: tempat tanpa konsekuensi. Seperti rapat pemerintah.|Welcome to Sandbox: a place without consequences. Like a government meeting.|Willkommen in der Sandbox: ein Ort ohne Folgen. Wie eine Kabinettssitzung.|欢迎来到沙盒：一个没有后果的地方。就像政府开会。|Benvenuti nel Sandbox: un posto senza conseguenze. Come un consiglio dei ministri.|Добро пожаловать в песочницу: здесь нет последствий. Как на заседании правительства.',
  '{0} TUMBANG... untuk sementara.|{0} IS DOWN... for now.|{0} LIEGT... vorerst.|{0}倒下了……暂时的。|{0} È A TERRA... per ora.|{0} ПОВЕРЖЕН... пока что.',
  '{0} DIKALAHKAN!|{0} DEFEATED!|{0} BESIEGT!|击败了{0}！|{0} SCONFITTO!|{0} ПОБЕЖДЁН!',
  'DIA MENGHANTAM LOKERMU! KELUAR SEKARANG!|IT IS SMASHING YOUR LOCKER! GET OUT NOW!|ES ZERLEGT DEINEN SPIND! RAUS HIER!|它在砸你的柜子！快出来！|STA SFONDANDO L\'ARMADIETTO! ESCI SUBITO!|ОН КРУШИТ ТВОЙ ШКАФЧИК! ВЫЛЕЗАЙ!',
  'LOKERNYA JEBOL!|THE LOCKER IS WRECKED!|DER SPIND IST HINÜBER!|柜子被砸烂了！|ARMADIETTO DISTRUTTO!|ШКАФЧИК РАЗНЕСЁН!',
  'GIGINYA NANCAP DI TANGANMU! KETUK-KETUK!|TEETH IN YOUR HAND! TAP TAP TAP!|ZÄHNE IN DEINER HAND! TIPPEN, TIPPEN!|它咬住你的手了！快连点！|TI HA ADDENTATO LA MANO! TOCCA TOCCA!|ЗУБЫ В ТВОЕЙ РУКЕ! ЖМИ, ЖМИ!',
  'LEPAS!|GOT IT OFF!|ABGESCHÜTTELT!|甩掉了！|STACCATO!|ОТЦЕПИЛСЯ!',
  'tumbang!|is down!|ist down!|倒下了！|è a terra!|выведен из строя!',
  'DIA MAU MENYERUDUK! MINGGIR!|INCOMING CHARGE! MOVE!|ANSTURM! AUSWEICHEN!|它要冲过来了！快躲！|STA CARICANDO! SPOSTATI!|ИДЁТ НА ТАРАН! В СТОРОНУ!',
  'BERITA KILAT! LOMPATI GELOMBANGNYA!|BREAKING NEWS! JUMP OVER THE WAVE!|EILMELDUNG! SPRING ÜBER DIE WELLE!|突发新闻！跳过冲击波！|ULTIM\'ORA! SALTA L\'ONDA!|СРОЧНЫЕ НОВОСТИ! ПЕРЕПРЫГНИ ВОЛНУ!',
  'DIA MENGAJUKAN KLAIM KESEHATAN! HENTIKAN!|HE IS FILING A HEALTH CLAIM! STOP HIM!|ER REICHT EINEN KRANKENANTRAG EIN! STOPP IHN!|他在报销医药费！阻止他！|STA CHIEDENDO IL RIMBORSO SANITARIO! FERMALO!|ОН ОФОРМЛЯЕТ БОЛЬНИЧНЫЙ! ОСТАНОВИ ЕГО!',
  'DIA INGAT KAMU NUNGGAK SEWA! CEPAT LARI!|SHE REMEMBERED YOUR RENT IS LATE! RUN!|IHR IST DEINE MIETSCHULD EINGEFALLEN! LAUF!|她想起你欠房租了！快跑！|SI È RICORDATA DELL\'AFFITTO ARRETRATO! SCAPPA!|ОНА ВСПОМНИЛА ПРО ТВОЙ ДОЛГ ЗА КВАРТИРУ! БЕГИ!',
  'GELOMBANG {0}|WAVE {0}|WELLE {0}|第{0}波|ONDATA {0}|ВОЛНА {0}',
  'BERTAHAN TANPA AKHIR|ENDLESS SURVIVAL|ENDLOSES ÜBERLEBEN|无尽生存|SOPRAVVIVENZA INFINITA|БЕСКОНЕЧНОЕ ВЫЖИВАНИЕ',
  'TEMAN|HELPER|HELFER|帮手|AIUTANTE|ПОМОЩНИК',
  'kosong|none|keiner|无|nessuno|нет',
  'Rekor|Best|Rekord|纪录|Record|Рекорд',
  'Pilih teman (0 sampai 3), cuaca, lalu medan.|Pick up to 3 helpers, the weather, then a battlefield.|Wähle bis zu 3 Helfer, das Wetter, dann das Gelände.|选最多3个帮手、天气，再选战场。|Scegli fino a 3 aiutanti, il meteo e il campo.|Выбери до 3 помощников, погоду и поле боя.',
  'Tanpa aturan, tanpa skor, tanpa rasa malu.|No rules, no score, no shame.|Keine Regeln, keine Punkte, keine Scham.|没有规则，没有分数，没有羞耻心。|Niente regole, niente punti, niente vergogna.|Ни правил, ни очков, ни стыда.',
  'Zombie muncul|Zombie spawns|Zombie-Nachschub|丧尸刷新|Arrivo zombie|Появление зомби',
  'tidak ada|off|aus|关闭|no|выкл.',
  'sedikit|few|wenige|少量|pochi|мало',
  'banyak|many|viele|很多|tanti|много',
  'LAUTAN|HORDE|HORDE|尸潮|ORDA|ОРДА',
  'Jenis zombie|Zombie type|Zombie-Art|丧尸种类|Tipo di zombie|Тип зомби',
  'campur|mixed|gemischt|混合|misti|вперемешку',
  'Makhluk khusus|Special monsters|Spezialmonster|特殊怪物|Mostri speciali|Особые монстры',
  'Mode kebal|God mode|Unverwundbar|无敌模式|Invincibilità|Бессмертие',
  'Peluru tak terbatas|Infinite ammo|Endlos Munition|无限弹药|Munizioni infinite|Бесконечные патроны',
  'Panel Sandbox|Sandbox panel|Sandbox-Menü|沙盒面板|Pannello Sandbox|Панель песочницы',
  'Panggil zombie|Spawn zombies|Zombies rufen|召唤丧尸|Evoca zombie|Призвать зомби',
  'Panggil bos|Spawn a boss|Boss rufen|召唤头目|Evoca un boss|Призвать босса',
  'Panggil makhluk|Spawn a monster|Monster rufen|召唤怪物|Evoca un mostro|Призвать монстра',
  'Ambil senjata|Get a weapon|Waffe holen|获取武器|Prendi un\'arma|Взять оружие',
  'Bot teman (ketuk untuk tambah/buang)|Helpers (tap to add or remove)|Helfer (antippen: dazu/weg)|帮手（点击添加或移除）|Aiutanti (tocca per aggiungere/togliere)|Помощники (нажми: добавить/убрать)',
  'Bersihkan semua|Clear everything|Alles wegräumen|清空全部|Pulisci tutto|Убрать всё',
  'Obati dan isi penuh|Heal and refill|Heilen und auffüllen|治疗并补满|Cura e ricarica|Вылечить и пополнить',
  'LARI|RUN|RENNEN|奔跑|CORRI|БЕГ',
  'KETUK!|TAP!|TIPPEN!|连点！|TOCCA!|ЖМИ!',
  'KAMU BERTAHAN {0}|YOU LASTED {0}|DU HAST {0} DURCHGEHALTEN|你坚持了{0}|HAI RESISTITO {0}|ТЫ ПРОДЕРЖАЛСЯ {0}',
  'REKOR BARU!|NEW RECORD!|NEUER REKORD!|新纪录！|NUOVO RECORD!|НОВЫЙ РЕКОРД!',
  'Absurd|Absurd|Absurd|荒诞|Assurdo|Абсурдный',
  'Kiamat ini belum disetujui secara resmi.|This apocalypse has not been officially approved.|Diese Apokalypse ist nicht offiziell genehmigt.|本次末日尚未获得官方批准。|Questa apocalisse non è ancora stata approvata.|Этот апокалипсис официально не согласован.',
  'Kini dengan 100% lebih banyak birokrasi.|Now with 100% more paperwork.|Jetzt mit 100% mehr Papierkram.|文书工作增加100%。|Ora con il 100% di burocrazia in più.|Теперь на 100% больше бюрократии.',
  'Tidak ada zombie yang dibayar layak dalam pembuatan game ini.|No zombies were fairly paid in the making of this game.|Kein Zombie wurde fair bezahlt.|本游戏没有任何丧尸拿到合理报酬。|Nessuno zombie è stato pagato equamente.|Ни один зомби не получил достойную оплату.',
  'Negara menyarankan: tetap tenang dan tetap lezat.|The government advises: stay calm and stay delicious.|Die Regierung rät: Ruhe bewahren, lecker bleiben.|政府建议：保持冷静，保持美味。|Il governo consiglia: restate calmi e appetitosi.|Власти советуют: сохраняйте спокойствие и аппетитность.',
  'Darah tidak pulih sendiri. Monster besar berdarah tebal: bisa tumbang, tapi bangkit lagi. Kalau dia melihatmu masuk loker, lokernya dijebol. Kalau tanganmu digigit, ketuk berulang-ulang. Si Pengantin diam selama kamu menatapnya, mendekat saat kamu membelakanginya, dan tidak bisa mati.|Health does not regenerate. Big monsters have thick health: they can fall, but they get back up. If one sees you enter a locker, it smashes it. If something bites your hand, tap repeatedly. The Bride stays still while you watch her, creeps closer when you turn away, and cannot die.|Gesundheit heilt nicht. Große Monster sind zäh: Sie fallen, stehen aber wieder auf. Sehen sie dich im Spind verschwinden, zerlegen sie ihn. Beißt dich etwas in die Hand, tippe wiederholt. Die Braut bleibt stehen, solange du hinsiehst, kommt näher, wenn du wegschaust, und kann nicht sterben.|生命不会自动恢复。大怪物血很厚：能打倒，但还会爬起来。被它看见你进柜子，它就砸柜子。手被咬住就连续点击。你盯着新娘时她不会动，一转身她就逼近，而且杀不死。|La salute non si rigenera. I mostri grossi sono coriacei: cadono ma si rialzano. Se ti vedono entrare in un armadietto, lo sfondano. Se ti mordono la mano, tocca ripetutamente. La Sposa resta ferma finché la guardi, si avvicina quando ti volti e non può morire.|Здоровье не восстанавливается. Крупные монстры живучи: падают, но встают. Увидят, как ты прячешься в шкафчике, — разнесут его. Укусили за руку — жми много раз. Невеста замирает, пока ты на неё смотришь, подкрадывается, когда отворачиваешься, и не может умереть.',
  'Ratu Obral|The Clearance Queen|Die Ausverkaufskönigin|清仓女王|La Regina dei Saldi|Королева распродаж',
  'Bobo Si Badut Keterlaluan|Bobo the Unbearable|Bobo der Unerträgliche|令人发指的波波|Bobo l\'Insopportabile|Бобо Невыносимый',
  'Penyiar Berita Petang|The Evening Anchor|Der Abendmoderator|晚间主播|Il Conduttore della Sera|Вечерний ведущий',
  'Direktur Berkas|The Director of Paperwork|Der Aktendirektor|文书部长|Il Direttore delle Scartoffie|Директор по бумагам',
  'Ibu Kos|The Landlady|Die Vermieterin|房东大婶|La Padrona di Casa|Квартирная хозяйка',
  'Komponen antena|Antenna part|Antennenteil|天线零件|Pezzo d\'antenna|Деталь антенны',
  'Stempel resmi|Official stamp|Amtsstempel|公章|Timbro ufficiale|Официальная печать',
  'Mal Diskon Abadi|Forever Sale Mall|Ewiger-Ausverkauf-Center|永久清仓商场|Centro Saldi Eterni|ТЦ «Вечная распродажа»',
  'Taman Hiburan Senyum Wajib|Mandatory Fun Park|Zwangsspaß-Park|强制欢乐乐园|Parco Divertimento Obbligatorio|Парк принудительного веселья',
  'Stasiun TV Kebenaran Resmi|Official Truth TV|Sender Amtliche Wahrheit|官方真相电视台|TV Verità Ufficiale|Телеканал «Официальная правда»',
  'Kementerian Berkas|Ministry of Paperwork|Aktenministerium|文书部|Ministero delle Scartoffie|Министерство бумаг',
].forEach(Q);
const TAGS = ['This apocalypse has not been officially approved.','Now with 100% more paperwork.','No zombies were fairly paid in the making of this game.','The government advises: stay calm and stay delicious.'];
const TAGS_ID = ['Kiamat ini belum disetujui secara resmi.','Kini dengan 100% lebih banyak birokrasi.','Tidak ada zombie yang dibayar layak dalam pembuatan game ini.','Negara menyarankan: tetap tenang dan tetap lezat.'];

// ---------- celetukan radio ----------
const QUIPS = {
  kill:[
    L('Ryan','Satu lagi. Gajiku tidak dihitung per zombie, kan?|Another one. I don\'t get paid per zombie, do I?|Noch einer. Werde ich etwa pro Zombie bezahlt?|又一个。我的工资不是按丧尸算的吧？|Un altro. Non mi pagano a zombie, vero?|Ещё один. Мне же не платят поштучно, да?'),
    L('Command','Komando mencatat pembunuhanmu sebagai "rapat produktif".|Command has logged your kill as a "productive meeting".|Die Zentrale verbucht den Abschuss als „produktives Meeting“.|指挥部已将这次击杀记为“高效会议”。|Il Comando ha registrato l\'uccisione come «riunione produttiva».|Штаб записал это как «продуктивное совещание».'),
    L('Ryan','Tenang, dia memang sudah mati. Aku cuma merapikan.|Relax, he was already dead. I\'m just tidying up.|Ganz ruhig, er war schon tot. Ich räume nur auf.|放心，他本来就死了。我只是收拾一下。|Tranquilli, era già morto. Sto solo riordinando.|Спокойно, он и так был мёртв. Я просто прибираюсь.')],
  head:[
    L('Ryan','Tepat di kepala. Isinya juga tidak banyak.|Headshot. Not much in there anyway.|Kopfschuss. Viel war da eh nicht drin.|爆头。反正里面也没什么东西。|In testa. Tanto non c\'era molto.|В голову. Там всё равно было пусто.'),
    L('Dr. Laura','Bagus. Secara medis itu disebut "sangat final".|Nice. Medically, we call that "extremely final".|Schön. Medizinisch nennt man das „sehr endgültig“.|漂亮。医学上这叫“非常彻底”。|Bene. In medicina si chiama «molto definitivo».|Отлично. В медицине это называется «окончательно».')],
  low:[
    L('Dr. Laura','Darahmu tinggal sedikit. Saran profesional saya: jangan mati.|Your health is low. My professional advice: don\'t die.|Kaum noch Gesundheit. Mein fachlicher Rat: nicht sterben.|你血量很低。我的专业建议：别死。|Sei quasi a terra. Consiglio professionale: non morire.|Здоровье на нуле. Профессиональный совет: не умирай.'),
    L('Ryan','Cuma lecet. Kecil, seperti anggaran kesehatan negara.|Just a scratch. Tiny, like the national health budget.|Nur ein Kratzer. So klein wie das Gesundheitsbudget.|只是皮外伤，跟国家医疗预算一样小。|Solo un graffio. Piccolo come il bilancio della sanità.|Царапина. Маленькая, как бюджет на медицину.')],
  reload:[L('Ryan','Isi ulang! Zombie mohon antre dengan tertib.|Reloading! Zombies, please form an orderly queue.|Nachladen! Zombies bitte ordentlich anstellen.|换弹！请各位丧尸有序排队。|Ricarico! Zombie, in fila ordinata, prego.|Перезаряжаюсь! Зомби, соблюдайте очередь.')],
  bite:[
    L('Ryan','Hei! Itu tangan, bukan ayam goreng!|Hey! That\'s a hand, not fried chicken!|Hey! Das ist eine Hand, kein Brathähnchen!|喂！那是手，不是炸鸡！|Ehi! È una mano, non pollo fritto!|Эй! Это рука, а не жареная курица!'),
    L('Ryan','Lepas! Tangan itu belum kucuci!|Let go! I haven\'t even washed that hand!|Loslassen! Die Hand ist nicht mal gewaschen!|松口！我这手都没洗过！|Molla! Quella mano non l\'ho nemmeno lavata!|Отпусти! Я эту руку даже не мыл!')],
  free:[L('Ryan','Lepas juga. Bung, periksakan gigimu.|Got it off. Buddy, see a dentist.|Endlich ab. Geh mal zum Zahnarzt.|甩掉了。兄弟，去看看牙医吧。|Staccato. Amico, vai dal dentista.|Отцепился. Дружище, сходи к стоматологу.')],
  chase:[L('Ryan','Oh bagus. Si besar. Aku memang kangen olahraga.|Oh great. The big one. I was missing cardio.|Na toll. Der Große. Mir hat Cardio gefehlt.|太好了，大家伙来了。正好缺有氧运动。|Fantastico. Quello grosso. Mi mancava il cardio.|Чудесно. Здоровяк. Как раз не хватало кардио.')],
  monster:[L('Command','Selamat, dia tumbang. Garansinya kurang dari satu menit.|Congratulations, it\'s down. Warranty lasts under a minute.|Glückwunsch, es liegt. Garantie: unter einer Minute.|恭喜，它倒下了。保修期不到一分钟。|Complimenti, è a terra. Garanzia: meno di un minuto.|Поздравляю, он лежит. Гарантия — меньше минуты.')],
  locker:[L('Ryan','Itu loker sewaan! Uang jaminanku hangus!|That was a rented locker! There goes my deposit!|Das war ein Mietspind! Meine Kaution ist futsch!|那是租来的柜子！我的押金没了！|Era un armadietto in affitto! Addio cauzione!|Это был арендованный шкафчик! Прощай, залог!')],
  hide:[L('Ryan','Taktik pasukan elite: berdiri di lemari dan berdoa.|Elite tactics: stand in a box and pray.|Elitetaktik: im Schrank stehen und beten.|精英战术：站在柜子里祈祷。|Tattica d\'élite: stare in un armadio e pregare.|Элитная тактика: стоять в шкафу и молиться.')],
  wave:[
    L('Eagle-2 Pilot','Gelombang baru! Etos kerja mereka patut dicontoh.|New wave! You have to admire their work ethic.|Neue Welle! Diese Arbeitsmoral ist vorbildlich.|新一波来了！这敬业精神值得学习。|Nuova ondata! Che dedizione al lavoro.|Новая волна! Какая трудовая дисциплина.'),
    L('Eagle-2 Pilot','Evakuasi masih diproses. Sudah saya stempel "mendesak". Tiga kali.|Evacuation is still processing. I stamped it "urgent". Thrice.|Evakuierung wird bearbeitet. Ich habe dreimal „dringend“ gestempelt.|撤离申请还在审批。我盖了三次“加急”。|Evacuazione in lavorazione. Ho timbrato «urgente». Tre volte.|Эвакуация на рассмотрении. Я трижды поставил штамп «срочно».')],
  boss:[L('Ryan','Bos baru. Tentu saja. Kenapa tidak.|A new boss. Of course. Why not.|Ein neuer Boss. Klar. Warum auch nicht.|又来个头目。当然了。为什么不呢。|Un nuovo boss. Certo. Perché no.|Новый босс. Ну конечно. Почему бы и нет.')],
  bossDown:[L('Ryan','Rapat dengan atasan selesai.|Meeting with management: adjourned.|Gespräch mit der Chefetage: beendet.|和领导的会议，到此结束。|Riunione con la direzione: conclusa.|Совещание с начальством окончено.')],
  botDown:[L('Ben','Aku jatuh! Ini taktik! Taktik tidur siang!|I\'m down! It\'s tactical! A tactical nap!|Ich bin down! Taktisch! Ein taktisches Nickerchen!|我倒了！这是战术！战术性午睡！|Sono a terra! È tattica! Un pisolino tattico!|Я упал! Это тактика! Тактический сон!')],
  botUp:[L('Ben','Aku bangun. Tidak ada yang menolong, terima kasih banyak.|I\'m up. Nobody helped, thanks so much.|Ich stehe wieder. Niemand hat geholfen, vielen Dank.|我起来了。没人扶我，真是谢谢啊。|Mi sono rialzato. Nessuno mi ha aiutato, grazie mille.|Я встал. Никто не помог, большое спасибо.')],
  idle:[
    L('Command','Komando mengingatkan: wabah ini tidak ada. Abaikan apa pun yang menggigit.|Command reminds you: there is no outbreak. Ignore whatever bites.|Die Zentrale erinnert: Es gibt keine Seuche. Beißer ignorieren.|指挥部提醒：根本没有疫情。请无视咬人的东西。|Il Comando ricorda: non c\'è nessuna epidemia. Ignorate i morsi.|Штаб напоминает: эпидемии нет. Не обращайте внимания на укусы.'),
    L('Ryan','Sunyi sekali. Biasanya sebentar lagi ada hal bodoh.|So quiet. That\'s usually right before something stupid.|So still. Meist passiert dann etwas Dummes.|好安静。通常接着就有蠢事发生。|Troppo silenzio. Di solito poi succede una scemenza.|Как тихо. Обычно после этого случается глупость.'),
    L('Command','Survei kepuasan: dari 1 sampai 5, seberapa Anda menikmati kiamat?|Quick survey: from 1 to 5, how are you enjoying the apocalypse?|Kurze Umfrage: Wie gefällt Ihnen die Apokalypse, 1 bis 5?|满意度调查：1到5分，您对末日还满意吗？|Sondaggio: da 1 a 5, quanto le piace l\'apocalisse?|Опрос: оцените апокалипсис от 1 до 5.')],
  death:[
    L('Command','Komando menyatakan kamu sekarang "berprestasi secara horizontal".|Command reports you are now "achieving horizontally".|Laut Zentrale leisten Sie jetzt „horizontal Großes“.|指挥部宣布：你正在“横向发展”。|Il Comando segnala che ora «rendi in orizzontale».|Штаб сообщает: вы перешли к «горизонтальной карьере».'),
    L('Command','Kabar baik: tidak perlu isi formulir lagi. Kabar buruk: sisanya.|Good news: no more paperwork. Bad news: everything else.|Gute Nachricht: keine Formulare mehr. Schlechte: alles andere.|好消息：不用再填表了。坏消息：其他一切。|Buona notizia: niente più moduli. Cattiva: tutto il resto.|Хорошая новость: никаких бланков. Плохая: всё остальное.'),
    L('Command','Zombie memberi ulasan: bintang lima, sangat renyah.|The zombies left a review: five stars, very crunchy.|Die Zombies bewerten: fünf Sterne, schön knusprig.|丧尸留下评价：五星好评，很脆。|Recensione degli zombie: cinque stelle, molto croccante.|Отзыв от зомби: пять звёзд, очень хрустящий.'),
    L('Command','Jangan sedih. Negara akan mengirim karangan bunga. Tagihannya ke kamu.|Don\'t be sad. The state will send flowers. Billed to you.|Kopf hoch. Der Staat schickt Blumen. Auf Ihre Rechnung.|别难过。国家会送花圈的，费用你出。|Su col morale. Lo Stato manderà fiori. A tue spese.|Не грусти. Государство пришлёт венок. За твой счёт.')],
};

// ---------- sisipan komedi ke bab lama ----------
{
  const [c0, c1, c2, c3, c4, c5, c6, c7] = CHAPTERS;
  c3.horror = 1;   // bab horor: senjata bawaan hilang sementara
  c0.pre.lines.splice(3, 0,
    L('Diana','Warung? Kemarin kamu bikin air gosong.|A stall? Yesterday you burned water.|Ein Imbiss? Gestern hast du Wasser anbrennen lassen.|开摊？你昨天连水都烧糊了。|Un chiosco? Ieri hai bruciato l\'acqua.|Ларёк? Ты вчера воду сжёг.'),
    L('Ben','Itu resep rahasia. Namanya air bakar.|Secret recipe. It\'s called flame-grilled water.|Geheimrezept. Nennt sich flambiertes Wasser.|这是秘方，叫炭烤水。|Ricetta segreta. Si chiama acqua alla brace.|Секретный рецепт: «вода на гриле».'),
    L('Captain Cole','Komando bilang misi ini aman. Komando juga bilang gajiku akan naik.|Command says this mission is safe. Command also said I\'d get a raise.|Die Zentrale sagt, es sei sicher. Sie versprach mir auch eine Gehaltserhöhung.|指挥部说任务很安全。他们还说过要给我涨工资。|Il Comando dice che è sicura. Diceva anche che avrei avuto l\'aumento.|Штаб говорит, задание безопасное. Ещё штаб обещал мне прибавку.'));
  c0.intro.push(L('Ryan','Baiklah. Kalau ini terhitung hari kerja, aku minta lembur.|Fine. If this counts as a work day, I want overtime.|Gut. Wenn das Arbeitszeit ist, will ich Überstundenzuschlag.|行吧。这要是算上班，我要加班费。|Bene. Se è lavoro, voglio gli straordinari.|Ладно. Если это рабочий день, требую сверхурочные.'));
  c0.stages[2].also = [L('Dr. Laura','Koreksi: peluru mempan. Yang banyak. Lalu dia bangun lagi, tentu saja.|Correction: bullets do work. Lots of them. Then it gets up again, naturally.|Korrektur: Kugeln wirken. Viele. Dann steht es natürlich wieder auf.|更正：子弹有用，要很多。然后它当然还会爬起来。|Correzione: i proiettili funzionano. Tanti. Poi si rialza, ovviamente.|Поправка: пули помогают. Много пуль. Потом он, разумеется, встанет.')];
  c0.stages[3].npc.lines.splice(3, 0,
    L('Ryan','Jadi burungnya resign duluan. Cerdas.|So the birds quit first. Smart birds.|Die Vögel haben also zuerst gekündigt. Kluge Vögel.|所以鸟最先辞职了。聪明。|Quindi gli uccelli si sono licenziati per primi. Furbi.|Значит, первыми уволились птицы. Умные.'),
    L('Tom','Lebih cerdas dari menteri. Menteri bilang ini alergi musiman.|Smarter than the minister. He called it seasonal allergies.|Klüger als der Minister. Der nannte es Heuschnupfen.|比部长聪明。部长说这是季节性过敏。|Più furbi del ministro. Lui parla di allergia stagionale.|Умнее министра. Тот назвал это сезонной аллергией.'));
  c0.outro.push(L('Eagle-2 Pilot','Siap. Catatan: beban batin dikenai biaya bagasi.|Copy. Note: emotional baggage is charged extra.|Verstanden. Seelisches Gepäck kostet extra.|收到。提醒：情绪包袱另外收费。|Ricevuto. Il bagaglio emotivo si paga a parte.|Принято. Эмоциональный багаж оплачивается отдельно.'));
  c1.stages[1].also = [L('Command','Bensin langka. Harganya naik karena, resminya, tidak ada apa-apa.|Fuel is scarce. Prices are up because, officially, nothing is happening.|Sprit ist knapp. Teuer, weil offiziell gar nichts los ist.|汽油紧缺。官方称一切正常，所以涨价了。|Benzina introvabile. Rincara perché ufficialmente non succede niente.|Бензина мало. Дорожает, потому что официально ничего не происходит.')];
  c1.stages[3].also = [L('Ryan','Anak-anak, lebih cepat. Ya, tali sepatunya nanti saja.|Kids, faster. Yes, you can tie your shoes later.|Kinder, schneller. Ja, Schuhe binden könnt ihr später.|孩子们快点。对，鞋带回头再系。|Bambini, più veloci. Sì, le scarpe dopo.|Дети, быстрее. Да, шнурки потом.')];
  c1.outro.push(L('Ryan','Siap. "Mati" kupindahkan ke daftar "besok saja".|Noted. Dying goes on the "tomorrow" list.|Notiert. Sterben kommt auf die Liste „morgen“.|收到。“死”这项排到明天。|Segnato. Morire va nella lista «domani».|Принято. «Умереть» переношу на завтра.'));
  c2.intro.push(
    L('Ryan','Anda tanda tangan? Pasti stempelnya juga lengkap.|You signed it? Bet you had it properly stamped too.|Unterschrieben? Sicher auch ordentlich gestempelt.|您签的字？章肯定也盖齐了。|L\'ha firmato? Scommetto che c\'è pure il timbro.|Подписали? И печать, конечно, поставили.'),
    L('General Stone','Tiga rangkap.|In triplicate.|In dreifacher Ausfertigung.|一式三份。|In triplice copia.|В трёх экземплярах.'));
  c2.stages[1].npc.lines.splice(3, 0, L('Ryan','Hebat. Ada kartu garansinya?|Wonderful. Did it come with a warranty?|Wunderbar. Gibt es darauf Garantie?|真棒。带保修卡吗？|Splendido. C\'è la garanzia?|Прекрасно. А гарантийный талон есть?'));
  c2.stages[4].also = [L('Dr. Laura','Kalau tersengat listrik, itu bukan bagian dari penawar.|If you get electrocuted, that is not part of the cure.|Ein Stromschlag gehört nicht zur Therapie.|要是触电了，那不属于治疗方案。|Se prendi la scossa, non fa parte della cura.|Если ударит током — это не часть лечения.')];
  c3.intro.splice(1, 0, L('Command','Komando tidak mengganti senjata hilang. Potong gaji.|Command does not replace lost weapons. It deducts them from your pay.|Verlorene Waffen ersetzt die Zentrale nicht. Gehaltsabzug.|丢失武器不予补发，从工资里扣。|Il Comando non rimpiazza armi perse. Trattiene lo stipendio.|Утерянное оружие не заменяют. Вычитают из зарплаты.'));
  c3.stages[0].also = [L('Ryan','Rumah sakit tanpa antrean. Ternyata harus begini dulu.|A hospital with no queue. So this is what it takes.|Ein Krankenhaus ohne Wartezeit. Dafür brauchte es also das.|医院居然不用排队。原来要这样才行。|Un ospedale senza fila. Ci voleva questo.|Больница без очереди. Вот что для этого требовалось.')];
  c4.intro.splice(2, 0, L('Ryan','Bagus. Gorong-gorong. Karier militerku menanjak: ke bawah.|Great. A sewer. My military career is really going places: down.|Toll. Kanalisation. Meine Karriere geht steil: nach unten.|很好，下水道。我的军旅生涯一路向下。|Ottimo. Una fogna. La mia carriera va a gonfie vele: in basso.|Отлично. Канализация. Карьера идёт в гору — вниз.'));
  c5.intro.push(L('Command','Perintah menembak sudah disetujui. Perintah berpikir masih diproses.|The order to shoot was approved. The order to think is still pending.|Der Schießbefehl ist genehmigt. Der Denkbefehl wird noch geprüft.|开枪命令已批准。思考命令还在审批。|L\'ordine di sparare è approvato. Quello di pensare è in attesa.|Приказ стрелять утверждён. Приказ думать на согласовании.'));
  c5.stages[2].npc.lines.splice(1, 0, L('Corporal Jay','Di brosur tertulis "gabung tentara, lihat dunia". Ternyata dunianya begini.|The brochure said "join the army, see the world". So this is the world.|Im Prospekt stand: „Sieh die Welt“. Das ist sie also.|招兵广告写着“参军看世界”。原来世界长这样。|Sul volantino: «arruolati e vedi il mondo». Eccolo, il mondo.|В буклете: «Вступай и увидишь мир». Вот он, мир.'));
  c6.outro.push(
    L('Dr. Laura','Satu masalah kecil: penguat antena menaranya dijarah saat obral. Cari di mal.|One tiny problem: the tower\'s antenna booster was looted in a sale. Try the mall.|Ein kleines Problem: Der Antennenverstärker ging im Ausverkauf weg. Ab ins Einkaufszentrum.|有个小问题：塔上的天线放大器在大甩卖时被抢走了。去商场找。|Un piccolo problema: l\'amplificatore dell\'antenna è finito nei saldi. Al centro commerciale.|Есть проблемка: усилитель антенны унесли на распродаже. Ищи в торговом центре.'),
    L('Ryan','Kiamat, dan aku disuruh belanja.|The world ends and I\'m running errands.|Die Welt geht unter und ich mache Besorgungen.|世界末日了，我还得跑腿买东西。|Il mondo finisce e io faccio commissioni.|Конец света, а меня послали в магазин.'));
  c7.intro.push(L('Auntie Marge','Aku bawa nasi bungkus. Bayarnya nanti, kalau kalian hidup.|I packed lunches. Pay later, if you live.|Ich habe Essen dabei. Bezahlt wird später, falls ihr überlebt.|我带了盒饭。活下来再付钱。|Ho portato il pranzo. Pagate dopo, se sopravvivete.|Я принесла обеды. Расплатитесь потом, если выживете.'));
  c7.stages.splice(2, 0, ST('boss',1,'Usir Ibu Kos|Evict the Landlady|Wirf die Vermieterin raus|赶走房东大婶|Sfratta la padrona di casa|Выселить квартирную хозяйку', { boss:'landlady', say:[
    L('The Landlady','TIGA BULAN NUNGGAK! SEKARANG MAU KABUR?!|THREE MONTHS OF RENT! AND NOW YOU FLEE?!|DREI MONATE MIETE! UND JETZT HAUST DU AB?!|欠了三个月房租！现在想跑？！|TRE MESI D\'AFFITTO! E ORA SCAPPI?!|ТРИ МЕСЯЦА НЕ ПЛАЧЕНО! И ТЫ СБЕГАЕШЬ?!'),
    L('Ryan','Bu, helikopternya sudah menunggu!|Ma\'am, my helicopter\'s waiting!|Mein Hubschrauber wartet!|大婶，我直升机等着呢！|Signora, ho l\'elicottero che aspetta!|Хозяйка, меня вертолёт ждёт!')] }));
}

// ---------- empat bab baru, sebelum Siaran Terakhir ----------
CHAPTERS.splice(7, 0,
{ title:Q('Obral Abadi|Forever Sale|Ewiger Ausverkauf|永久清仓|Saldi Eterni|Вечная распродажа'), map:'mall', env:'malam', weather:'hujan', guns:['g9','ar7'], doc:1, ride:'truck', folk:1,
  foes:['shopper','shopper','shopper','walker','runner','crawler'],
  intro:[
    L('Eagle-2 Pilot','Mal Kalamaya. Slogannya: belanja sampai mati. Mereka serius.|Kalamaya Mall. Slogan: shop till you drop. They meant it.|Einkaufszentrum Kalamaya: „Shoppen bis zum Umfallen.“ Wörtlich gemeint.|卡拉马亚商场，口号：买到死。他们是认真的。|Centro Kalamaya, motto: compra fino a morire. Dicevano sul serio.|ТЦ «Каламая»: «Шопинг до упаду». Они не шутили.'),
    L('Ryan','Aku sudah benci mal sebelum kiamat.|I hated malls before the apocalypse.|Ich hasste Einkaufszentren schon vor der Apokalypse.|末日之前我就讨厌逛商场。|Odiavo i centri commerciali già prima.|Я ненавидел торговые центры ещё до апокалипсиса.')],
  stages:[
    ST('loot',1,'Ambil kapak pemadam di dekat pos satpam|Grab the fire axe by the guard post|Hol die Feueraxt beim Wachposten|拿走保安亭旁的消防斧|Prendi l\'ascia antincendio vicino alla guardiola|Возьми пожарный топор у поста охраны', { gun:'kapak', at:[-8,26] }),
    ST('talk',1,'Lapor ke satpam mal|Report to the mall cop|Melde dich beim Wachmann|向商场保安报到|Presentati alla guardia|Доложись охраннику', { npc:TALK('Mall Cop Dave',[
      L('Mall Cop Dave','BERHENTI. Tas harus dititipkan.|HALT. All bags must be checked in.|HALT. Taschen bitte abgeben.|站住。请存包。|ALT. Le borse vanno depositate.|СТОЯТЬ. Сумки сдать в камеру хранения.'),
      L('Ryan','Pak, di luar mayat sedang jalan-jalan.|Sir, the dead are walking out there.|Draußen laufen Tote herum.|大哥，外面死人都在走路了。|Signore, là fuori camminano i morti.|Мужик, там мертвецы ходят.'),
      L('Mall Cop Dave','Dan di dalam diskon 100%. Tebak mana yang lebih berbahaya.|And in here everything is 100% off. Guess which is deadlier.|Und hier drin ist alles 100% reduziert. Rate, was gefährlicher ist.|里面可是全场零元购。猜猜哪个更危险。|E qui dentro tutto è scontato del 100%. Indovina cosa è peggio.|А тут скидка сто процентов. Угадай, что опаснее.'),
      L('Ryan','Aku butuh penguat antena.|I need an antenna booster.|Ich brauche einen Antennenverstärker.|我需要一个天线放大器。|Mi serve un amplificatore d\'antenna.|Мне нужен усилитель антенны.'),
      L('Mall Cop Dave','Lorong elektronik. Manajernya masih di sana. Dia menolak tutup toko.|Electronics aisle. The manager is still there. She refuses to close.|Elektroabteilung. Die Filialleiterin ist noch da. Sie macht nicht zu.|电器区。经理还在那儿，她死也不打烊。|Reparto elettronica. C\'è ancora la direttrice. Non vuole chiudere.|Отдел электроники. Там управляющая. Закрываться отказывается.')], 'bandage') }),
    ST('collect',3,'Kumpulkan komponen antena|Collect the antenna parts|Sammle die Antennenteile|收集天线零件|Raccogli i pezzi d\'antenna|Собери детали антенны', { item:'booster', also:[L('Dr. Laura','Pilih yang garansinya masih berlaku.|Pick the ones still under warranty.|Nimm die mit Restgarantie.|挑还在保修期内的。|Prendi quelli ancora in garanzia.|Бери те, что на гарантии.')] }),
    ST('boss',1,'Kalahkan Ratu Obral|Defeat the Clearance Queen|Besiege die Ausverkaufskönigin|击败清仓女王|Sconfiggi la Regina dei Saldi|Победи Королеву распродаж', { boss:'blackfriday', say:[
      L('The Clearance Queen','SATU PER PELANGGAN!|ONE PER CUSTOMER!|EINS PRO KUNDE!|每位顾客限购一件！|UNO PER CLIENTE!|ОДИН В РУКИ!'),
      L('Ryan','Santai, aku cuma lihat-lihat.|Relax, I\'m just browsing.|Ganz ruhig, ich schaue nur.|别激动，我就看看。|Calma, do solo un\'occhiata.|Спокойно, я только посмотрю.')] })],
  outro:[
    L('Mall Cop Dave','Toko resmi tutup. Terima kasih sudah tidak membayar.|The store is now closed. Thank you for not paying.|Der Laden ist geschlossen. Danke fürs Nichtbezahlen.|本店打烊。感谢您的不付款。|Il negozio è chiuso. Grazie per non aver pagato.|Магазин закрыт. Спасибо, что не заплатили.'),
    L('Ryan','Penguatnya dapat. Butuh listrik. Genset terdekat ada di taman hiburan.|Got the booster. Now power. The nearest generator is at the fun park.|Verstärker hab ich. Jetzt Strom: Der nächste Generator steht im Freizeitpark.|放大器到手。还缺电，最近的发电机在游乐园。|Ho l\'amplificatore. Ora la corrente: il generatore è al luna park.|Усилитель есть. Нужно питание: ближайший генератор в парке.')] },

{ title:Q('Senyum Itu Wajib|Fun Is Mandatory|Spaß ist Pflicht|必须快乐|Divertirsi è obbligatorio|Веселье обязательно'), map:'funfair', env:'merah', weather:'badai', guns:['g9','ar7'], doc:1, ride:'walk', folk:1,
  foes:['clown','clown','clown','walker','runner','bomber'],
  intro:[
    L('Dr. Laura','Taman ini milik keponakan Menteri. Dibangun dengan dana penanggulangan wabah.|This park belongs to the Minister\'s nephew. Built with outbreak relief funds.|Der Park gehört dem Neffen des Ministers. Gebaut mit Seuchenhilfsgeldern.|这乐园是部长外甥的，用防疫专款建的。|Il parco è del nipote del ministro. Costruito con i fondi anti-epidemia.|Парк принадлежит племяннику министра. Построен на деньги против эпидемии.'),
    L('Ryan','Jadi dananya benar-benar habis untuk badut.|So the money really did go to clowns.|Das Geld ging also wirklich an Clowns.|所以钱真的花在小丑身上了。|Quindi i soldi sono finiti davvero ai pagliacci.|Значит, деньги и правда ушли клоунам.')],
  stages:[
    ST('loot',1,'Ambil gergaji mesin dari panggung pesulap|Take the chainsaw from the magician\'s stage|Hol die Kettensäge von der Zauberbühne|从魔术舞台拿走电锯|Prendi la motosega dal palco del mago|Забери бензопилу со сцены фокусника', { gun:'gergaji', at:[8,24], also:[L('Command','Gergaji itu untuk atraksi membelah orang. Atraksinya gagal.|That saw was for the sawing-a-person-in-half act. The act went badly.|Die Säge war für die zersägte Jungfrau. Der Trick ging schief.|这锯子是表演大锯活人用的。表演失败了。|Era per il numero della donna segata. Finito male.|Этой пилой распиливали ассистентку. Фокус не удался.')] }),
    ST('talk',1,'Ada ibu jualan di tengah kiamat. Temui dia|A lady is selling food mid-apocalypse. Meet her|Eine Frau verkauft mitten im Weltuntergang Essen. Triff sie|末日里居然有大妈在卖饭。去见见她|Una signora vende cibo nell\'apocalisse. Incontrala|Тётушка торгует едой посреди апокалипсиса. Подойди', { npc:TALK('Auntie Marge',[
      L('Auntie Marge','Nak, kamu kurus. Duduk, makan dulu.|You look thin, dear. Sit and eat.|Du bist ja dürr. Setz dich und iss.|孩子你太瘦了，坐下先吃饭。|Sei magro, tesoro. Siediti e mangia.|Какой ты худой. Садись, поешь.'),
      L('Ryan','Bu, kita dikepung.|Ma\'am, we are surrounded.|Wir sind umzingelt.|阿姨，我们被包围了。|Signora, siamo circondati.|Тётя, мы окружены.'),
      L('Auntie Marge','Dikepung bukan alasan melewatkan makan siang. Aku sudah lolos dari seribu arisan.|Being surrounded is no reason to skip lunch. I have survived family gatherings.|Umzingelt sein ist kein Grund, das Essen auszulassen. Ich habe Familienfeiern überlebt.|被包围也不能不吃午饭。亲戚聚会我都熬过来了。|Non si salta il pranzo. Sono sopravvissuta ai pranzi di famiglia.|Это не повод пропускать обед. Я семейные застолья переживала.'),
      L('Auntie Marge','Gensetnya di bawah bianglala. Yang jaga badut. Besar. Tidak lucu.|The generators are under the Ferris wheel. A clown guards them. Big. Not funny.|Die Generatoren stehen am Riesenrad. Ein Clown bewacht sie. Groß. Nicht lustig.|发电机在摩天轮底下。有个小丑看着。很大，很不好笑。|I generatori sono sotto la ruota. Li guarda un pagliaccio. Grosso. Non fa ridere.|Генераторы под колесом обозрения. Их стережёт клоун. Огромный. Не смешной.')], 'pill') }),
    ST('gen',3,'Nyalakan tiga genset wahana|Start the three ride generators|Starte die drei Generatoren|启动三台游乐设施发电机|Avvia i tre generatori delle giostre|Запусти три генератора аттракционов', { also:[L('Auntie Marge','Kalau komidi putarnya bernyanyi, itu wajar. Kalau tertawa, lari.|If the carousel plays music, fine. If it laughs, run.|Spielt das Karussell Musik: okay. Lacht es: lauf.|旋转木马放音乐很正常，要是笑了就快跑。|Se la giostra suona, bene. Se ride, scappa.|Если карусель играет — нормально. Если смеётся — беги.')] }),
    ST('boss',1,'Kalahkan Bobo Si Badut|Defeat Bobo the Clown|Besiege Clown Bobo|击败小丑波波|Sconfiggi il pagliaccio Bobo|Победи клоуна Бобо', { boss:'bobo', say:[
      L('Bobo','KAMU TIDAK TERSENYUM! PELANGGARAN!|YOU ARE NOT SMILING! VIOLATION!|DU LÄCHELST NICHT! VERSTOSS!|你没有微笑！违规！|NON SORRIDI! INFRAZIONE!|ТЫ НЕ УЛЫБАЕШЬСЯ! НАРУШЕНИЕ!'),
      L('Ryan','Kirim dendanya ke Komando.|Send the fine to Command.|Schick das Bußgeld an die Zentrale.|罚单寄给指挥部。|Manda la multa al Comando.|Штраф шлите в штаб.')] })],
  outro:[
    L('Auntie Marge','Aku ikut. Harus ada yang memastikan kalian makan.|I\'m coming. Someone has to make sure you eat.|Ich komme mit. Einer muss aufpassen, dass ihr esst.|我跟你们走，总得有人盯着你们吃饭。|Vengo anch\'io. Qualcuno deve farvi mangiare.|Я с вами. Кто-то должен следить, чтобы вы ели.'),
    L('Dr. Laura','Listrik aman. Sekarang kita butuh kode siaran dari stasiun TV.|Power secured. Now we need the broadcast codes from the TV station.|Strom steht. Jetzt brauchen wir die Sendecodes vom Fernsehsender.|电有了。现在要去电视台拿播出密码。|Corrente ok. Ora servono i codici dalla stazione TV.|Питание есть. Теперь нужны коды вещания с телестанции.')] },

{ title:Q('Kami Sela Kiamat Ini|We Interrupt This Apocalypse|Wir unterbrechen den Weltuntergang|插播一条末日消息|Interrompiamo l\'apocalisse|Мы прерываем апокалипсис'), map:'tv', env:'malam', weather:'malam', guns:['g9','ar7'], doc:1, ride:'walk', folk:1,
  foes:['influencer','influencer','walker','runner','screamer'],
  intro:[
    L('Command','Anda menonton Berita Kebenaran Resmi. Semua aman. Jangan menoleh ke belakang.|You are watching Official Truth News. All is well. Do not look behind you.|Sie sehen die Amtliche Wahrheit. Alles ist gut. Drehen Sie sich nicht um.|您正在收看官方真相新闻。一切正常。请勿回头。|State guardando il TG Verità Ufficiale. Tutto bene. Non voltatevi.|Вы смотрите «Официальную правду». Всё хорошо. Не оборачивайтесь.'),
    L('Ryan','Rekaman itu sudah diulang tiga minggu.|That tape has been looping for three weeks.|Das Band läuft seit drei Wochen in Schleife.|这带子循环三个星期了。|Quel nastro va in loop da tre settimane.|Эту плёнку крутят уже три недели.')],
  stages:[
    ST('loot',1,'Ambil penyembur api dari gudang efek|Take the flamethrower from the effects room|Hol den Flammenwerfer aus dem Effektlager|从特效仓库拿走喷火器|Prendi il lanciafiamme dal magazzino effetti|Забери огнемёт со склада спецэффектов', { gun:'semprot', at:[9,25], also:[L('Dr. Laura','Itu properti acara memasak. Jangan tanya masakannya apa.|That is a prop from the cooking show. Don\'t ask what they cooked.|Requisit der Kochshow. Frag nicht, was es gab.|那是美食节目的道具。别问他们做了什么菜。|È del programma di cucina. Non chiedere cosa cucinavano.|Это из кулинарного шоу. Не спрашивай, что там готовили.')] }),
    ST('talk',1,'Temui anak magang yang masih bertahan|Find the intern who is still on duty|Finde den Praktikanten, der noch Dienst hat|找到还在值班的实习生|Trova lo stagista ancora in servizio|Найди стажёра, который всё ещё на посту', { npc:TALK('Intern Kevin',[
      L('Intern Kevin','Akhirnya orang hidup! Bisa tanda tangani laporan magangku?|Finally, a living person! Can you sign my internship report?|Endlich ein Lebender! Unterschreiben Sie meinen Praktikumsbericht?|总算见到活人了！能帮我签实习报告吗？|Finalmente un vivo! Mi firma la relazione di tirocinio?|Наконец-то живой! Подпишете отчёт о практике?'),
      L('Ryan','Kamu masih magang? Sekarang?|You\'re still interning? Now?|Du machst noch Praktikum? Jetzt?|你还在实习？现在？|Stai ancora facendo il tirocinio? Adesso?|Ты всё ещё на практике? Сейчас?'),
      L('Intern Kevin','Tidak digaji. Jadi secara hukum, aku dan zombie itu rekan kerja.|Unpaid. Legally speaking, the zombies and I are colleagues.|Unbezahlt. Rechtlich sind die Zombies und ich Kollegen.|无薪实习。从法律上讲，我和丧尸是同事。|Non pagato. Legalmente io e gli zombie siamo colleghi.|Без оплаты. Юридически мы с зомби коллеги.'),
      L('Intern Kevin','Kodenya dipegang penyiar. Dia tidak pernah berhenti siaran. Sesudah mati pun.|The anchor has the codes. He never stops broadcasting. Not even dead.|Die Codes hat der Moderator. Der sendet weiter. Sogar tot.|密码在主播手里。他从不停播，死了也不停。|I codici li ha il conduttore. Non smette mai, nemmeno da morto.|Коды у ведущего. Он не прекращает эфир даже мёртвым.')], 'ammo') }),
    ST('survive',60,'Bertahan selagi Kevin mencari berkasnya|Hold out while Kevin finds the file|Halte durch, während Kevin die Datei sucht|撑住，等凯文找文件|Resisti mentre Kevin cerca il file|Держись, пока Кевин ищет файл', { also:[L('Intern Kevin','Aku cari di folder "final", "final2", dan "final_beneran".|Checking folders "final", "final2" and "final_REAL".|Ich suche in „final“, „final2“ und „final_wirklich“.|我在找“最终版”“最终版2”和“打死不改版”。|Cerco in «finale», «finale2» e «finale_VERO».|Смотрю папки «финал», «финал2» и «финал_точно».')] }),
    ST('boss',1,'Rebut kode dari Penyiar Berita|Take the codes from the Anchor|Nimm dem Moderator die Codes ab|从主播手里夺取密码|Strappa i codici al conduttore|Отними коды у ведущего', { boss:'anchor', say:[
      L('Evening Anchor','BERITA UTAMA: seorang prajurit akan segera dimakan.|TOP STORY: local soldier about to be eaten.|TOPMELDUNG: Soldat wird gleich gefressen.|头条新闻：一名士兵即将被吃掉。|NOTIZIA DEL GIORNO: soldato sta per essere mangiato.|ГЛАВНАЯ НОВОСТЬ: солдата вот-вот съедят.'),
      L('Ryan','Sumbernya tidak bisa dipercaya.|Unreliable source.|Unseriöse Quelle.|消息来源不可靠。|Fonte inattendibile.|Ненадёжный источник.')] })],
  outro:[
    L('Intern Kevin','Kodenya dapat. Tapi siaran legal butuh Formulir 27-B.|Got the codes. But a legal broadcast needs Form 27-B.|Codes habe ich. Aber eine legale Sendung braucht Formular 27-B.|密码拿到了。但合法播出需要27-B表格。|Ho i codici. Ma per trasmettere serve il Modulo 27-B.|Коды есть. Но для законного эфира нужна форма 27-Б.'),
    L('Ryan','Kita membongkar kejahatan negara... dengan izin negara?|We are exposing government crimes... with a government permit?|Wir decken Staatsverbrechen auf... mit staatlicher Genehmigung?|我们要揭露政府罪行……还得政府批准？|Denunciamo i crimini dello Stato... col permesso dello Stato?|Мы разоблачаем преступления власти... с разрешения власти?'),
    L('Dr. Laura','Tanpa itu menaranya terkunci otomatis. Ya, saya juga ingin menangis.|Without it the tower locks itself. Yes, I want to cry too.|Ohne das sperrt sich der Sendemast. Ja, mir ist auch zum Heulen.|没有它发射塔会自动锁死。对，我也想哭。|Senza, la torre si blocca. Sì, viene da piangere anche a me.|Без неё вышка блокируется. Да, мне тоже хочется плакать.')] },

{ title:Q('Kementerian Berkas|Ministry of Paperwork|Aktenministerium|文书部|Ministero delle Scartoffie|Министерство бумаг'), map:'office', env:'lab', weather:'malam', guns:['g9','ar7'], doc:1, ride:'heli', folk:1,
  foes:['clerk','clerk','clerk','walker','spitter'],
  intro:[
    L('Eagle-2 Pilot','Kementerian Berkas. Satu-satunya gedung yang tidak berubah sejak kiamat.|The Ministry of Paperwork. The only building the apocalypse did not change.|Das Aktenministerium. Das einzige Gebäude, das die Apokalypse nicht verändert hat.|文书部。唯一没被末日改变的地方。|Il Ministero delle Scartoffie. L\'unico edificio che l\'apocalisse non ha cambiato.|Министерство бумаг. Единственное здание, которое апокалипсис не изменил.'),
    L('Ryan','Pegawainya juga bergerak seperti biasa.|The staff moves at the usual speed.|Die Beamten sind so schnell wie immer.|公务员的速度一如既往。|Gli impiegati hanno il solito passo.|Сотрудники двигаются с обычной скоростью.')],
  stages:[
    ST('talk',1,'Datangi loket|Go to the service counter|Geh zum Schalter|去办事窗口|Vai allo sportello|Подойди к окошку', { npc:TALK('Ms. Pemberton',[
      L('Ms. Pemberton','Nomor antrean?|Queue number?|Wartenummer?|取号了吗？|Numero?|Номер талона?'),
      L('Ryan','Tidak ada orang lain di sini.|There is literally nobody else here.|Hier ist buchstäblich niemand.|这里一个人都没有。|Non c\'è letteralmente nessuno.|Здесь вообще никого нет.'),
      L('Ms. Pemberton','Anda nomor 4.812. Sekarang melayani nomor 7.|You are number 4,812. Now serving number 7.|Sie sind Nummer 4812. Jetzt wird Nummer 7 bedient.|您是4812号。现在办理到7号。|Lei è il 4812. Stiamo servendo il 7.|Вы 4812-й. Сейчас обслуживается 7-й.'),
      L('Ms. Pemberton','Formulir 27-B butuh tiga stempel. Ambil sendiri, dan bakar siapa pun yang protes.|Form 27-B needs three stamps. Fetch them yourself, and burn anyone who argues.|Formular 27-B braucht drei Stempel. Hol sie selbst und fackel Nörgler ab.|27-B表要盖三个章。自己去拿，谁啰嗦就烧谁。|Al 27-B servono tre timbri. Recuperali, e brucia chi protesta.|Для 27-Б нужны три печати. Принесите сами, а спорщиков жгите.')], 'molotov') }),
    ST('collect',3,'Cari tiga stempel resmi|Find the three official stamps|Finde die drei Amtsstempel|找到三枚公章|Trova i tre timbri ufficiali|Найди три официальные печати', { item:'stamp', also:[L('Ms. Pemberton','Jangan sampai tertekuk. Stempelnya. Kamu boleh.|Do not bend them. The stamps. You may be bent.|Nicht knicken. Die Stempel. Dich darf man knicken.|别弄弯。我说的是章。你可以弯。|Non piegarli. I timbri. Tu puoi piegarti.|Не мять. Печати. Вас мять можно.')] }),
    ST('kill',25,'Bubarkan pegawai lembur|Disperse the overtime staff|Löse die Überstundenschicht auf|驱散加班员工|Disperdi gli straordinari|Разгони сверхурочников', { also:[L('Ryan','Sudah mati, masih absen.|Dead, and still clocking in.|Tot, aber sie stempeln noch ein.|人都死了还在打卡。|Morti, ma timbrano ancora il cartellino.|Мёртвые, а на работу ходят.')] }),
    ST('boss',1,'Kalahkan Direktur Berkas|Defeat the Director of Paperwork|Besiege den Aktendirektor|击败文书部长|Sconfiggi il Direttore delle Scartoffie|Победи директора по бумагам', { boss:'director', say:[
      L('Director','Permohonan Anda untuk tetap hidup DITOLAK.|Your request to stay alive is DENIED.|Ihr Antrag auf Weiterleben wird ABGELEHNT.|您的存活申请：驳回。|La sua richiesta di restare vivo è RESPINTA.|Ваше заявление о дальнейшей жизни ОТКЛОНЕНО.'),
      L('Ryan','Saya ajukan banding.|I would like to appeal.|Ich lege Widerspruch ein.|我要申诉。|Faccio ricorso.|Я подаю апелляцию.')] })],
  outro:[
    L('Ms. Pemberton','Disetujui. Berlaku sampai matahari terbit. Sesudah itu urus ulang.|Approved. Valid until sunrise. After that you reapply.|Genehmigt. Gültig bis Sonnenaufgang. Danach neu beantragen.|批准了。有效期到日出，过期重办。|Approvato. Valido fino all\'alba. Poi si ricomincia.|Одобрено. Действует до рассвета. Потом подавать заново.'),
    L('Ryan','Cukup. Ke pelabuhan.|Good enough. To the harbor.|Reicht. Zum Hafen.|够了。去码头。|Basta e avanza. Al porto.|Этого хватит. В порт.')] });

// ---------- bertahan tanpa akhir ----------
Object.assign(SURVIVAL, { title:Q('BERTAHAN TANPA AKHIR|ENDLESS SURVIVAL|ENDLOSES ÜBERLEBEN|无尽生存|SOPRAVVIVENZA INFINITA|БЕСКОНЕЧНОЕ ВЫЖИВАНИЕ'),
  intro:[
    L('Eagle-2 Pilot','Kabar baik: evakuasi disetujui. Kabar buruk: jadwalnya "segera".|Good news: evacuation approved. Bad news: the date says "soon".|Gute Nachricht: Evakuierung genehmigt. Schlechte: Termin „demnächst“.|好消息：撤离获批。坏消息：时间写的是“尽快”。|Buona notizia: evacuazione approvata. Cattiva: data «a breve».|Хорошая новость: эвакуацию одобрили. Плохая: срок — «скоро».'),
    L('Ryan','"Segera" versi pemerintah?|Government "soon"?|Behörden-„demnächst“?|政府口中的“尽快”？|«A breve» da ministero?|Это «скоро» по-чиновничьи?'),
    L('Eagle-2 Pilot','Bertahanlah sebisanya. Saya yang menghitung waktunya.|Last as long as you can. I\'ll keep time.|Halte durch, so lange du kannst. Ich stoppe die Zeit.|能撑多久撑多久，我给你计时。|Resisti quanto puoi. Io cronometro.|Держись сколько сможешь. Я засекаю время.')],
  stages:[ST('endless',1,'Bertahan selama mungkin|Survive as long as you can|Überlebe so lange wie möglich|能活多久活多久|Sopravvivi il più a lungo possibile|Продержись как можно дольше')] });
SURVIVAL.outro = [];

// ---------- ending absurd ----------
FINALE.c = Q('BUKA WARUNG NASI GORENG SEKARANG JUGA|OPEN A FRIED RICE STALL RIGHT NOW|SOFORT EINEN BRATREIS-STAND ERÖFFNEN|现在就开一家炒饭摊|APRIRE SUBITO UN CHIOSCO DI RISO FRITTO|НЕМЕДЛЕННО ОТКРЫТЬ ЛАРЁК С ЖАРЕНЫМ РИСОМ');
ENDINGS.absurd = { title:Q('ABSURD ENDING — Nasi Goreng Penghabisan|ABSURD ENDING — The Last Fried Rice|ABSURDES ENDE — Der letzte Bratreis|荒诞结局——最后的炒饭|FINALE ASSURDO — L\'ultimo riso fritto|АБСУРДНАЯ КОНЦОВКА — Последний жареный рис'), env:'fajar', map:'pelabuhan', squad:['Auntie Marge','Lily','Intern Kevin'], lines:[
  L('Narrator','Ryan menatap helikopter. Lalu menara. Lalu sebuah wajan.|Ryan looked at the helicopter. Then the tower. Then at a wok.|Ryan sah zum Hubschrauber. Zum Sendemast. Dann zum Wok.|瑞恩看看直升机，看看发射塔，又看看一口铁锅。|Ryan guardò l\'elicottero. Poi la torre. Poi un wok.|Райан посмотрел на вертолёт. Потом на вышку. Потом на сковороду.'),
  L('Ryan','Ben ingin buka warung. Tidak ada yang bilang harus menunggu kiamat selesai.|Ben wanted a food stall. Nobody said we had to wait for the apocalypse to end.|Ben wollte einen Imbiss. Keiner sagte, erst nach der Apokalypse.|本想开个小摊。没人说非得等末日结束。|Ben voleva un chiosco. Nessuno ha detto di aspettare la fine del mondo.|Бен хотел ларёк. Никто не говорил ждать конца апокалипсиса.'),
  L('Auntie Marge','Kecapnya jangan pelit.|Don\'t be stingy with the sweet soy sauce.|Spar nicht an der Sojasoße.|酱油别抠门。|Non lesinare la salsa di soia.|Не жалей соевого соуса.'),
  L('Narrator','Aromanya menutupi seluruh kota. Para zombie berhenti. Lalu antre.|The smell covered the city. The zombies stopped. Then they queued.|Der Duft zog durch die Stadt. Die Zombies blieben stehen. Und stellten sich an.|香味飘遍全城。丧尸停下了脚步，然后排起了队。|Il profumo invase la città. Gli zombie si fermarono. E si misero in fila.|Запах накрыл город. Зомби остановились. И встали в очередь.'),
  L('Intern Kevin','Mereka bayar pakai jam tangan. Aku digaji! Pertama kali!|They are paying with wristwatches. I\'m getting paid! First time ever!|Sie zahlen mit Armbanduhren. Ich verdiene Geld! Zum ersten Mal!|它们用手表付钱。我有工资了！人生第一次！|Pagano con orologi. Mi pagano! Prima volta in assoluto!|Они платят наручными часами. Мне платят! Впервые в жизни!'),
  L('Narrator','Seminggu kemudian zombie membentuk serikat pekerja. Tuntutan pertama: tambah kerupuk.|A week later the zombies formed a union. First demand: extra crackers.|Eine Woche später gründeten die Zombies eine Gewerkschaft. Erste Forderung: extra Cracker.|一周后丧尸成立了工会。第一项诉求：加脆片。|Una settimana dopo gli zombie fondarono un sindacato. Prima richiesta: più cracker.|Через неделю зомби создали профсоюз. Первое требование: добавить чипсов.'),
  L('General Stone','Satu porsi. Pedas. Anak saya suka yang pedas.|One portion, please. Spicy. My son liked it spicy.|Eine Portion. Scharf. Mein Sohn mochte es scharf.|来一份，要辣的。我儿子爱吃辣。|Una porzione. Piccante. A mio figlio piaceva piccante.|Одну порцию. Острую. Мой сын любил острое.'),
  L('Command','Komando mengumumkan: wabah resmi menjadi festival kuliner. Tidak ada yang perlu diselidiki.|Command announces: the outbreak is now a food festival. Nothing to investigate.|Die Zentrale erklärt: Die Seuche ist jetzt ein Food-Festival. Nichts zu untersuchen.|指挥部宣布：本次疫情现定性为美食节，无需调查。|Il Comando annuncia: l\'epidemia è ora un festival gastronomico. Nulla da indagare.|Штаб объявляет: эпидемия теперь гастрофестиваль. Расследовать нечего.'),
  L('Nina','Ayah pulang bawa nasi goreng, kan?|Daddy, you\'re bringing fried rice home, right?|Papa, du bringst doch gebratenen Reis mit?|爸爸会带炒饭回家吧？|Papà, porti a casa il riso fritto, vero?|Пап, ты ведь принесёшь жареный рис?'),
  L('Ryan','Dua bungkus, Nak. Satu untuk ulang tahunmu.|Two boxes, honey. One is your birthday cake.|Zwei Portionen, Schatz. Eine ist dein Geburtstagskuchen.|带两份，宝贝。一份当你的生日蛋糕。|Due porzioni, tesoro. Una è la tua torta.|Две порции, солнышко. Одна вместо торта.')] };
