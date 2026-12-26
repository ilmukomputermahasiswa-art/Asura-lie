'use strict';
/* Sandbox ala Minecraft: pasang/hancurkan balok, bangunan, benda, dan makhluk; mode hantu (dewa) dan merasuki bot.
   G = jembatan ke game.js (keadaan permainan dan fungsi-fungsinya). */
const Sandbox = (() => {
  const MAX = { blocks:5000, props:600, units:500 };
  const N = (id, en, de, zh, it, ru) => { LANG[en] = [de, zh, it, ru]; return [id, en]; };
  const B = (name, tex, col, icon) => ({ name, tex, col, icon });
  const BLOCKS = {
    wood:      B(N('Kayu','Wood','Holz','木板','Legno','Дерево'), 'planks', [.95,.75,.5], 'wood'),
    brick:     B(N('Bata','Brick','Ziegel','砖块','Mattone','Кирпич'), 'brick', [1,.75,.68], 'brick'),
    concrete:  B(N('Beton','Concrete','Beton','混凝土','Cemento','Бетон'), 'concrete', [.8,.8,.8], 'stone'),
    metal:     B(N('Besi','Metal','Metall','金属','Metallo','Металл'), 'metal', [.75,.82,.9], 'metal'),
    grass:     B(N('Rumput','Grass','Gras','草方块','Erba','Трава'), 'grass', [.62,.85,.45], 'grass'),
    dirt:      B(N('Tanah','Dirt','Erde','泥土','Terra','Земля'), 'dirt', [.75,.55,.38], 'dirt'),
    thatch:    B(N('Jerami','Thatch','Stroh','茅草','Paglia','Солома'), 'thatch', [1,.85,.45], 'sand'),
    container: B(N('Kontainer','Container','Container','集装箱','Container','Контейнер'), 'container', [.35,.55,.85], 'container'),
    hedge:     B(N('Semak tembus','Leaves','Laub','树叶','Foglie','Листва'), 'leaves', [.6,.9,.6], 'tree'),
    hazard:    B(N('Garis bahaya','Hazard','Warnblock','警示块','Pericolo','Опасность'), 'hazard', [1,.9,.3], 'hazard'),
    glow:      B(N('Lampu','Lantern','Leuchtblock','灯块','Lampada','Фонарь'), 'energy', [1,.9,.5], 'glow'),
    tnt:       B(N('Peledak (tembak!)','TNT (shoot it!)','TNT (beschießen!)','炸药（开枪引爆）','TNT (sparale!)','Динамит (стреляй!)'), 'crate', [1,.22,.18], 'tnt'),
  };
  const P = () => World.props;
  const PROPS = {
    barrel: { name:N('Tong','Barrel','Fass','油桶','Barile','Бочка'), icon:'barrel', make:(x, z) => P().barrel(x, z) },
    crate:  { name:N('Peti','Crate','Kiste','木箱','Cassa','Ящик'), icon:'crate', make:(x, z) => P().crate(x, z, 1.2) },
    bags:   { name:N('Karung pasir','Sandbags','Sandsäcke','沙袋','Sacchi di sabbia','Мешки с песком'), icon:'bags', make:(x, z, t) => P().bags(x, z, t & 1) },
    car:    { name:N('Mobil','Car','Auto','汽车','Auto','Машина'), icon:'car', make:(x, z, t) => P().car(x, z, t & 1, [[.7,.15,.1],[.15,.35,.7],[.85,.75,.2],[.2,.5,.25]][t % 4]) },
    wreck:  { name:N('Mobil terbakar','Burning car','Brennendes Auto','燃烧的汽车','Auto in fiamme','Горящая машина'), icon:'flame', make:(x, z, t) => P().burncar(x, z, t & 1) },
    fire:   { name:N('Tong api','Fire barrel','Feuertonne','火桶','Barile infuocato','Бочка с огнём'), icon:'flame', make:(x, z) => P().fire(x, z) },
    lamp:   { name:N('Tiang lampu','Street lamp','Laterne','路灯','Lampione','Фонарный столб'), icon:'lamp', make:(x, z) => P().lamp(x, z, [1,.95,.75], 12) },
    tree:   { name:N('Pohon','Tree','Baum','树','Albero','Дерево (растение)'), icon:'tree', make:(x, z, t) => P().tree(x, z, !(t & 1)) },
    tent:   { name:N('Tenda sirkus','Circus tent','Zirkuszelt','马戏帐篷','Tendone','Шатёр'), icon:'tent', make:(x, z) => P().tent(x, z, [.9,.2,.2], [.95,.95,.9]) },
    balloon:{ name:N('Balon','Balloons','Ballons','气球','Palloncini','Шарики'), icon:'balloon', make:(x, z) => P().balloons(x, z) },
    shelf:  { name:N('Rak toko','Shop shelf','Regal','货架','Scaffale','Стеллаж'), icon:'shelf', make:(x, z, t) => P().shelf(x, z, t & 1, [[.9,.3,.2],[.2,.6,.9],[.95,.8,.2]]) },
    desk:   { name:N('Meja kantor','Office desk','Schreibtisch','办公桌','Scrivania','Офисный стол'), icon:'desk', make:(x, z, t) => P().desk(x, z, t & 1) },
  };
  // bangunan jadi: daftar [dx, dy, dz, balok]; dz = menjauh dari pemain
  const ring = (w, d, h, type, door) => { const out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let z = 0; z < d; z++)
    if ((x === 0 || z === 0 || x === w-1 || z === d-1) && !(door && z === 0 && Math.abs(x - (w >> 1)) < 1 && y < 2)) out.push([x - (w >> 1), y, z, type]); return out; };
  const slab = (w, d, y, type, z0 = 0) => { const out = []; for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) out.push([x - (w >> 1), y, z + z0, type]); return out; };
  const STRUCTS = {
    house:  { name:N('Rumah','House','Haus','房子','Casa','Дом'), icon:'house', list:() => [...ring(5, 5, 3, 'brick', 1), ...slab(5, 5, 3, 'wood'), ...slab(3, 3, 4, 'thatch', 1), [0, 3, 2, 'glow']] },
    tower:  { name:N('Menara','Tower','Turm','塔楼','Torre','Башня'), icon:'tower', list:() => [...ring(3, 3, 4, 'concrete', 1), ...slab(5, 5, 4, 'wood', -1), ...[-2,2].flatMap(x => [[x,5,-1,'metal'], [x,5,3,'metal']]),
      // tangga di sisi kanan: lompat satu per satu
      [2,0,0,'wood'], [2,0,1,'wood'], [2,1,1,'wood'], [2,0,2,'wood'], [2,1,2,'wood'], [2,2,2,'wood']] },
    wall:   { name:N('Tembok benteng','Fort wall','Festungsmauer','城墙','Muro','Крепостная стена'), icon:'wall', list:() => Array.from({ length:9 }, (_, i) => [[i-4,0,0,'concrete'], [i-4,1,0,'concrete'], ...(i % 2 ? [] : [[i-4,2,0,'concrete']])]).flat() },
    bunker: { name:N('Bunker','Bunker','Bunker','掩体','Bunker','Бункер'), icon:'bunker', list:() => [...ring(5, 4, 1, 'concrete', 0).filter(b => !(b[2] === 0 && b[0] === 0)), ...ring(5, 4, 1, 'metal', 0).filter(b => b[2] === 3).map(b => [b[0], 2, b[2], b[3]]), ...slab(5, 4, 3, 'metal').filter(b => b[2] > 1)] },
    stairs: { name:N('Tangga','Stairs','Treppe','楼梯','Scale','Лестница'), icon:'stairs', list:() => Array.from({ length:5 }, (_, i) => Array.from({ length:i+1 }, (_, y) => [0, y, i, 'wood'])).flat() },
    tntpile:{ name:N('Tumpukan peledak','TNT pile','TNT-Stapel','炸药堆','Mucchio di TNT','Штабель динамита'), icon:'tnt', list:() => [...slab(3, 3, 0, 'tnt'), ...slab(1, 1, 1, 'tnt', 1)] },
  };
  const ITEMS_ = {
    ammo:    { name:N('Amunisi','Ammo','Munition','弹药','Munizioni','Патроны'), icon:'ammo' },
    bandage: { name:N('Perban','Bandage','Verband','绷带','Benda','Бинт'), icon:'bandage' },
    pill:    { name:N('Painkiller','Painkiller','Schmerzmittel','止痛药','Antidolorifico','Обезболивающее'), icon:'pill' },
    battery: { name:N('Baterai kamera','Camera battery','Kamera-Akku','相机电池','Batteria','Батарея'), icon:'nv' },
  };
  const TOOLS = {
    smite:  { name:N('Petir dewa','Divine strike','Götterblitz','神之雷击','Fulmine divino','Кара небесная'), icon:'zap' },
    freeze: { name:N('Bekukan musuh','Freeze enemies','Feinde einfrieren','冻结敌人','Congela i nemici','Заморозить врагов'), icon:'freeze' },
    possess:{ name:N('Rasuki bot','Possess a bot','Bot übernehmen','附身机器人','Possiedi un bot','Вселиться в бота'), icon:'body' },
    order:  { name:N('Perintah bot','Order the bots','Bots befehligen','指挥机器人','Comanda i bot','Приказать ботам'), icon:'order' },
    revive: { name:N('Hidupkan semua bot','Revive all bots','Alle Bots wiederbeleben','复活所有机器人','Rianima tutti i bot','Воскресить всех ботов'), icon:'heart' },
    purge:  { name:N('Musnahkan musuh','Wipe out enemies','Feinde auslöschen','消灭敌人','Annienta i nemici','Уничтожить врагов'), icon:'skull' },
    nobots: { name:N('Pulangkan semua bot','Dismiss all bots','Alle Bots entlassen','遣散所有机器人','Congeda tutti i bot','Распустить ботов'), icon:'trash' },
    demolish:{ name:N('Hapus semua bangunan','Delete all buildings','Alle Bauten löschen','清除所有建筑','Elimina le costruzioni','Снести все постройки'), icon:'trash' },
  };
  const ORDERS = { follow:N('Bot: ikut aku','Bots: follow me','Bots: folgt mir','机器人：跟着我','Bot: seguitemi','Боты: за мной'), here:N('Bot: ke titik bidik','Bots: go there','Bots: dorthin','机器人：去那里','Bot: andate lì','Боты: туда'), hold:N('Bot: tahan posisi','Bots: hold position','Bots: Stellung halten','机器人：原地坚守','Bot: restate lì','Боты: держать позицию') };
  const say = {
    full: N('Sudah mencapai batas demi HP-mu.','Limit reached, for your phone\'s sake.','Grenze erreicht – deinem Handy zuliebe.','已达上限（为了你的手机）。','Limite raggiunto, per il bene del telefono.','Предел достигнут — пожалейте телефон.'),
    nobot: N('Bidik sebuah bot dulu.','Aim at a bot first.','Ziel erst auf einen Bot.','请先瞄准一个机器人。','Prima mira a un bot.','Сначала наведитесь на бота.'),
    possess: N('Kamu merasuki {0}. Tombol hantu untuk keluar.','You are now {0}. Ghost button to leave.','Du bist jetzt {0}. Geist-Taste zum Verlassen.','你附身到了{0}。按幽灵键离开。','Ora sei {0}. Tasto fantasma per uscire.','Вы вселились в {0}. Кнопка призрака — выйти.'),
    vessel: N('{0} tumbang. Arwahmu keluar.','{0} fell. Your spirit slips out.','{0} ist gefallen. Dein Geist entweicht.','{0}倒下了，你的灵魂飘了出来。','{0} è caduto. Il tuo spirito esce.','{0} пал. Ваш дух вышел.'),
    ghost: N('MODE HANTU: terbang, tembus tembok, tak terlihat.','GHOST MODE: fly, pass through walls, unseen.','GEISTMODUS: fliegen, durch Wände, unsichtbar.','幽灵模式：飞行、穿墙、隐身。','MODALITÀ FANTASMA: vola, attraversa i muri, invisibile.','РЕЖИМ ПРИЗРАКА: полёт, сквозь стены, невидимость.'),
    body: N('Kembali jadi manusia.','Back in the flesh.','Wieder aus Fleisch und Blut.','回到肉身。','Di nuovo in carne e ossa.','Снова во плоти.'),
    frozen: N('Semua musuh beku.','All enemies frozen.','Alle Feinde eingefroren.','敌人全部冻结。','Nemici congelati.','Все враги заморожены.'),
    thaw: N('Waktu berjalan lagi.','Time moves again.','Die Zeit läuft wieder.','时间重新流动。','Il tempo riparte.','Время снова идёт.'),
  };

  let G, map = '', voxels = new Map(), props = [], target = null, held = { place:0, brk:0 }, timer = 0, dirty = false;
  let hand = { cat:'blok', id:'wood' }, recent = [{ cat:'blok', id:'wood' }], qty = 1;
  const S = () => G.S;
  const key = (i, j, k) => i + ',' + j + ',' + k;
  const cx = i => i - 39.5;
  const cell = v => Math.floor(v + 40);

  // ---------- simpan & bangun ----------
  function begin(bridge) {
    G = bridge; map = S().map; held.place = held.brk = 0; target = null;
    const save = Store.data.build?.[map] || {};
    voxels = new Map(Object.entries(save.b || {}).filter(([, t]) => BLOCKS[t]));
    props = (save.p || []).filter(q => PROPS[q[0]]);
    rebuild();
    Object.assign(S(), { ghost:false, freeze:false, order:'follow', vessel:null });
  }
  function persist() {
    const all = Store.data.build || (Store.data.build = {});
    all[map] = { b:Object.fromEntries(voxels), p:props }; Store.save();
  }
  function rebuild() {
    dirty = false;
    World.build(() => {
      const cols = new Map();
      for (const [k, type] of voxels) {
        const [i, j, l] = k.split(',').map(Number), t = BLOCKS[type], x = cx(i), z = cx(l);
        // sisi yang menempel balok lain tidak perlu digambar (daun tembus pandang tidak menutupi)
        const hidden = (a, b, c) => { const n = voxels.get(key(a, b, c)); return n && n !== 'hedge'; };
        const hide = (hidden(i, j, l+1) ? 1 : 0) | (hidden(i, j, l-1) ? 2 : 0) | (hidden(i+1, j, l) ? 4 : 0) | (hidden(i-1, j, l) ? 8 : 0) | (hidden(i, j+1, l) ? 16 : 0) | (j === 0 || hidden(i, j-1, l) ? 32 : 0);
        R.box(x, j + .5, z, 1, 1, 1, t.col, TX[t.tex], type === 'glow' ? .9 : 0, { hide });
        if (type === 'tnt' && !(hide & 1)) R.box(x, j + .5, z + .502, .6, .24, .01, [1,.95,.85], 0, .5);
        if (type === 'glow') World.addLight({ x, y:j + .5, z, r:7, c:[1.1,.85,.45] });
        (cols.get(i + ',' + l) || cols.set(i + ',' + l, []).get(i + ',' + l)).push(j);
      }
      // balok yang bertumpuk rapat jadi satu penghalang
      for (const [k, ys] of cols) {
        const [i, l] = k.split(',').map(Number); ys.sort((a, b) => a - b);
        for (let a = 0, b = 0; a < ys.length; a = b) { for (b = a + 1; b < ys.length && ys[b] === ys[b-1] + 1; b++); World.add(cx(i), cx(l), 1, 1, ys[b-1] + 1, ys[a]); }
      }
      props.forEach((q, n) => {
        const [type, i, l, turn] = q; World.reseed(i*131 + l*17 + turn);
        const from = World.mark(); PROPS[type].make(cx(i), cx(l), turn); World.tag(from, n);
      });
    });
  }

  // ---------- bidikan ----------
  const eyeY = () => { const p = S().p; return 1.65 + p.y - (p.crouch && !S().ghost ? .55 : 0); };
  const dirOf = () => { const p = S().p; return [-Math.sin(p.yaw)*Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw)*Math.cos(p.pitch)]; };
  function aim() {
    const p = S().p, [dx, dy, dz] = dirOf(), ey = eyeY(), reach = S().ghost ? 32 : 7;
    let prev = null;
    for (let t = .5; t < reach; t += .07) {
      const x = p.x + dx*t, y = ey + dy*t, z = p.z + dz*t, i = cell(x), j = Math.floor(y), l = cell(z);
      if (y <= 0) return { place:{ i, j:0, l }, hit:null, t, x, y:0, z };
      if (Math.abs(x) > 40 || Math.abs(z) > 40) break;
      if (voxels.has(key(i, j, l))) return { place:prev, hit:{ block:key(i, j, l) }, t, x, y, z };
      const s = World.solidAt(x, y, z);
      if (s) return { place:prev, hit:s.prop !== undefined ? { prop:s.prop } : { world:1 }, t, x, y, z };
      prev = { i, j, l };
    }
    // tidak menunjuk apa pun: taruh di depan mata (hantu boleh di udara)
    const t = S().ghost ? 6 : 3, x = p.x + dx*t, z = p.z + dz*t, y = S().ghost ? Math.max(0, ey + dy*t) : 0;
    return { place:{ i:cell(x), j:Math.max(0, Math.floor(y)), l:cell(z) }, hit:null, t:reach, x, y, z };
  }
  // makhluk atau barang yang sedang dibidik
  function aimed(list, height, wide = .7) {
    const p = S().p, [dx, dy, dz] = dirOf(), ey = eyeY(); let best = null, bt = (target?.hit ? target.t + .8 : 40);
    for (const o of list) {
      const h = dx*dx + dz*dz || 1e-6, t = ((o.x - p.x)*dx + (o.z - p.z)*dz)/h;
      if (t < .3 || t > bt) continue;
      const y = ey + dy*t;
      if (Math.hypot(p.x + dx*t - o.x, p.z + dz*t - o.z) < wide && y > -.4 && y < height) { bt = t; best = o; }
    }
    return best;
  }

  // ---------- pasang & hancurkan ----------
  const units = () => S().zombies.length + S().chasers.length + S().bots.length + S().npcs.length;
  const spotAt = t => { const q = { x:Math.max(-39, Math.min(39, t.x)), z:Math.max(-39, Math.min(39, t.z)) }; return World.blocked(q.x, q.z, .35) ? World.free(q.x, q.z) : q; };
  function inBody(i, j, l) {
    const s = S(), p = s.p; if (s.ghost) return false;
    return Math.abs(p.x - cx(i)) < .8 && Math.abs(p.z - cx(l)) < .8 && j + 1 > p.y + .05 && j < p.y + 1.7;
  }
  function setBlock(i, j, l, type) {
    if (i < 0 || l < 0 || i > 79 || l > 79 || j < 0 || j > 24 || inBody(i, j, l)) return false;
    if (voxels.size >= MAX.blocks && !voxels.has(key(i, j, l))) { G.toast(T(...say.full)); return false; }
    voxels.set(key(i, j, l), type); return true;
  }
  function place() {
    const s = S(), t = target = aim(), c = t.place, h = hand, p = s.p;
    if (h.cat === 'blok') { if (c && setBlock(c.i, c.j, c.l, h.id)) { dirty = true; SFX.thud(); } return; }
    if (h.cat === 'struktur') {
      if (!c) return;
      // bangunan menghadap ke arah pandangan, dibulatkan ke 90 derajat
      const q = (Math.round(p.yaw/(Math.PI/2)) % 4 + 4) % 4, [fx, fz] = [[0,-1],[-1,0],[0,1],[1,0]][q];
      for (const [x, y, z, type] of STRUCTS[h.id].list()) setBlock(c.i - x*fz + z*fx, y, c.l + x*fx + z*fz, type);
      dirty = true; SFX.power(); return;
    }
    if (h.cat === 'benda') {
      if (!c) return;
      if (props.length >= MAX.props) return G.toast(T(...say.full));
      if (Math.hypot(cx(c.i) - p.x, cx(c.l) - p.z) < 1.6 && !s.ghost) return;
      const turn = (Math.round(p.yaw/(Math.PI/2)) % 4 + 4) % 4;
      props.push([h.id, c.i, c.l, turn]); dirty = true; SFX.thud(); return;
    }
    const at = spotAt(t);
    if (h.cat === 'barang') {
      const thing = { kind:h.id, x:at.x, z:at.z };
      if (h.id === 'battery') s.supplies.push(thing); else s.drops.push({ ...thing, t:1e9 });
      SFX.buy(); return;
    }
    const around = i => i ? { x:at.x + Math.cos(i*2.4)*Math.sqrt(i)*.8, z:at.z + Math.sin(i*2.4)*Math.sqrt(i)*.8 } : at;
    const room = Math.max(0, MAX.units - units()), n = Math.min(qty, room);
    if (!room) return G.toast(T(...say.full));
    for (let i = 0; i < n; i++) {
      const q = spotAt(around(i));
      if (h.cat === 'zombie') { if (ZTYPES[h.id].boss || h.id === 'boss') s.boss = G.spawn(h.id, q); else G.spawn(h.id, q); }
      else if (h.cat === 'monster') G.summon(h.id, q);
      else if (h.cat === 'bot') {
        const b = G.addBot(h.id); if (!b) break;
        Object.assign(b, q, { post:{ ...q }, yaw:p.yaw });
      } else if (h.cat === 'warga') s.npcs.push(G.folk(q.x, q.z, s.npcs.length));
    }
    SFX.buy();
  }
  function destroy() {
    const s = S(), t = target = aim();
    // makhluk dan barang lebih dulu, baru balok
    const foe = aimed(G.foes(), 2.4), bot = !foe && aimed(s.bots, 2), npc = !foe && !bot && aimed(s.npcs, 2), item = !foe && !bot && !npc && aimed([...s.drops, ...s.supplies], 1.2);
    const gone = foe || bot || npc || item;
    if (gone) {
      for (const k of ['zombies','chasers','bots','npcs','drops','supplies']) if (s[k].includes(gone)) s[k] = s[k].filter(o => o !== gone);
      if (gone === s.boss) s.boss = null; if (s.bite?.z === gone) s.bite = null;
      G.burst(gone.x, 1.2, gone.z, [.7,.9,1], 14, 4); SFX.glass(); return;
    }
    if (t.hit?.block) { const [i, j, l] = t.hit.block.split(',').map(Number); voxels.delete(t.hit.block); G.burst(cx(i), j + .5, cx(l), [.7,.6,.45], 10, 3); dirty = true; SFX.thud(); }
    else if (t.hit?.prop !== undefined) { const q = props[t.hit.prop]; props.splice(t.hit.prop, 1); if (q) G.burst(cx(q[1]), 1, cx(q[2]), [.7,.6,.45], 14, 4); dirty = true; SFX.thud(); }
  }
  // ledakan menghancurkan balok di sekitarnya; peledak saling menyulut
  function blast(x, z, radius, y = 1) {
    if (!G?.S?.sand) return;
    const r = radius*.55, chain = [];
    for (const [k, type] of voxels) {
      const [i, j, l] = k.split(',').map(Number);
      if (Math.hypot(cx(i) - x, j + .5 - y, cx(l) - z) > r) continue;
      voxels.delete(k); dirty = true;
      if (type === 'tnt') chain.push([cx(i), j + .5, cx(l)]);
    }
    for (const c of chain) S().fuses.push({ x:c[0], y:c[1], z:c[2], t:.12 + Math.random()*.25 });
  }
  // peluru yang menghantam balok peledak
  function shotAt(x, y, z) {
    const k = key(cell(x), Math.floor(y), cell(z));
    if (voxels.get(k) !== 'tnt') return;
    voxels.delete(k); dirty = true; S().fuses.push({ x:cx(cell(x)), y:Math.floor(y) + .5, z:cx(cell(z)), t:.05 });
  }

  // ---------- kuasa dewa ----------
  function tool(id) {
    const s = S(), p = s.p;
    if (id === 'smite') {
      const t = aim(), foe = aimed(G.foes(), 2.4, 1), at = foe || t;
      s.beams.push({ a:[at.x + 1, 18, at.z - .5], b:[at.x, .2, at.z], w:.22, c:[.75,.85,1], life:.22 });
      s.beams.push({ a:[at.x - .6, 9, at.z + .4], b:[at.x, .2, at.z], w:.1, c:[1,1,1], life:.16 });
      G.explode(at.x, at.z, 6, 5000, 0, at === t ? t.y : 1); SFX.thunder(1); s.flash = .5;
    }
    if (id === 'freeze') { s.freeze = !s.freeze; G.toast(T(...(s.freeze ? say.frozen : say.thaw))); SFX.power(); }
    if (id === 'order') {
      const keys = Object.keys(ORDERS), next = keys[(keys.indexOf(s.order) + 1) % keys.length];
      command(next);
    }
    if (id === 'possess') possess(aimed(s.bots, 2.2, 1.1));
    if (id === 'revive') { for (const b of s.bots) { b.down = 0; b.fall = undefined; b.hp = b.max; } p.hp = p.max; p.bleed = false; SFX.jackpot(2); }
    if (id === 'purge') { s.zombies = []; s.chasers = []; s.pools = []; s.rings = []; s.spits = []; s.boss = null; s.bite = null; SFX.boom(1); s.flash = .6; }
    if (id === 'nobots') s.bots = [];
    if (id === 'demolish') { voxels.clear(); props = []; dirty = true; SFX.boom(1); }
  }
  function command(order) {
    const s = S(); s.order = order;
    const t = order === 'here' ? spotAt(aim()) : null;
    s.bots.forEach((b, i) => { const r = Math.sqrt(i)*1.1, a = i*2.4; b.post = t ? spotAt({ x:t.x + Math.cos(a)*r, z:t.z + Math.sin(a)*r }) : { x:b.x, z:b.z }; });
    G.toast(T(...ORDERS[order])); SFX.tick();
  }

  // ---------- merasuki bot ----------
  function possess(b) {
    const s = S(), p = s.p;
    if (!b || s.vessel) return b ? null : G.toast(T(...say.nobot));
    if (b.down > 0) return G.toast(T(...say.nobot));
    const B = G.BOTS[b.id];
    s.vessel = { bot:b, guns:p.guns, cur:p.cur, hp:p.hp, max:p.max };
    s.bots = s.bots.filter(o => o !== b);
    Object.assign(p, { x:b.x, z:b.z, y:0, vy:0, yaw:b.yaw + Math.PI, pitch:0, guns:[G.gun(B.gun), G.fists()], cur:0, max:B.hp, hp:Math.max(20, b.hp), reloading:0, cool:.4, burst:0, bleed:false, healing:null, crouch:false });
    s.ghost = false; s.fade = .7; SFX.power(); G.toast(T(say.possess[0], say.possess[1], nameOf(b.name)));
  }
  function release(dead) {
    const s = S(), p = s.p, v = s.vessel; if (!v) return;
    const b = v.bot;
    Object.assign(b, { x:p.x, z:p.z, yaw:p.yaw + Math.PI, hp:dead ? 0 : p.hp, down:dead ? 14 : 0, fall:dead ? 0 : undefined, post:{ x:p.x, z:p.z }, tgt:null });
    s.bots.push(b);
    Object.assign(p, { guns:v.guns, cur:v.cur, hp:v.hp, max:v.max, reloading:0, cool:.3, burst:0, bleed:false });
    s.vessel = null; s.ghost = true; s.bite = null; s.fade = .7; p.y = Math.max(p.y, .6);
    if (dead) G.toast(T(say.vessel[0], say.vessel[1], nameOf(b.name)));
  }
  function ghost() {
    const s = S(), p = s.p;
    if (s.vessel) return release(false);
    s.ghost = !s.ghost; s.bite = null; p.vy = 0; p.healing = null; p.hidden = null;
    if (!s.ghost) {
      p.y = Math.max(0, p.y);
      // jangan sampai terjebak di dalam tembok
      if (World.blocked(p.x, p.z, .4, p.y + .55)) { const q = World.free(p.x, p.z); p.x = q.x; p.z = q.z; p.y = 0; }
    } else p.y += .5;
    SFX.stinger(); G.toast(T(...(s.ghost ? say.ghost : say.body)));
  }
  function fly(dt, mx, mz, up, down) {
    const p = S().p, v = G.input.sprint ? 18 : 8, [dx, dy, dz] = dirOf();
    p.x = Math.max(-39.4, Math.min(39.4, p.x + (Math.cos(p.yaw)*mx + dx*mz)*v*dt));
    p.z = Math.max(-39.4, Math.min(39.4, p.z + (-Math.sin(p.yaw)*mx + dz*mz)*v*dt));
    p.y = Math.max(-1.3, Math.min(30, p.y + (dy*mz + (up ? 1 : 0) - (down ? 1 : 0))*v*dt));
    p.vy = 0; p.stamina = 1; p.crouch = false;
  }

  // ---------- tiap frame ----------
  function update(dt) {
    const s = S(), input = G.input, key_ = k => input.pressed.has(k);
    if (key_('ghost')) ghost();
    for (const id of Object.keys(TOOLS)) if (key_(id)) tool(id);
    timer -= dt;
    for (const [btn, fn] of [['place', place], ['break', destroy]]) {
      const h = btn === 'place' ? 'place' : 'brk';
      if (key_(btn)) { fn(); timer = .28; }
      else if (held[h] && timer <= 0) { fn(); timer = hand.cat === 'blok' || btn === 'break' ? .16 : .45; }
    }
    if (s.fuses.length) {
      for (const f of s.fuses) f.t -= dt;
      const due = s.fuses.filter(f => f.t <= 0); s.fuses = s.fuses.filter(f => f.t > 0);
      for (const f of due) G.explode(f.x, f.z, 4.5, 500, 30, f.y);
    }
    if (dirty) { rebuild(); persist(); }
    target = aim();
  }

  // balok bayangan di tempat yang akan dipasang, dan tangan hantu
  function render(time, cam) {
    const s = S(), p = s.p;
    if (target?.place && (hand.cat === 'blok' || hand.cat === 'struktur' || hand.cat === 'benda')) {
      const c = target.place, col = hand.cat === 'blok' ? BLOCKS[hand.id].col : [.5,1,.6];
      R.glass(() => R.box(cx(c.i), c.j + .5, cx(c.l), 1.01, 1.01, 1.01, col, 0, .9));
    } else if (target) R.glass(() => R.box(target.x, Math.max(.02, target.y), target.z, .22, .22, .22, [.5,1,.6], 0, 1));
    if (s.ghost) R.glass(() => {
      R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
      for (const k of [-1,1]) {
        R.push(); R.translate(k*.3, -.24 + Math.sin(time*2.2 + k)*.018, -.55); R.rotY(k*.3); R.rotX(.25);
        R.box(0, 0, .2, .1, .09, .38, [.55,.8,1], 0, .9); R.box(0, 0, -.04, .11, .045, .11, [.8,.95,1], 0, 1);
        for (let i = 0; i < 4; i++) R.box(-.04 + i*.027, .004, -.13, .019, .02, .09, [.8,.95,1], 0, 1);
        R.box(-k*.07, 0, -.05, .025, .022, .07, [.8,.95,1], 0, 1); R.pop();
      }
      R.pop();
    }, true);
  }

  // ---------- daftar inventaris ----------
  const zombieKeys = () => Object.keys(ZTYPES).filter(k => !['boss','raka','stalker'].includes(k));
  function entries(cat) {
    if (cat === 'blok') return Object.entries(BLOCKS).map(([id, b]) => ({ id, label:T(...b.name), icon:b.icon }));
    if (cat === 'struktur') return Object.entries(STRUCTS).map(([id, b]) => ({ id, label:T(...b.name), icon:b.icon }));
    if (cat === 'benda') return Object.entries(PROPS).map(([id, b]) => ({ id, label:T(...b.name), icon:b.icon }));
    if (cat === 'barang') return Object.entries(ITEMS_).map(([id, b]) => ({ id, label:T(...b.name), icon:b.icon }));
    if (cat === 'senjata') return Object.keys(WEAPONS).map(id => ({ id, label:WEAPONS[id].name, img:weaponIcon(id) }));
    if (cat === 'bot') return [...Object.entries(G.BOTS).map(([id, b]) => ({ id, label:nameOf(b.name), img:Dialog.portrait(b.name) })), { id:'folk', cat:'warga', label:T('Warga','Survivor'), icon:'helper' }];
    if (cat === 'zombie') return [...zombieKeys().map(id => ({ id, label:ZTYPES[id].name ? tr(ZTYPES[id].name) : id, icon:ZTYPES[id].boss || id === 'brute' ? 'skull' : ZTYPES[id].human ? 'gun' : 'zombie' })),
      ...Object.keys(MON).map(id => ({ id, cat:'monster', label:tr(MON[id].name), icon:'hazard' }))];
    if (cat === 'kuasa') return Object.entries(TOOLS).map(([id, b]) => ({ id, label:T(...b.name), icon:b.icon }));
    return [];
  }
  function select(cat, id) {
    if (cat === 'senjata') { G.addGun(id); SFX.reload(); return; }
    if (cat === 'kuasa') return void G.input.pressed.add(id);
    hand = { cat, id };
    recent = [hand, ...recent.filter(r => r.cat !== cat || r.id !== id)].slice(0, 7);
  }
  const info = h => entries(h.cat === 'warga' ? 'bot' : h.cat === 'monster' ? 'zombie' : h.cat).find(e => e.id === h.id);

  return { MAX, begin, update, render, fly, ghost, release, blast, shotAt, place, destroy, tool, command, possess, entries, select, info, held,
    get hand() { return hand; }, get recent() { return recent; }, get qty() { return qty; }, set qty(v) { qty = v; },
    get count() { return { blocks:voxels.size, props:props.length }; } };
})();
