'use strict';
/* Posisi dan ukuran tombol sentuh bisa diatur sendiri. Disimpan sebagai pecahan layar. */
const Controls = (() => {
  // terjemahan untuk menu inventaris, tombol sandbox, dan pengaturan
  [
    'Lapangan Kosong|Empty Field|Leeres Feld|空地|Campo vuoto|Пустое поле', 'Jumlah sekali pasang|Amount per tap|Anzahl pro Tipp|每次数量|Quantità per tocco|Количество за нажатие',
    'Balok|Blocks|Blöcke|方块|Blocchi|Блоки', 'Benda|Objects|Objekte|物件|Oggetti|Объекты', 'Karakter|Characters|Figuren|角色|Personaggi|Персонажи',
    'Bangunan|Buildings|Gebäude|建筑|Edifici|Постройки', 'Barang|Items|Gegenstände|道具|Strumenti|Предметы', 'Senjata|Weapons|Waffen|武器|Armi|Оружие',
    'Musuh|Enemies|Gegner|敌人|Nemici|Враги', 'Bot|Bots|Bots|机器人|Bot|Боты', 'Kuasa|Powers|Kräfte|神力|Poteri|Силы', 'Atur|Options|Optionen|设置|Opzioni|Настройки',
    'Inventaris|Inventory|Inventar|物品栏|Inventario|Инвентарь', 'Cuaca|Weather|Wetter|天气|Meteo|Погода', 'Langit|Sky|Himmel|天空|Cielo|Небо',
    'Langit merah|Red sky|Roter Himmel|红色天空|Cielo rosso|Красное небо', 'Fajar|Dawn|Morgendämmerung|黎明|Alba|Рассвет', 'Gelap gulita|Pitch black|Stockfinster|漆黑|Buio pesto|Кромешная тьма',
    'Makhluk khusus muncul|Special monsters|Spezialmonster|特殊怪物|Mostri speciali|Особые монстры',
    'Hapus semua bangunan|Delete all buildings|Alle Bauten löschen|清除所有建筑|Elimina le costruzioni|Снести все постройки',
    'Atur tombol & sensitivitas|Buttons & sensitivity|Tasten & Empfindlichkeit|按键与灵敏度|Tasti e sensibilità|Кнопки и чувствительность',
    '{0} dipilih. Tekan PASANG.|{0} selected. Press PLACE.|{0} gewählt. SETZEN drücken.|已选择{0}。按“放置”。|{0} selezionato. Premi PIAZZA.|Выбрано: {0}. Нажмите СТАВИТЬ.',
    'Sensitivitas lihat|Look sensitivity|Blick-Empfindlichkeit|视角灵敏度|Sensibilità visuale|Чувствительность обзора',
    'Sensitivitas saat membidik|Aim sensitivity|Ziel-Empfindlichkeit|瞄准灵敏度|Sensibilità mira|Чувствительность прицела',
    'Atur posisi & ukuran tombol|Move & resize buttons|Tasten verschieben & skalieren|调整按键位置和大小|Sposta e ridimensiona i tasti|Расположение и размер кнопок',
    'PASANG|PLACE|SETZEN|放置|PIAZZA|СТАВИТЬ', 'HANCUR|BREAK|ABRISS|拆除|ROMPI|ЛОМАТЬ', 'HANTU|GHOST|GEIST|幽灵|FANTASMA|ПРИЗРАК', 'PETIR|SMITE|BLITZ|神雷|FULMINE|МОЛНИЯ',
    'BEKU|FREEZE|FROST|冻结|GELA|СТОП', 'RASUKI|POSSESS|ÜBERNEHMEN|附身|POSSIEDI|ВСЕЛИТЬСЯ', 'PERINTAH|ORDER|BEFEHL|指挥|ORDINA|ПРИКАЗ',
    'NAIK|UP|HOCH|上升|SU|ВВЕРХ', 'TURUN|DOWN|RUNTER|下降|GIÙ|ВНИЗ', 'KELUAR|LEAVE|RAUS|离开|ESCI|ВЫЙТИ', 'MANUSIA|BODY|KÖRPER|肉身|CORPO|ТЕЛО',
    'Dia tidak bisa mati. Jangan belakangi dia!|She cannot die. Don\'t turn your back!|Sie kann nicht sterben. Dreh ihr nicht den Rücken zu!|她杀不死。别背对她！|Non può morire. Non voltarle le spalle!|Она не может умереть. Не поворачивайтесь спиной!',
  ].forEach(Q);
  const all = () => [...document.querySelectorAll('#touch .t'), document.getElementById('stick')];
  const id = el => el.dataset.k || el.id;
  const saved = () => Store.data.layout || (Store.data.layout = {});
  function apply() {
    for (const el of all()) {
      const L = saved()[id(el)];
      Object.assign(el.style, L ? { left:L.x*100 + '%', top:L.y*100 + '%', right:'auto', bottom:'auto', translate:'-50% -50%', scale:String(L.s) }
        : { left:'', top:'', right:'', bottom:'', translate:'', scale:'' });
    }
  }
  const MODES = { normal:['survival'], sandbox:['survival','sandbox'], ghost:['survival','sandbox','ghost'], zombie:['zombie'] };
  const CLASSES = ['survival','sandbox','ghost','vessel','zombie','unarmed'];
  const NAMES = () => ({ normal:T(...Q('Set: Biasa|Set: Normal|Belegung: Normal|布局：普通|Schema: Normale|Раскладка: обычная')), sandbox:'Set: Sandbox', ghost:T(...Q('Set: Hantu|Set: Ghost|Belegung: Geist|布局：幽灵|Schema: Fantasma|Раскладка: призрак')), zombie:'Set: Zombie' });

  function edit(mode, done) {
    const body = document.body, hud = document.getElementById('hud'), box = document.getElementById('edit'), screen = document.getElementById('screen');
    const before = [...CLASSES, 'touch'].filter(c => body.classList.contains(c));
    let pick = null, drag = null;
    const setMode = m => { mode = m; CLASSES.forEach(c => body.classList.toggle(c, MODES[m].includes(c))); select(null); apply(); };
    const select = el => { pick?.classList.remove('pick'); pick = el; el?.classList.add('pick'); };
    // posisi sekarang dalam pecahan layar, dipakai saat pertama kali tombol disentuh
    const current = el => saved()[id(el)] || (r => ({ x:(r.left + r.width/2)/innerWidth, y:(r.top + r.height/2)/innerHeight, s:1 }))(el.getBoundingClientRect());
    function down(e) {
      const el = e.target.closest?.('.t,#stick'); if (!el) return;
      e.preventDefault(); select(el); const L = current(el);
      drag = { el, L, dx:L.x*innerWidth - e.clientX, dy:L.y*innerHeight - e.clientY, pointer:e.pointerId };
      el.setPointerCapture?.(e.pointerId);
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.pointer) return;
      drag.L.x = Math.max(.03, Math.min(.97, (e.clientX + drag.dx)/innerWidth)); drag.L.y = Math.max(.05, Math.min(.95, (e.clientY + drag.dy)/innerHeight));
      saved()[id(drag.el)] = drag.L; apply();
    }
    const up = () => { if (drag) { Store.save(); drag = null; } };
    function size(k) {
      if (!pick) return; const L = current(pick); L.s = Math.round(Math.max(.6, Math.min(2, L.s + k))*10)/10;
      saved()[id(pick)] = L; Store.save(); apply();
    }
    function close() {
      removeEventListener('pointerdown', down, true); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      select(null); box.classList.add('hidden'); hud.classList.add('hidden');
      CLASSES.concat('touch', 'editing').forEach(c => body.classList.toggle(c, before.includes(c)));
      screen.classList.remove('hidden'); done();
    }
    function bar() {
      box.innerHTML = '<div class="bar"></div><p></p>';
      box.querySelector('p').textContent = T(...Q('Geser tombol untuk memindahkan. Ketuk satu tombol lalu atur ukurannya.|Drag a button to move it. Tap one, then change its size.|Taste ziehen zum Verschieben. Antippen, dann Größe ändern.|拖动按钮可移动位置。点选后可调整大小。|Trascina per spostare. Tocca un tasto e cambia la dimensione.|Перетащите кнопку. Коснитесь и измените размер.'));
      for (const [label, fn] of [
        [NAMES()[mode], () => { const k = Object.keys(MODES); setMode(k[(k.indexOf(mode) + 1) % k.length]); bar(); }],
        ['−', () => size(-.1)], ['+', () => size(.1)],
        [T(...Q('Atur ulang|Reset|Zurücksetzen|重置|Ripristina|Сбросить')), () => { Store.data.layout = {}; Store.save(); select(null); apply(); }],
        [T(...Q('Selesai|Done|Fertig|完成|Fatto|Готово')), close]]) {
        const b = document.createElement('button'); b.textContent = label; b.onclick = fn; box.firstChild.appendChild(b);
      }
    }
    screen.classList.add('hidden'); box.classList.remove('hidden'); hud.classList.remove('hidden'); body.classList.add('editing', 'touch');
    bar(); setMode(mode);
    addEventListener('pointerdown', down, true); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  return { apply, edit };
})();
