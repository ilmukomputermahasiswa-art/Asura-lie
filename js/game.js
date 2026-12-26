'use strict';
/* LOST SIGNAL — logika permainan: cerita, bertahan tanpa akhir, dan sandbox. */
const Game = (() => {
  const ENVS = {
    malam: { fog:[.035,.05,.085], sky:[.03,.045,.09], amb:[.42,.48,.66], dens:.038, flash:1.25, city:[.04,.05,.08], moon:[.8,.82,.95] },
    gelap: { fog:[.005,.007,.01], sky:[0,0,0],        amb:[.15,.18,.23], dens:.095, flash:1.6,  city:[.02,.02,.03], moon:[.4,.4,.5] },
    lab:   { fog:[.02,.08,.055],  sky:[.015,.07,.05], amb:[.42,.66,.55],  dens:.042, flash:1.35, city:[.02,.04,.03], moon:[.6,1,.7] },
    merah: { fog:[.15,.045,.03],  sky:[.18,.04,.028], amb:[.74,.5,.46],   dens:.034, flash:1,    city:[.07,.02,.02], moon:[1,.4,.25] },
    fajar: { fog:[.42,.29,.24],   sky:[.56,.36,.27],  amb:[.86,.74,.66],  dens:.028, flash:.6,   city:[.2,.12,.12],  moon:[1,.85,.55] },
    ruang: { fog:[.03,.022,.015], sky:[0,0,0],        amb:[.55,.45,.34],  dens:.03,  flash:.7,   city:[0,0,0],       moon:[0,0,0] },
  };
  const DIFF = [
    { name:['MUDAH','EASY'],          dmg:.5,  hp:.75, spd:.9,  drop:.6,  bandage:4, pill:2 },
    { name:['NORMAL','NORMAL'],       dmg:1,   hp:1,   spd:1,   drop:.42, bandage:2, pill:1 },
    { name:['SULIT','HARD'],          dmg:1.55,hp:1.3, spd:1.08,drop:.3,  bandage:1, pill:1 },
    { name:['MUSTAHIL','IMPOSSIBLE'], dmg:2.5, hp:1.6, spd:1.16,drop:.18, bandage:0, pill:0 },
  ];
  const ITEMS = { phone:['Telepon satelit','Satellite phone'], fuel:['Jeriken bensin','Fuel can'], fuse:['Sekring','Fuse'], medicine:['Sampel penawar','Cure sample'], tape:['Data rekaman','Data tape'], valve:['Katup','Valve'], card:['Kartu akses','Access card'], booster:['Komponen antena','Antenna part'], stamp:['Stempel resmi','Official stamp'], tag:['Kartu nama karyawan','Employee name tag'] };
  // pilihan grafis: makin rendah makin ringan
  const QUALITY = {
    low:    { height:230, reach:.75, rain:[55,85],   fx:70,  zdist:26, zcap:13, lights:5 },
    medium: { height:300, reach:1,   rain:[100,150], fx:160, zdist:36, zcap:19, lights:7 },
    high:   { height:480, reach:1.2, rain:[170,260], fx:300, zdist:48, zcap:27, lights:8 },
  };
  const level = () => QUALITY[Store.data.gfx] ? Store.data.gfx : Store.data.autoLevel || ('ontouchstart' in window ? 'medium' : 'high');
  const quality = () => QUALITY[level()];
  const applyGfx = () => { const q = quality(); R.height = q.height; R.reach = q.reach; };
  const input = { mx:0, mz:0, fire:false, sprint:false, aim:false, pressed:new Set() };
  // zombie yang bisa menancapkan gigi, bot teman, dan urutan bos
  const BITERS = ['walker','runner','crawler','clown','shopper','clerk','influencer'];
  const BOSSES = ['boss','blackfriday','bobo','anchor','director','landlady'];
  const MIX = ['walker','walker','runner','crawler','spitter','bomber','screamer','brute','clown','shopper','clerk','influencer'];
  const BOTS = {
    diana:{ name:'Diana',         gun:'elang',   dmg:150, rate:1.4, range:34,  hp:140 },
    ben:  { name:'Ben',           gun:'badak',   dmg:22,  rate:.13, range:18,  hp:280 },
    cole: { name:'Captain Cole',  gun:'ar7',     dmg:32,  rate:.22, range:24,  hp:190 },
    marge:{ name:'Auntie Marge',  gun:'kapak',   dmg:130, rate:.8,  range:2.4, hp:260, melee:1 },
    kevin:{ name:'Intern Kevin',  gun:'gergaji', dmg:30,  rate:.12, range:2.3, hp:140, melee:1 },
    dave: { name:'Mall Cop Dave', gun:'semprot', dmg:12,  rate:.09, range:6.5, hp:210, fire:1 },
  };
  // mode bertahan ala "nazi zombie": minuman kekuatan, cetak biru senjata di dinding, dan mesin upgrade
  const PERKS = {
    tank:  { name:['Jamu Badan Baja','Iron Body Tonic'],         cost:2500, col:[.95,.2,.2], icon:'shield', say:['Darah maksimal +100!','Max health +100!'] },
    speed: { name:['Teh Turbo','Turbo Tea'],                     cost:2000, col:[.25,.95,.4], icon:'shoe', say:['Larimu makin kencang!','You run faster!'] },
    power: { name:['Soda Tinju Besi','Iron Fist Soda'],          cost:2000, col:[1,.6,.1],   icon:'fist', say:['Pukulan dan tebasanmu makin sakit!','Your punches and slashes hit harder!'] },
    quick: { name:['Kopi Tangan Kilat','Lightning Coffee'],      cost:3000, col:[.3,.6,1],   icon:'bolt', say:['Isi ulang dan tembakan lebih cepat!','Faster reloads and fire rate!'] },
    revive:{ name:['Sirup Nyawa Cadangan','Spare Life Syrup'],   cost:1500, col:[.85,.4,1],  icon:'heart', say:['Kamu punya satu nyawa cadangan.','You have one spare life.'] },
  };
  const WALL = [['pompa',750],['mpkilat',1000],['kapak',800],['ar7',1200],['katana',2000],['semprot',3000]];
  const UPGRADE = [3000,5000,8000];
  const RAGE = 5;
  let S = null;
  const hooks = { say(){}, win(){}, lose(){}, toast(){}, scene(){} };
  const rand = a => a[Math.random()*a.length|0];
  const near = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);
  const loud = o => Math.max(0, 1 - near(o, S.p)/38);
  const pan = o => Math.sin(Math.atan2(o.x - S.p.x, -(o.z - S.p.z)) + S.p.yaw);
  const say = lines => { for (const l of lines || []) { hooks.say(l[0], T(l[1], l[2])); if (l[3]?.stinger) SFX.stinger(); } };
  const D = () => DIFF[S ? S.diff : Store.data.diff];
  const gun = key => { const lv = Store.data.owned[key] || 1, w = WEAPONS[key]; return { key, ...w, lv, dmg:w.dmg*(1 + .1*(lv-1)), ammo:w.mag, reserve: w.melee ? w.res : Number.isFinite(w.res) ? Math.ceil(w.res*(S && S.ch.survival ? .8 : .45)) : S && S.ch.survival ? Infinity : 45 }; };
  const story = () => !S.ch.survival && !S.ch.zombie;
  const fists = () => ({ key:'fists', name:T('Tangan kosong','Bare fists'), r:0, cls:'fists', dmg:36, rate:.4, mag:1, ammo:1, reserve:Infinity, reload:1, spread:0, pellets:1, lv:1 });
  const claws = () => ({ key:'claws', name:T('Cakar','Claws'), r:2, cls:'claws', dmg:120, rate:.38, mag:1, ammo:1, reserve:Infinity, reload:1, spread:0, pellets:1, lv:1 });

  // senjata yang didapat di mode cerita terus terbawa ke bab berikutnya (kecuali bab horor)
  function addGun(key) {
    const g = S.p.guns, have = g.find(w => w.key === key);
    if (story()) { const a = Store.data.arsenal || []; if (!a.includes(key)) { Store.data.arsenal = [...a, key]; Store.save(); } }
    if (have) { have.reserve = Math.max(have.reserve, WEAPONS[key].res); return; }
    g.splice(g.length - 1, 0, gun(key)); S.p.cur = g.length - 2;
  }
  function refill() { let got = false; for (const g of S.p.guns) if (g.res && g.reserve < g.res) { g.reserve = Math.min(g.res, g.reserve + Math.ceil(g.mag*1.6)); got = true; } return got; }

  // ---------- peta ----------
  function enterMap(map) {
    const back = S.map === 'ruang' && map !== 'ruang';
    if (S.map) S.memo[S.map] = { npcs:S.npcs, supplies:S.supplies, doc:S.doc };
    World.load(map); S.map = map;
    const info = World.info, p = S.p, door = info.door;
    // keluar dari ruangan = muncul di depan pintu yang tadi dimasuki
    const st = back && door ? World.free(door.x + Math.sin(door.a)*1.9, door.z + Math.cos(door.a)*1.9) : World.free(info.start[0], info.start[1]);
    p.x = st.x; p.z = st.z; p.yaw = back && door ? door.a + Math.PI : info.start[2]; p.pitch = 0; p.y = 0; p.vy = 0; p.hidden = null;
    const room = y => World.ray(p.x, 1.6, p.z, -Math.sin(y), 0, -Math.cos(y), 30);
    if (room(p.yaw) < 5) p.yaw = [0,1,2,3].map(i => i*Math.PI/2).sort((a, b) => room(b) - room(a))[0];
    S.zombies = []; S.chasers = []; S.pools = []; S.rings = []; S.bite = null; S.boss = null; S.drops = []; S.corpses = []; S.spits = []; S.nades = []; S.rockets = []; S.beams = []; S.glows = []; S.fx = []; S.chase = false; S.crate = S.ammo = null;
    S.env = map === 'ruang' ? 'ruang' : S.ch.env;
    const ch = S.ch, indoor = !!World.info.indoor, memo = S.memo[map];
    SFX.weather(map === 'ruang' && !ch.weather ? null : ch.weather || 'malam', indoor);
    S.npcs = memo?.npcs || []; S.supplies = memo?.supplies || []; S.doc = memo?.doc || null;
    if (!memo && map !== 'ruang' && !ch.zombie) {
      for (const [kind, n] of [['bandage', S.diff < 3 ? 2 : 1], ['pill', 1], ['battery', 3]]) for (let i = 0; i < n; i++) S.supplies.push({ kind, ...World.randomSpot(p.x, p.z, 8) });
      if (ch.doc && !Store.data.docs5[S.index]) S.doc = World.randomSpot(p.x, p.z, 18, 36);
      // warga di tempat yang tetap (paling banyak 3 orang per peta, termasuk pemberi misi)
      (info.folk || []).slice(0, ch.folk || 0).forEach(([x, z], i) => { const q = World.free(x, z); S.npcs.push(folk(q.x, q.z, i)); });
    }
    S.walls = []; S.perks = []; S.forge = null;
    if (ch.survival) {
      S.crate = World.free(p.x - 7, p.z - 6); S.ammo = World.free(p.x + 7, p.z - 6);
      const ids = Object.keys(PERKS), spots = wallSpots(WALL.length + ids.length + 1, p);
      S.walls = WALL.map(([key, cost], i) => ({ key, cost, ...spots[i] }));
      S.perks = ids.map((id, i) => ({ id, ...spots[WALL.length + i] }));
      S.forge = spots[spots.length - 1];
    }
    for (const b of S.bots) Object.assign(b, World.free(p.x + Math.random()*4 - 2, p.z + 2), { tgt:null });
  }
  // cari permukaan tembok yang rata untuk ditempeli; peta terbuka memakai papan berdiri
  function wallSpots(n, from) {
    const out = [], dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    const apart = q => out.every(o => Math.hypot(o.fx - q.x, o.fz - q.z) > 4) && near(q, S.crate) > 3 && near(q, S.ammo) > 3 && near(q, from) > 2.5 && World.info.lockers.every(l => near(l, q) > 2.2);
    for (let k = 0; k < 1500 && out.length < n; k++) {
      const q = World.randomSpot(from.x, from.z, 3, k < 700 ? 24 : 45), [dx, dz] = dirs[Math.random()*4|0];
      const hit = off => World.ray(q.x - dz*off, 2, q.z + dx*off, dx, 0, dz, 9), d = hit(0);
      if (d >= 9 || d < .9 || Math.abs(hit(.8) - d) > .1 || Math.abs(hit(-.8) - d) > .1) continue;
      const x = q.x + dx*(d - .08), z = q.z + dz*(d - .08), front = { x:x - dx*.9, z:z - dz*.9 };
      if (World.blocked(front.x, front.z, .35) || near(World.free(front.x, front.z), front) > .8 || !apart(front)) continue;
      out.push({ x, z, a:Math.atan2(-dx, -dz), fx:front.x, fz:front.z });
    }
    for (let k = 0; out.length < n; k++) {
      const q = World.randomSpot(from.x, from.z, 5, 30);
      if (k < 200 && !apart(q)) continue;
      out.push({ x:q.x, z:q.z, a:Math.atan2(from.x - q.x, from.z - q.z), fx:q.x, fz:q.z, post:1 });
    }
    return out;
  }
  const BARKS = [
    ['Jangan ke arah suara tangisan. Itu bukan orang.','Don\'t walk toward the crying. It isn\'t a person.'],
    ['Perbanmu simpan. Darah tidak berhenti sendiri.','Save your bandages. Bleeding won\'t stop by itself.'],
    ['Kalau sinyal radarmu hilang, mereka sudah dekat.','If your radar loses signal, they\'re close.'],
    ['Loker. Masuk loker sebelum dia melihatmu.','Lockers. Get in one before it sees you.'],
    ['Tanda biru itu tujuanmu. Jangan kelamaan di sini.','The blue marker is where you need to go. Don\'t linger.'],
    ['Aku dengar siaran pemerintah. Katanya cuma banjir. Bohong.','I heard the government broadcast. Just a flood, they said. Lies.'],
  ];
  const folk = (x, z, i) => ({ name:'Survivor', x, z, yaw:Math.atan2(World.info.start[0] - x, World.info.start[1] - z), col:[[.55,.4,.3],[.35,.45,.6],[.6,.55,.45],[.5,.3,.35]][i % 4], face:'face' + (i % 3 + 1), npc:'coat', cine:1, bark:i*3 });

  function start(ch, index, opt = {}) {
    const diff = Store.data.diff;
    const p = { x:0, z:0, y:0, vy:0, yaw:0, pitch:0, hp:100, max:ch.zombie ? 260 : 100, cur:0, cool:0, reloading:0, nades:2, kick:0, bob:0, flash:0, spin:0, ads:0, burst:0, stamina:1, hidden:null, stab:0, side:1,
      bandage:DIFF[diff].bandage, pill:DIFF[diff].pill, bat:100, spare:1, nv:false, crouch:false, bleed:false, healing:null, calm:0, regen:0 };
    p.hp = p.max;
    S = { ch, index, diff, p, t:0, st:-1, kills:0, spawnT:4, growlT:2, flowT:0, over:false, evac:null, id:1, shake:0, hit:0, boss:null, gotDoc:false, anim:null, fade:1,
      phone:null, flash:0, boltT:5, heart:0, breath:2, amb:4, supplyT:35, points:500, box:{ state:'idle', t:0, id:'ar7', uses:0 }, memo:{}, map:null, lvl:Math.min(4, 1 + index/2 | 0),
      perk:{}, inv:0, rage:0, mega:0, slam:0, back:{}, bite:null, biteCool:0, bots:[], pools:[], rings:[], wave:1, quipAt:6, quipLast:0, lowAt:0, sand:ch.sandbox ? { auto:1, type:'mix', god:false, ammo:true, monsters:false, ...Store.data.sand } : null };
    if (ch.sandbox) S.points = 99999;
    const horror = ch.lost || ch.wreck || ch.horror;
    const kit = ch.zombie ? [] : ch.survival ? [...Store.data.load, ...(ch.sandbox ? ['katana','kapak','molotov','gergaji','semprot'] : [])] : [...ch.guns, ...(horror ? [] : Store.data.arsenal || [])];
    p.guns = ch.zombie ? [claws()] : [...[...new Set(kit)].filter(k => WEAPONS[k]).map(k => gun(k)), fists()];
    World.load(ch.map); World.resetLockers();
    for (const id of ch.bots || []) addBot(id);
    // pulihkan keadaan bila mulai dari tengah bab: peta terakhir dan barang yang sudah didapat
    let map = ch.map; const got = [];
    for (let i = 0; i < (opt.stage || 0); i++) { const m = ch.stages[i]; if (m.type === 'door') map = m.to; if (m.type === 'loot') got.push(m.gun); if (WEAPONS[m.npc?.give]) got.push(m.npc.give); }
    enterMap(map); got.forEach(addGun);
    S.fuses = [];
    if (S.sand) Sandbox.begin(bridge); else World.build(null);
    nextStage(opt.stage || 0);
    SFX.music(mood());
    if (ch.sandbox) say([['Narrator','Selamat datang di Sandbox: tempat tanpa konsekuensi. Seperti rapat pemerintah.','Welcome to Sandbox: a place without consequences. Like a government meeting.']]);
  }

  const stage = () => S.ch.stages[S.st];
  const mood = () => S.chase || S.boss && S.boss.hp > 0 || S.ch.survival ? 'epic' : S.chasers.length || S.ch.lost ? 'horror' : stage() && ['survive','kill','hunt','hold'].includes(stage().type) ? 'epic' : S.map === 'ruang' ? 'sad' : 'silent';
  // celetukan sinis di radio; jedanya dijaga supaya tidak cerewet
  function quip(cat, force, who) {
    if (S.ch.zombie && cat[0] !== 'z') cat = { kill:'zkill', head:'zkill', bossDown:'zkill', low:'zlow', idle:'zidle' }[cat];
    const list = QUIPS[cat]; if (!list || S.t < S.quipAt && !force) return;
    S.quipAt = S.t + 12; S.quipLast = S.t; const q = rand(list); hooks.say(who || q[0], T(q[1], q[2]));
  }
  const spot = (d, far = d + 24) => World.randomSpot(S.p.x, S.p.z, d, far);
  function nextStage(to) {
    S.st = to === undefined ? S.st + 1 : to;
    const m = stage(); if (!m) return end(true);
    S.progress = 0; S.stT = 0; S.items = []; S.said = 0; S.boss = null; S.radius = null; S.chaseWait = 6;
    S.chasers = []; S.chase = false;
    const p = S.p, indoorRoom = S.map === 'ruang';
    if (m.type === 'collect') for (let i = 0; i < m.n; i++) {
      let q, k = 0; do { q = m.at ? World.free(...m.at) : m.near ? (indoorRoom ? World.free(3, -3.4) : spot(3, 9)) : spot(12, 40); } while (!m.near && k++ < 30 && S.items.some(it => near(it, q) < 14));
      S.items.push({ type:'pick', kind:m.item, x:q.x, z:q.z });
    }
    if (m.type === 'gen') for (let i = 0; i < m.n; i++) { let q, k = 0; do { q = spot(12, 36); } while (k++ < 30 && S.items.some(it => near(it, q) < 14)); S.items.push({ type:'gen', x:q.x, z:q.z, on:false }); }
    if (m.type === 'talk') {   // orang yang sama tetap di tempatnya, tidak pindah-pindah
      let n = S.npcs.find(o => o.name === m.npc.name);
      if (!n) { const at = World.info.meet, q = indoorRoom ? World.free(0, -3) : at ? World.free(...at) : spot(6, 16); n = npc(m.npc.name, q.x, q.z); S.npcs.push(n); }
      n.fall = undefined; S.items.push({ type:'mark', x:n.x, z:n.z, npc:n });
    }
    if (m.type === 'loot') { const q = m.at ? World.free(...m.at) : spot(5, 14); S.items.push({ type:'loot', gun:m.gun, x:q.x, z:q.z }); }
    if (m.type === 'door') { const d = World.info.door || spot(14, 30); S.items.push({ type:'door', x:d.x, z:d.z, a:d.a || 0 }); }
    if (m.type === 'goto' || m.type === 'escape') { const ex = !m.heli && World.info.exit; S.items.push({ type:'goal', heli:m.heli, a:ex ? ex.a : 0, site:!!ex, ...(m.heli ? heliSpot() : ex ? { x:ex.x, z:ex.z } : spot(26, 45)) }); }
    if (m.heli && !S.evac && m.type !== 'survive') S.evac = { h:14, ...heliSpot() };
    if (m.type === 'boss') { S.boss = spawn(m.boss, World.free(p.x, p.z - 18)); S.quipAt = 0; }
    if (to === undefined) { SFX.power(); hooks.toast(tr(m.text)); }
    say(m.say?.slice(0, 1)); say(m.also); S.said = 1;
  }
  const heliSpot = () => World.free(World.HELI.x, World.HELI.z);
  function npc(name, x, z) {
    const look = Dialog.look(name) || folk(x, z, 0);
    return { ...look, name, x, z, yaw:Math.atan2(S.p.x - x, S.p.z - z), cine:1, gun:null };
  }

  // muncul di belakang pemain atau di balik tembok, bukan mendadak di depan mata
  function unseen(min, max) {
    const p = S.p; let q;
    for (let k = 0; k < 40; k++) {
      q = spot(min, max);
      const a = Math.atan2(-(q.x - p.x), -(q.z - p.z)) - p.yaw;
      if (Math.cos(a) < .25 || !World.visible(p, q)) break;
    }
    return q;
  }
  function spawn(type, at) {
    const Z = ZTYPES[type], p = at || unseen(17, 34);
    const k = DIFF[S.diff].hp*(type === 'boss' ? .4 : 1);
    const z = { id:S.id++, type, x:p.x, z:p.z, yaw:0, walk:Math.random()*6, hp:Z.hp*k, max:Z.hp*k, cool: Z.human ? 1.5 : 0, flash:0, rage:0, slow:0, burn:0, skill:3+Math.random()*3, shots:0, fx:0, rise: Z.human ? 0 : 1, biter: !S.ch.zombie && BITERS.includes(type) && Math.random() < .3 };
    S.zombies.push(z); return z;
  }
  function pickType() {
    if (S.sand) return S.sand.type === 'mix' ? rand(MIX) : S.sand.type;
    if (S.ch.foes) return rand(S.ch.foes);
    const i = S.ch.survival ? Math.min(4, 1 + (S.wave/2|0)) : S.lvl;
    const pool = ['walker','walker','walker','walker','runner','crawler'];
    if (i >= 2) pool.push('runner','screamer','bomber');
    if (i >= 3) pool.push('spitter','crawler');
    if (S.ch.survival && S.wave >= 2) pool.push('clown','shopper','clerk','influencer');
    if (i >= 2 && Math.random() < .015 + i*.008) return 'brute';
    return rand(pool);
  }
  const soldierType = () => { const r = Math.random(); return r < .12 ? 'heavy' : r < .24 && S.lvl > 2 ? 'marksman' : 'soldier'; };

  // sasaran = zombie biasa + makhluk pengejar
  const foes = () => S.chasers.length ? S.zombies.concat(S.chasers) : S.zombies;
  const girth = z => z.mon ? 1.2 : ZTYPES[z.type].s;
  const low = z => z.type === 'crawler' || z.type === 'merayap';
  const height = z => z.mon ? MON[z.type].eye + .4 : z.type === 'crawler' ? .75 : 1.95*ZTYPES[z.type].s;
  function damage(z, dmg, byPlayer, head, from, quiet) { if (z.mon) damageChaser(z, dmg, byPlayer, from, quiet); else damageZombie(z, dmg, byPlayer, head, quiet); }
  function damageChaser(c, dmg, byPlayer, from, quiet) {
    if (c.hp <= 0) return;
    from = from || S.p; c.shown = S.t + 4;
    if (MON[c.type].eternal) {   // Si Pengantin abadi: peluru hanya menembus
      if (byPlayer && !quiet) { S.hit = .12; if (!(S.t < c.told)) { c.told = S.t + 14; hooks.toast(T('Dia tidak bisa mati. Jangan belakangi dia!','She cannot die. Don\'t turn your back!')); } }
      return;
    }
    c.hp -= dmg;
    if (!quiet) {   // terdorong mundur sedikit demi sedikit
      c.hurt = .1; if (byPlayer) { S.hit = .12; S.points += 4; }
      const dx = c.x - from.x, dz = c.z - from.z, d = Math.hypot(dx, dz) || 1, k = Math.min(.45, dmg/600);
      World.move(c, dx/d*k, dz/d*k, .35, 1.15);
      if (S.t > (c.stunAt || 0)) { c.stun = .15; c.stunAt = S.t + .9; }
      c.chase = true; c.memory = 4; c.wake = 0;
    }
    if (c.hp > 0) return;
    const M = MON[c.type];
    const endless = S.ch.survival && !S.sand;
    S.chasers = S.chasers.filter(o => o !== c); S.back[c.type] = S.t + (endless ? 150 : 35 + Math.random()*18);
    S.kills++; S.points += endless ? 1500 : 600;
    burst(c.x, 1.5, c.z, [.5,.02,.05], 40, 6); SFX[M.sound](1, pan(c)); SFX.boom(.4);
    S.corpses.push({ mon:1, type:c.type, x:c.x, z:c.z, yaw:c.yaw, walk:0, cool:0, fall:0, sink:0, age:0 });
    S.drops.push({ kind:endless ? 'pill' : 'ammo', x:c.x, z:c.z, t:40 }, { kind:'bandage', x:c.x + .8, z:c.z, t:40 });
    hooks.toast(endless ? T('{0} MATI!', '{0} IS DEAD!', tr(M.name)) : T('{0} TUMBANG... untuk sementara.', '{0} IS DOWN... for now.', tr(M.name))); quip('monster', 1);
  }
  function damageZombie(z, dmg, byPlayer, head, quiet) {
    if (z.hp <= 0) return;
    z.hp -= dmg; z.flash = .08;
    if (byPlayer && !quiet) { S.points += 8; S.hit = .12; }
    if (z.hp > 0) return;
    const Z = ZTYPES[z.type];
    S.kills++; S.points += byPlayer ? Z.pts : S.ch.survival ? Z.pts >> 1 : 0;
    burst(z.x, 1.1, z.z, [.7,.04,.03], 14); SFX.die(loud(z), pan(z));
    if (S.corpses.length > 14) S.corpses.shift();
    S.corpses.push({ type:z.type, id:z.id, x:z.x, z:z.z, yaw:z.yaw, walk:0, cool:0, flash:0, slow:0, fall:0, sink:0, age:0 });
    const m = stage();
    if (m && ((m.type === 'kill' && !Z.human) || (m.type === 'hunt' && Z.human))) S.progress++;
    if (z.type === 'bomber') explode(z.x, z.z, 4, 220, 40);
    const paid = S.ch.survival && !S.sand;
    if (S.ch.zombie && Z.human && !S.mega) { S.rage = Math.min(RAGE, S.rage + (Z.boss ? RAGE : 1)); if (S.rage === RAGE) hooks.toast(T('SIAP BERMUTASI! Tekan MUTASI.','READY TO MUTATE! Press MUTATE.')); }
    if (Z.skill) {
      for (let i = 0; i < 5; i++) S.drops.push({ kind:(paid ? ['bandage','pill','bandage','pill','bandage'] : ['ammo','ammo','bandage','pill','ammo'])[i], x:z.x + Math.cos(i*1.26)*1.2, z:z.z + Math.sin(i*1.26)*1.2, t:45 });
      hooks.toast(T('{0} DIKALAHKAN!', '{0} DEFEATED!', tr(Z.name))); quip('bossDown', 1);
    } else if (head) quip('head'); else if (S.kills % 9 === 0) quip('kill');
    // hanya amunisi, perban, dan painkiller yang dijatuhkan musuh
    if (!S.ch.zombie && Math.random() < (Z.human ? .8 : DIFF[S.diff].drop*(paid ? .4 : 1))) S.drops.push({ kind: paid ? rand(['bandage','bandage','pill']) : Z.human ? rand(['ammo','ammo','bandage']) : rand(['ammo','ammo','ammo','bandage','bandage','pill']), x:z.x, z:z.z, t:30 });
    if (S.ch.zombie) S.p.hp = Math.min(S.p.max, S.p.hp + 25);
  }
  function burst(x, y, z, c, n, speed = 3) {
    for (let i = 0; i < n && S.fx.length < quality().fx; i++)
      S.fx.push({ x, y, z, vx:(Math.random()-.5)*speed, vy:Math.random()*speed, vz:(Math.random()-.5)*speed, c, life:.5+Math.random()*.4, s:.07+Math.random()*.08 });
  }
  function explode(x, z, radius, zdmg, pdmg, y) {
    const o = { x, z };
    Sandbox.blast(x, z, radius, y);
    SFX.boom(loud(o)); S.shake = .35*loud(o); burst(x, 1, z, [1,.55,.1], 40, 9); burst(x, .5, z, [.3,.28,.26], 20, 6);
    S.glows.push({ x, y:1.4, z, r:radius*3, c:[2.2,1.2,.4], life:.25 });
    for (const e of foes()) if (near(e, o) < radius) damage(e, zdmg, true, false, o);
    for (const b of S.bots) if (near(b, o) < radius) hurtBot(b, pdmg*.5);
    if (near(S.p, o) < radius) hurtPlayer(pdmg);
  }
  function die() {
    const p = S.p;
    if (S.vessel) return Sandbox.release(true);   // hanya tubuh pinjaman yang tumbang
    if (!S.perk.revive) { p.hp = 0; return end(false); }
    delete S.perk.revive; p.hp = p.max*.6; p.bleed = false; S.inv = S.t + 3; S.bite = null;
    S.rings.push({ x:p.x, z:p.z, r:.5, max:7, own:1 }); SFX.power(); hooks.toast(T('NYAWA CADANGAN TERPAKAI!','SPARE LIFE USED!'));
    for (const e of foes()) if (near(e, p) < 6) damage(e, 600, true, false, p);
  }
  function hurtPlayer(d) {
    if (S.over || S.anim || S.p.hidden || d <= 0 || S.sand?.god || S.ghost || S.t < S.inv) return;
    d *= DIFF[S.diff].dmg; S.p.hp -= d;
    if (d >= 14 && !S.ch.zombie && !S.p.bleed && Math.random() < .4) { S.p.bleed = true; hooks.toast(T('KAMU BERDARAH! Pakai perban.','YOU ARE BLEEDING! Use a bandage.')); }
    S.shake = Math.max(S.shake, .14); SFX.hurt(); if (S.p.hp <= 0) die();
    else if (S.p.hp < S.p.max*.3 && S.t > S.lowAt) { S.lowAt = S.t + 25; quip('low', 1); }
  }
  // kerusakan pelan (gigitan, genangan api): tanpa guncangan dan teriakan tiap frame
  function drain(v) { if (S.over || S.sand?.god || S.ghost || S.t < S.inv) return; S.p.hp -= v; if (S.p.hp <= 0) die(); }
  function end(win) { if (S.over) return; S.over = true; (win ? hooks.win : hooks.lose)(); }

  // ---------- senjata ----------
  // ayunan jarak dekat: tinju (1 sasaran), kapak (3), gergaji (4)
  function swing(g, range, arc, max, push) {
    const p = S.p; let n = 0;
    for (const z of foes()) {
      if (z.hp <= 0) continue;
      const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw;
      if (near(z, p) >= range || Math.cos(a) <= arc) continue;
      burst(z.x, 1.3, z.z, [.8,.05,.03], 6);
      if (!z.mon) { World.move(z, -Math.sin(p.yaw)*push, -Math.cos(p.yaw)*push, .35); z.cool = Math.max(z.cool, .5); }
      damage(z, g.dmg*(S.perk.power ? 2.5 : 1), true);
      if (++n >= max) break;
    }
    return n;
  }
  function melee(g) {
    const p = S.p; p.cool = g.rate; p.stab = .26; p.side = -p.side; SFX.punch();
    if (swing(g, 2.2, .55, 1, .55)) SFX.thud();
  }
  function shoot() {
    const p = S.p, g = p.guns[p.cur];
    if (!g || p.cool > 0 || p.reloading > 0 || p.healing || S.bite) return;
    if (g.cls === 'claws') {
      const big = S.mega > 0;
      p.cool = big ? .5 : g.rate; p.kick = .14; SFX.snarl(.5); if (big) S.shake = Math.max(S.shake, .12);
      for (const z of foes()) { const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw; if (near(z, p) < (big ? 4.3 : 2.6) && Math.cos(a) > (big ? .2 : .4)) { burst(z.x, 1.3, z.z, [.8,.05,.03], 10); damage(z, g.dmg*(big ? 3 : 1), true); } }
      return;
    }
    if (g.cls === 'katana') { p.cool = g.rate; p.stab = .26; p.side = -p.side; SFX.slash(); if (swing(g, 3.1, .35, 4, .45)) { SFX.thud(); S.shake = Math.max(S.shake, .05); } return; }
    if (g.cls === 'axe') { p.cool = g.rate; p.stab = .34; SFX.chop(); if (swing(g, 2.8, .4, 3, .9)) { SFX.thud(); S.shake = Math.max(S.shake, .08); } return; }
    if (g.cls === 'fists' || (g.ammo <= 0 && g.reserve <= 0)) return melee(g.cls === 'fists' ? g : fists());
    if (g.ammo <= 0) return reload();
    if (g.cls === 'chainsaw') { p.cool = g.rate; g.ammo--; p.stab = .12; SFX.saw(); S.shake = Math.max(S.shake, .035); swing(g, 2.5, .55, 4, .05); return; }
    if (g.cls === 'flame') return flame(g);
    if (g.cls === 'molotov') {
      const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
      p.cool = g.rate; g.ammo--; p.stab = .34; SFX.chop();
      S.nades.push({ molotov:1, x:p.x, y:1.6, z:p.z, vx:-sy*12, vy:2.5 + Math.sin(p.pitch)*9, vz:-cy*12, t:2.2 });
      return reload();
    }
    p.cool = g.rate; p.burst = (g.burst || 1) - 1; p.burstT = .07;
    fireRound();
  }
  function flame(g) {
    const p = S.p, sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    p.cool = g.rate; g.ammo--; p.flash = .08; SFX.flame();
    for (let i = 0; i < 3 && S.fx.length < quality().fx; i++) {
      const v = 9 + Math.random()*4, a = p.yaw + (Math.random()-.5)*.35;
      S.fx.push({ x:p.x + cy*.18 - sy*.8, y:1.45 + p.y, z:p.z - sy*.18 - cy*.8, vx:-Math.sin(a)*v, vy:1 + Math.sin(p.pitch)*v, vz:-Math.cos(a)*v, c:[1,.45 + Math.random()*.4,.08], life:.3 + Math.random()*.25, s:.11 + Math.random()*.14 });
    }
    for (const z of foes()) {
      const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw, d = near(z, p);
      if (d < 7 && (Math.cos(a) > .9 || d < 1.8 && Math.cos(a) > .5) && World.visible(p, z)) { z.burn = 2.5; damage(z, g.dmg, true); }
    }
  }
  function fireRound() {
    const p = S.p, g = p.guns[p.cur], eye = 1.65 + p.y;
    if (g.ammo <= 0) { p.burst = 0; return; }
    g.ammo--; p.kick = g.boom || g.cls === 'sniper' || g.cls === 'shotgun' ? .16 : .06; p.flash = .06;
    SFX.shot(1, g.cls);
    if (document.body.classList.contains('touch')) {   // bantuan bidik ringan
      let best = null, bd = input.aim ? .08 : .15;
      for (const z of foes()) {
        const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        if (da < bd && World.visible(p, z)) { bd = da; best = z; }
      }
      if (best) { p.yaw = Math.atan2(-(best.x-p.x), -(best.z-p.z)); p.pitch = Math.atan2((low(best) ? .4 : 1.3*girth(best)) - eye, near(best, p)); }
    }
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw), muzzle = [p.x + cy*.18 - sy*.8, eye - .18, p.z - sy*.18 - cy*.8];
    for (let k = 0; k < g.pellets; k++) {
      const sp = g.spread*(input.aim ? .35 : 1);
      const yaw = p.yaw + (Math.random()-.5)*sp*2, pitch = p.pitch + (Math.random()-.5)*sp*2;
      const dx = -Math.sin(yaw)*Math.cos(pitch), dy = Math.sin(pitch), dz = -Math.cos(yaw)*Math.cos(pitch);
      if (g.boom) { S.rockets.push({ x:muzzle[0], y:muzzle[1] + .08, z:muzzle[2], vx:dx*g.speed, vy:dy*g.speed + (g.cls === 'launcher' ? 3 : 0), vz:dz*g.speed, g:g.cls === 'launcher' ? 12 : g.cls === 'crossbow' ? 3 : 0, boom:g.boom, dmg:g.dmg, t:3, cls:g.cls }); continue; }
      const wall = World.ray(p.x, eye, p.z, dx, dy, dz), hits = [];
      if (S.sand && wall < 79) Sandbox.shotAt(p.x + dx*(wall + .05), eye + dy*(wall + .05), p.z + dz*(wall + .05));
      for (const z of foes()) {
        const w = girth(z);
        const h2 = dx*dx + dz*dz || 1e-9, t = ((z.x-p.x)*dx + (z.z-p.z)*dz) / h2;
        if (t < 0 || t > wall) continue;
        const off = Math.hypot(p.x + dx*t - z.x, p.z + dz*t - z.z), y = eye + dy*t;
        if (off < .42*w + (low(z) ? .2 : 0) && y > 0 && y < height(z)) hits.push({ z, t, head: !low(z) && y > (z.mon ? MON[z.type].eye - .25 : 1.45*w), y });
      }
      hits.sort((a,b) => a.t - b.t);
      const used = g.pierce ? hits.slice(0,5) : hits.slice(0,1);
      for (const h of used) {
        burst(h.z.x, h.y, h.z.z, [.75,.05,.03], h.head ? 9 : 3);
        if (g.fx === 'burn') h.z.burn = 3;
        if (g.fx === 'slow') h.z.slow = 2.5;
        if (g.fx === 'chain' && !h.z.mon) chain(h.z, g.dmg*.7);
        damage(h.z, g.dmg*(h.head ? 2.2 : 1), true, h.head);
      }
      const len = used.length && !g.pierce ? used[0].t : wall, endP = [p.x + dx*len, eye + dy*len, p.z + dz*len];
      if (!used.length) burst(p.x+dx*(wall-.1), eye+dy*(wall-.1), p.z+dz*(wall-.1), [1,.8,.35], 3, 2);
      const special = g.r === 3 || g.pierce;
      if (special || Math.random() < .5) S.beams.push({ a:muzzle, b:endP, w:special ? .05 : .016, c:g.r === 3 ? g.skin[1] : [1,.85,.45], life:special ? .09 : .045 });
    }
  }
  function chain(from, dmg) {
    let a = from; const seen = new Set([from]);
    for (let i = 0; i < 4; i++) {
      const b = S.zombies.find(z => !seen.has(z) && z.hp > 0 && near(z, a) < 5);
      if (!b) return;
      seen.add(b); S.beams.push({ a:[a.x,1.3,a.z], b:[b.x,1.3,b.z], w:.07, c:[.45,.85,1], life:.14 });
      damageZombie(b, dmg, true); a = b;
    }
  }
  function reload() {
    const p = S.p, g = p.guns[p.cur];
    if (!g || !g.res || p.reloading > 0 || g.ammo >= g.mag || g.reserve <= 0) return;
    p.reloading = p.rd = g.reload*(S.perk.quick ? .5 : 1); SFX.reload(); if (Math.random() < .12) quip('reload');
  }
  // pilih senjata langsung dari deretan ikon
  function pick(i) {
    const p = S?.p; if (!p || !p.guns[i] || i === p.cur || p.healing) return;
    p.cur = i; p.reloading = 0; p.cool = .25; p.burst = 0; SFX.reload();
  }

  // ---------- interaksi ----------
  function context() {
    const p = S.p;
    if (p.healing || S.anim || S.bite || S.ghost) return null;
    if (p.hidden) return { text:T('Keluar dari loker','Leave the locker'), run() { p.x = p.hidden.x; p.z = p.hidden.z; p.hidden = null; SFX.door(); } };
    const m = stage();
    const it = S.items.find(i => near(i, p) < (i.type === 'door' ? 2.4 : 2.2) && i.type !== 'goal');
    if (it?.type === 'mark') return { text:`${T('Bicara dengan','Talk to')} ${nameOf(it.npc.name)}`, run() {
      S.items = []; const q = m.npc; SFX.buy();
      hooks.scene(q.lines, it.npc, () => {
        if (WEAPONS[q.give]) { addGun(q.give); hooks.toast(`+ ${WEAPONS[q.give].name}`); }
        else if (q.give === 'ammo') { refill(); hooks.toast(T('+ Amunisi','+ Ammo')); }
        else if (q.give) { p[q.give] = Math.min(5, p[q.give] + 2); hooks.toast('+2 ' + (q.give === 'pill' ? 'Painkiller' : T('Perban','Bandage'))); }
        if (q.lines.some(l => l[3]?.die === it.npc.name)) it.npc.fall = 1;
        nextStage();
      }); } };
    if (it?.type === 'loot') return { text:T('Ambil senjata dari mayat','Take the weapon from the body'), run() { S.items = []; addGun(it.gun); SFX.reload(); hooks.toast(`+ ${WEAPONS[it.gun].name}`); S.corpses.push({ soldier:1, x:it.x, z:it.z }); S.progress = 1; } };
    if (it?.type === 'pick') return { text:`${T('Ambil','Take')} ${T(...ITEMS[it.kind])}`, run() { S.items.splice(S.items.indexOf(it), 1); S.progress++; SFX.buy(); if (it.kind === 'phone') ring(3, 'Ryan'); if (it.kind === 'tape') SFX.whisper(0); } };
    if (it?.type === 'gen' && !it.on) return { text:T('Nyalakan','Activate'), run() { it.on = true; S.progress++; SFX.power(); SFX.roar(.4); for (let i = 0; i < 2; i++) spawn(pickType()); } };
    if (it?.type === 'door') return { text:T('Buka pintu','Open the door'), run() { S.anim = { kind:'door', t:0, dur:2.4, to:m.to }; p.reloading = 0; input.aim = input.fire = false; S.chasers = []; S.chase = false; SFX.door(); } };
    const locker = World.info.lockers.find(l => !l.broken && near(l, p) < 1.7);
    if (locker && S.chasers.length) return { text:T('Sembunyi di loker','Hide in locker'), run() {
      // kalau ada yang melihatmu masuk, dia akan datang menjebol lokernya
      const seen = S.chasers.find(c => c.chase && (near(c, p) < 6 || near(c, p) < 18 && World.visible(c, p)));
      p.hidden = { x:p.x, z:p.z, locker, seen }; p.x = locker.x; p.z = locker.z; p.y = 0; SFX.door(); quip('hide');
    } };
    const who = S.npcs.find(n => n.bark !== undefined && near(n, p) < 2);
    if (who) return { text:T('Bicara','Talk'), run() { hooks.say('Survivor', T(...BARKS[who.bark++ % BARKS.length])); } };
    const by = o => o && Math.hypot(o.fx - p.x, o.fz - p.z) < 1.5;
    const pay = cost => { if (S.points < cost) { hooks.say('System', T('Poin belum cukup.','Not enough points.')); return false; } S.points -= cost; SFX.buy(); return true; };
    const wall = S.walls.find(by);
    if (wall) {
      const have = p.guns.find(g => g.key === wall.key), name = WEAPONS[wall.key].name, cost = have ? wall.cost >> 1 : wall.cost;
      if (have && !Number.isFinite(have.res)) return { text:T('{0} sudah kamu bawa','You already carry the {0}', name), run() {} };
      return { text: have ? T('Isi peluru {0} — {1} poin','Ammo for {0} — {1} pts', name, cost) : T('Beli {0} — {1} poin','Buy {0} — {1} pts', name, cost),
        run() { if (!pay(cost)) return; if (have) { have.ammo = have.mag; have.reserve = have.res; } else addGun(wall.key); } };
    }
    const drink = S.perks.find(by);
    if (drink) {
      const P = PERKS[drink.id];
      if (S.perk[drink.id]) return { text:T('{0}: sudah diminum','{0}: already drunk', tr(P.name)), run() {} };
      return { text:T('{0} — {1} poin','{0} — {1} pts', tr(P.name), P.cost), run() {
        if (!pay(P.cost)) return; S.perk[drink.id] = 1; if (drink.id === 'tank') { p.max += 100; p.hp = p.max; }
        SFX.power(); hooks.toast(tr(P.say)); } };
    }
    if (by(S.forge)) {
      const g = p.guns[p.cur], up = g.up || 0;
      if (!g.res) return { text:T('Mesin Upgrade: pegang senjata dulu','Upgrade machine: hold a weapon first'), run() {} };
      if (up >= UPGRADE.length) return { text:T('{0} sudah maksimal','{0} is maxed out', g.name), run() {} };
      return { text:T('Upgrade {0} — {1} poin','Upgrade {0} — {1} pts', g.name, UPGRADE[up]), run() {
        if (!pay(UPGRADE[up])) return;
        g.up = up + 1; g.dmg *= 2; g.name = WEAPONS[g.key].name + ' +' + g.up;
        if (g.mag > 1) g.mag = Math.ceil(g.mag*1.4);
        if (Number.isFinite(g.res)) { g.res = Math.ceil(g.res*1.4); g.reserve = g.res; }
        g.ammo = g.mag; p.reloading = 0; p.cool = .5; SFX.jackpot(3); hooks.toast(`${g.name}!`); } };
    }
    if (S.crate && near(S.crate, p) < 2.8) {
      const box = S.box;
      if (box.state === 'spin') return { text:T('Gacha berputar...','Spinning...'), run() {} };
      if (box.state === 'ready') { const w = WEAPONS[box.id]; return { text:`${T('Ambil','Take')} ${w.name} [${T(RARITY[w.r].name, RARITY[w.r].en)}]`, run() {
        addGun(box.id); p.guns[p.cur].reserve = w.res; p.reloading = 0; p.cool = .3; box.state = 'idle'; SFX.buy();
        if (++box.uses >= 3) { box.uses = 0; S.crate = World.randomSpot(p.x, p.z, 16, 40); hooks.toast(T('Kotak Gacha pindah!','The Gacha Box moved!')); } } }; }
      return { text:T('Gacha Senjata — 950 poin','Weapon Gacha — 950 pts'), run() {
        if (S.points < 950) return hooks.say('System', T('Poin belum cukup.','Not enough points.'));
        S.points -= 950; SFX.buy(); box.state = 'spin'; box.t = 2.6; box.next = 0; } };
    }
    if (S.ammo && near(S.ammo, p) < 2.8) return { text:T('Isi amunisi — 500 poin','Refill ammo — 500 pts'), run() {
      if (S.points < 500) return hooks.say('System', T('Poin belum cukup.','Not enough points.'));
      S.points -= 500; SFX.buy(); p.nades = 2; for (const g of p.guns) if (g.res) { g.reserve = g.res; g.ammo = g.mag; } } };
    return null;
  }
  const SUP = { bandage:['Perban','Bandage'], pill:['Painkiller','Painkiller'], battery:['Baterai','Battery'], ammo:['Amunisi','Ammo'] };
  function take(kind) {
    const p = S.p;
    if (kind === 'ammo') { if (!refill()) return false; }
    else { const k = kind === 'battery' ? 'spare' : kind; if (p[k] >= 5) return false; p[k]++; }
    SFX.buy(); hooks.toast('+ ' + T(...SUP[kind])); return true;
  }
  // memakai perban / painkiller butuh waktu
  function startHeal(kind) {
    const p = S.p;
    if (p.healing || p.hidden || S.ch.zombie) return;
    if (p[kind] <= 0) return hooks.toast(kind === 'bandage' ? T('Perban habis!','No bandages left!') : T('Painkiller habis!','No painkillers left!'));
    if (p.hp >= p.max && !(kind === 'bandage' && p.bleed)) return hooks.toast(T('Darah masih penuh.','Health is full.'));
    p.healing = { kind, t:0, dur: kind === 'bandage' ? 2.8 : 2, cue:0 }; p.reloading = 0; p.burst = 0; input.aim = false;
  }
  function updateHeal(dt) {
    const p = S.p, h = p.healing;
    if (p.regen > 0) { const v = Math.min(p.regen, 4*dt); p.regen -= v; p.hp = Math.min(p.max, p.hp + v); }
    p.calm -= dt;
    if (p.bleed && p.hp > 12) p.hp = Math.max(12, p.hp - 1.2*dt);
    if (!h) return;
    h.t += dt;
    if (h.t >= h.cue) { h.cue += h.kind === 'bandage' ? .42 : .55; SFX[h.kind === 'bandage' ? 'wrap' : 'pills'](); }
    if (h.t < h.dur) return;
    p[h.kind]--; p.healing = null; p.cool = .25; SFX.breath(1, true);
    if (h.kind === 'bandage') { p.hp = Math.min(p.max, p.hp + 35); p.bleed = false; }
    else { p.hp = Math.min(p.max, p.hp + 15); p.regen = 25; p.calm = 15; }
  }
  const ring = (dur, who) => { if (S && !S.ch.zombie) S.phone = { t:dur, dur, who }; };

  // ---------- suasana & cuaca ----------
  function atmosphere(dt) {
    const p = S.p; let d = 99; for (const c of S.chasers) d = Math.min(d, near(c, p));
    const danger = Math.max(S.chase ? .8 : 0, 1 - d/18, p.hp < 35 ? .6 : 0);
    if ((S.heart -= dt) <= 0 && danger > .2) { S.heart = 1.2 - danger*.7; SFX.heart(.5 + danger*.9); }
    if ((S.breath -= dt) <= 0) { const hard = p.stamina < .4 || danger > .6; S.breathOut = !S.breathOut; S.breath = hard ? .8 : 2.4; if (hard || p.hidden) SFX.breath(hard ? 1 : .4, S.breathOut); }
    if ((S.amb -= dt) <= 0) { S.amb = 5 + Math.random()*9; const r = Math.random(), side = Math.random()*2 - 1; if (r < .3) SFX.creak(side); else if (r < .5) SFX.drip(side); else if (r < .72) SFX.whisper(side); else if (r < .86) SFX.scream(.22, side); else SFX.moan(.3, side); }
    if (S.phone && (S.phone.t -= dt) <= 0) S.phone = null;
    if (p.nv && (p.bat -= 1.5*dt) <= 0) { if (p.spare > 0) { p.spare--; p.bat = 100; SFX.reload(); hooks.toast(T('Ganti baterai','Battery swapped')); } else { p.bat = 0; p.nv = false; hooks.toast(T('BATERAI HABIS','BATTERY DEAD')); } }
    for (const s of S.supplies) if (!s.got && near(s, p) < 1.5 && !p.hidden && take(s.kind)) s.got = true;
    S.supplies = S.supplies.filter(s => !s.got);
    if ((S.supplyT -= dt) <= 0 && !S.ch.zombie && S.map !== 'ruang') { S.supplyT = 40; if (S.supplies.length < 9) S.supplies.push({ kind:S.boss ? 'ammo' : rand(['bandage','battery','battery','pill']), ...unseen(10, 30) }); }
  }
  function weatherTick(dt) {
    S.flash = Math.max(0, S.flash - dt*3);
    if (S.ch.weather !== 'badai') return;
    if ((S.boltT -= dt) <= 0) { S.boltT = 7 + Math.random()*11; if (!World.info.indoor) S.flash = 1; S.rumble = .35 + Math.random(); }
    if (S.rumble > 0 && (S.rumble -= dt) <= 0) SFX.thunder(World.info.indoor ? .35 : .9);
  }

  // ---------- makhluk pengejar ----------
  const CHASERS = ['jagal','jangkung','merayap','pengantin','mekar'];
  function summon(type, q) {
    const hp = MON[type].hp*DIFF[S.diff].hp;
    q = q || unseen(20, 32);
    S.chasers.push({ mon:1, type, x:q.x, z:q.z, yaw:0, walk:0, cool:0, memory:0, goal:null, stuck:0, wake:2.5, stun:0, voice:0, hp, max:hp, burn:0, slow:0, hurt:0 });
    SFX[MON[type].sound](1, 0); SFX.stinger(); hooks.toast(T('SINYAL HILANG... SESUATU MENDEKAT','SIGNAL LOST... SOMETHING IS COMING'));
  }
  function chasers(dt) {
    const m = stage();
    const want = [m.chase, m.chase2].filter(Boolean);
    if (S.ch.survival && !S.sand && S.wave >= 3) { want.push(CHASERS[(S.wave/3|0) % 5]); if (S.wave >= 9) want.push(CHASERS[((S.wave/3|0) + 2) % 5]); }
    if (S.sand?.monsters) want.push(CHASERS[(S.t/60|0) % 5]);
    if (want.length && (S.chaseWait -= dt) <= 0) {
      for (const type of want) if (!S.chasers.some(c => c.type === type) && !(S.t < S.back[type]) && !((S.ch.survival) && S.chasers.length >= want.length)) summon(type);
      S.chaseWait = 3;
    }
    let any = false;
    for (const c of S.chasers) { monsterAI(c, dt); any = any || c.chase; }
    if (any && !S.chase) { SFX.stinger(); hooks.toast(T('DIA MELIHATMU! LARI!','IT SEES YOU! RUN!')); quip('chase'); }
    S.chase = any;
  }
  // pengejar yang melihatmu masuk loker menghantamnya sampai jebol
  function smash(z, dt) {
    const p = S.p, h = p.hidden, L = h.locker, d = near(z, L); z.chase = true; z.cool -= dt;
    if (d > 1.7) {
      let gx = L.x, gz = L.z; if (!World.visible(z, h)) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; }
      const q = Math.hypot(gx - z.x, gz - z.z) || 1, v = MON[z.type].spd*.8;
      World.move(z, (gx - z.x)/q*v*dt, (gz - z.z)/q*v*dt, .35, 1.15); z.walk += v*dt*3; z.yaw = Math.atan2(gx - z.x, gz - z.z);
      if ((z.lost = (z.lost || 0) + dt) > 10) { h.seen = null; z.lost = 0; }
      return;
    }
    z.lost = 0; z.yaw = Math.atan2(L.x - z.x, L.z - z.z);
    if ((z.bang = (z.bang ?? .8) - dt) > 0) return;
    z.bang = .9; L.hp--; L.hit = .3; SFX.thud(); SFX.boom(.45); S.shake = .35; z.walk += 1.6;
    if (L.hp > 0) return hooks.toast(T('DIA MENGHANTAM LOKERMU! KELUAR SEKARANG!','IT IS SMASHING YOUR LOCKER! GET OUT NOW!'));
    World.breakLocker(L); p.x = h.x; p.z = h.z; p.hidden = null; SFX.door(); z.cool = 1.6;
    hooks.toast(T('LOKERNYA JEBOL!','THE LOCKER IS WRECKED!')); quip('locker', 1); hurtPlayer(MON[z.type].dmg*.6);
  }
  // muncul lebih dekat, tepat di belakang pemain
  function creep(z, d) {
    const p = S.p, far = Math.max(3, Math.min(14, d*.55));
    for (const off of [0, .5, -.5, 1, -1]) {
      const a = p.yaw + off, q = { x:p.x + Math.sin(a)*far, z:p.z + Math.cos(a)*far };
      if (World.blocked(q.x, q.z, .4) || !World.visible(p, q)) continue;
      z.x = q.x; z.z = q.z; z.yaw = Math.atan2(p.x - q.x, p.z - q.z); z.chase = true; z.memory = 4; z.cool = Math.max(z.cool, .9);
      z.creep = 3 + Math.random()*2.5 - S.diff*.4; SFX.whisper(pan(z)); SFX[MON[z.type].sound](.8, pan(z)); return;
    }
    z.creep = .6;
  }
  function monsterAI(z, dt) {
    const p = S.p, M = MON[z.type], d = near(z, p);
    z.hurt -= dt; z.burn -= dt; z.slow -= dt;
    if (z.burn > 0) { damageChaser(z, 45*dt, true, p, true); if (z.hp <= 0) return; }
    if (z.wake > 0) { z.wake -= dt; return; }
    if ((z.voice -= dt) <= 0) { z.voice = 2.2 + Math.random()*3; SFX[M.sound](Math.max(.12, loud(z)), pan(z)); }
    if (z.stun > 0) { z.stun -= dt; return; }
    if (S.freeze) return;
    if (p.hidden && p.hidden.seen === z) return smash(z, dt);
    // Si Pengantin membeku saat dipandang
    // saat pemain jadi hantu, makhluk memburu bot
    if (S.ghost) {
      let prey = null, pd = 30; for (const b of S.bots) if (!(b.down > 0)) { const q = near(z, b); if (q < pd) { pd = q; prey = b; } }
      z.chase = false;
      if (prey) {
        if (pd > 1.8) { let gx = prey.x, gz = prey.z; const q = pd || 1; World.move(z, (gx - z.x)/q*M.spd*dt, (gz - z.z)/q*M.spd*dt, .35, 1.15); z.walk += M.spd*dt*3; }
        else if ((z.cool -= dt) <= 0) { z.cool = 1.7; hurtBot(prey, M.dmg); SFX[M.sound](loud(z), pan(z)); }
        z.yaw = Math.atan2(prey.x - z.x, prey.z - z.z);
      }
      return;
    }
    z.frozen = M.shy && !p.hidden && d > 2 && d < 20 && Math.cos(Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw) > .75 && World.visible(p, z);
    if (z.frozen) { z.chase = false; return; }
    if (M.eternal) {
      // di mode bertahan dia pergi sendiri setelah beberapa saat (tanpa mati)
      if (S.ch.survival && !S.sand && (z.age = (z.age || 0) + dt) > 80) { S.chasers = S.chasers.filter(c => c !== z); S.back[z.type] = S.t + 90; burst(z.x, 1.2, z.z, [.9,.9,1], 24, 3); return; }
      const behind = Math.cos(Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw) < .25;
      z.creep = (z.creep ?? 2) - dt;
      if (behind && !p.hidden && z.creep <= 0 && d > 3.6 && d < 30) creep(z, d);
    }
    const see = p.crouch ? .5 : 1;
    const hears = M.ears && p.running && d < 26;
    const sees = !p.hidden && (hears || d < 8*see || d < M.see*see && World.visible(z, p));
    if (sees) { z.chase = true; z.memory = 4; }
    else if ((z.memory -= dt) <= 0 || p.hidden) z.chase = false;
    let gx, gz, speed;
    if (z.chase) {
      gx = p.x; gz = p.z; speed = M.spd*(M.burst ? .65 + Math.max(0, Math.sin(S.t*2.4))*.75 : 1)*(.9 + DIFF[S.diff].spd*.1);
      if (!World.visible(z, p)) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; }
    } else {
      if (!z.goal || near(z, z.goal) < 2 || (z.stuck += dt) > 7) { z.goal = Math.random() < .6 ? World.randomSpot(p.x, p.z, 8, 20) : World.randomSpot(z.x, z.z, 12); z.stuck = 0; }
      gx = z.goal.x; gz = z.goal.z; speed = 1.9;
    }
    if (z.slow > 0) speed *= .5;
    const q = Math.hypot(gx - z.x, gz - z.z) || 1, ox = z.x, oz = z.z;
    World.move(z, (gx - z.x)/q*speed*dt, (gz - z.z)/q*speed*dt, .35, 1.15);
    if (!z.chase && Math.hypot(z.x-ox, z.z-oz) < speed*dt*.3) z.stuck += dt*8;
    z.yaw = Math.atan2(gx - z.x, gz - z.z); z.walk += speed*dt*3; z.cool -= dt;
    if ((z.stepT = (z.stepT || 0) - dt) <= 0) { z.stepT = 1.5/speed; SFX.step(3.5*loud(z), pan(z)); }
    if (!p.hidden && d < 1.8 && z.cool <= 0) { z.cool = 1.7; hurtPlayer(M.dmg); S.shake = .45; SFX.scream(1, pan(z)); SFX[M.sound](1, pan(z)); }
  }

  // ---------- gigitan ----------
  function startBite(z) {
    const p = S.p;
    S.bite = { z, n:0, need:7 + S.diff*2, t:0, tick:0 }; p.reloading = 0; p.burst = 0; p.healing = null; input.aim = input.fire = false;
    SFX.chew(); S.shake = .3; hooks.toast(T('GIGINYA NANCAP DI TANGANMU! KETUK-KETUK!','TEETH IN YOUR HAND! TAP TAP TAP!')); quip('bite', 1);
  }
  function updateBite(dt) {
    const b = S.bite, p = S.p; if (!b) return;
    const z = b.z;
    if (z.hp <= 0 || !S.zombies.includes(z)) { S.bite = null; S.biteCool = S.t + 6; return; }
    z.x = p.x - Math.sin(p.yaw)*.8; z.z = p.z - Math.cos(p.yaw)*.8; z.yaw = p.yaw;
    b.t += dt; b.n = Math.max(0, b.n - dt*1.3);
    if (b.t*1.7 > b.tick) { b.tick++; SFX.chew(); }
    drain((2.4 + S.diff*1.2)*dt);
  }
  function tapBite() {
    const b = S.bite, p = S.p; if (!b) return;
    b.n++; S.shake = .07; SFX.thud();
    if (b.n < b.need) return;
    const z = b.z; S.bite = null; S.biteCool = S.t + 9; z.cool = 2.2;
    for (let i = 0; i < 6; i++) World.move(z, -Math.sin(p.yaw)*.25, -Math.cos(p.yaw)*.25, .35);
    hooks.toast(T('LEPAS!','GOT IT OFF!')); quip('free'); damageZombie(z, 70, true);
  }

  // ---------- bot teman ----------
  function addBot(id) {
    const B = BOTS[id]; if (!B || (!S.sand && (S.bots.some(b => b.id === id) || S.bots.length >= 3))) return;
    const look = Dialog.look(B.name) || {};
    S.bots.push({ id, name:B.name, x:S.p.x, z:S.p.z + 2, yaw:0, walk:0, col:look.col || [.5,.5,.6], face:look.face || 'face1', npc:look.npc, gun:B.gun, hp:B.hp, max:B.hp, cool:1, fx:0, down:0, think:Math.random()*.3, tgt:null, cine:1 });
    return S.bots[S.bots.length - 1];
  }
  function hurtBot(b, d) {
    if (b.down > 0 || d <= 0) return;
    b.hp -= d; if (b.hp > 0) return;
    b.hp = 0; b.down = 14; b.fall = 0; b.tgt = null; hooks.toast(`${nameOf(b.name)} ${T('tumbang!','is down!')}`); quip('botDown', 1, b.name);
  }
  function updateBots(dt) {
    const p = S.p;
    S.bots.forEach((b, i) => {
      const B = BOTS[b.id]; b.fx -= dt; b.cool -= dt;
      if (b.down > 0) { b.down -= dt; b.fall = Math.min(1, b.fall + dt*3); if (b.down <= 0) { b.hp = b.max*.6; b.fall = undefined; quip('botUp', 1, b.name); } return; }
      b.hp = Math.min(b.max, b.hp + 3*dt);
      if ((b.think -= dt) <= 0) {
        b.think = .3 + Math.random()*.15; let best = null, bd = B.melee ? 9 : B.range;
        for (const z of foes()) { if (z.hp <= 0) continue; const d = near(z, b); if (d < bd && World.visible(b, z)) { bd = d; best = z; } }
        b.tgt = best;
      }
      const t = b.tgt && b.tgt.hp > 0 && (b.tgt.mon ? S.chasers : S.zombies).includes(b.tgt) ? b.tgt : null;
      // barisan melingkar di belakang pemain; bot yang diperintah menunggu di posnya
      const ring = i/6 | 0, a = p.yaw + (ring || i > 2 ? 1.5 + (i % 6)*.66 + ring*.3 : [2.3,-2.3,3.14][i % 3]), wide = 2.4 + ring*1.3;
      const stay = S.sand && S.order !== 'follow' && b.post, home = stay ? b.post : { x:p.x - Math.sin(a)*wide, z:p.z - Math.cos(a)*wide };
      const far = stay ? near(b, b.post) : near(b, p);
      if (far > 24 && !stay && !S.ghost) Object.assign(b, World.free(p.x, p.z));
      let gx = home.x, gz = home.z, go = near(b, home) > 1.2 && (stay || far > 2);
      if (t && B.melee && near(t, p) < 11) { gx = t.x; gz = t.z; go = near(t, b) > B.range*.8; }
      else if (go && !stay && far > 3 && !World.visible(b, p)) { const n = World.steer(b.x, b.z); if (n) [gx, gz] = n; }
      if (go) { const q = Math.hypot(gx - b.x, gz - b.z) || 1, v = far > 7 ? 6 : 4; World.move(b, (gx - b.x)/q*v*dt, (gz - b.z)/q*v*dt, .3, 1.15); b.walk += v*dt*2.6; }
      b.yaw = t ? Math.atan2(t.x - b.x, t.z - b.z) : go ? Math.atan2(gx - b.x, gz - b.z) : stay ? b.yaw : p.yaw + Math.PI;
      if (!t || b.cool > 0 || near(t, b) > B.range) return;
      b.cool = B.rate*(.9 + Math.random()*.3); b.fx = .06;
      if (B.melee) { burst(t.x, 1.2, t.z, [.8,.05,.03], 3); if (b.id === 'kevin') SFX.saw(.35*loud(b)); else SFX.chop(); }
      else if (B.fire) { for (let k = 0; k < 2 && S.fx.length < quality().fx; k++) S.fx.push({ x:b.x, y:1.3, z:b.z, vx:(t.x - b.x)*2 + Math.random() - .5, vy:1, vz:(t.z - b.z)*2 + Math.random() - .5, c:[1,.6,.1], life:.4, s:.16 }); t.burn = 2; SFX.flame(.3*loud(b)); }
      else { SFX.shot(.35*loud(b), WEAPONS[B.gun].cls, pan(b)); S.beams.push({ a:[b.x, 1.35, b.z], b:[t.x, 1.2, t.z], w:.015, c:[1,.85,.45], life:.05 }); if (Math.random() > .8) return; }
      damage(t, B.dmg, false, false, b);
    });
  }

  // ---------- keterampilan bos ----------
  function lob(z, p, spread) {
    const fly = 1.3, tx = p.x + (Math.random()-.5)*spread, tz = p.z + (Math.random()-.5)*spread;
    S.spits.push({ kind:'balloon', x:z.x, y:2.6, z:z.z, vx:(tx - z.x)/fly, vy:(3*fly*fly - 2.6)/fly, vz:(tz - z.z)/fly, t:3, dmg:16, hue:rand([[1,.2,.25],[.2,.6,1],[1,.85,.15],[.4,.95,.4]]) });
  }
  function shot(z, kind, angle, v, dmg) { S.spits.push({ kind, x:z.x, y:1.55, z:z.z, vx:Math.sin(angle)*v, vy:0, vz:Math.cos(angle)*v, g:0, t:2.4, dmg }); }
  // mengembalikan true kalau bos sedang sibuk dan tidak berjalan seperti biasa
  function bossSkill(z, Z, td, see, dt) {
    const p = S.p, aim = Math.atan2(p.x - z.x, p.z - z.z);
    z.skill2 = (z.skill2 ?? 8) - dt;
    if (p.hidden) return false;
    if (Z.skill === 'charge') {
      if (z.dash > 0) { z.dash -= dt; World.move(z, z.dx*12*dt, z.dz*12*dt, .4, 1.15); z.walk += dt*30; if (!z.landed && near(z, p) < 2.1) { z.landed = 1; hurtPlayer(Z.dmg*1.2); S.shake = .5; } return true; }
      if (z.tele > 0) { z.tele -= dt; if (z.tele <= 0) { z.dash = 1.2; z.landed = 0; } return true; }
      if (z.skill <= 0 && see && td > 4 && td < 24) { z.skill = 6; z.tele = .9; z.dx = (p.x - z.x)/td; z.dz = (p.z - z.z)/td; z.yaw = aim; SFX.roar(.8); hooks.toast(T('DIA MAU MENYERUDUK! MINGGIR!','INCOMING CHARGE! MOVE!')); return true; }
    } else if (Z.skill === 'balloons') {
      if (z.skill <= 0 && td < 30) { z.skill = 3.8; for (let i = 0; i < 3; i++) lob(z, p, i ? 6 : 1); SFX.scream(.35, pan(z)); }
      if (z.skill2 <= 0) { z.skill2 = 13; for (let i = 0; i < 2; i++) spawn('clown', World.free(z.x + i*2 - 1, z.z + 1)); }
    } else if (Z.skill === 'shock') {
      if (z.tele > 0) { z.tele -= dt; if (z.tele <= 0) { S.rings.push({ x:z.x, z:z.z, r:1, max:17, dmg:24 }); SFX.boom(1); S.shake = .3; } return true; }
      if (z.skill <= 0 && td < 18) { z.skill = 6.5; z.tele = .9; SFX.scream(.9, pan(z)); hooks.toast(T('BERITA KILAT! LOMPATI GELOMBANGNYA!','BREAKING NEWS! JUMP OVER THE WAVE!')); return true; }
      if (z.skill2 <= 0) { z.skill2 = 11; const q = unseen(7, 13); burst(z.x, 1.5, z.z, [.3,.8,1], 30, 5); z.x = q.x; z.z = q.z; burst(z.x, 1.5, z.z, [.3,.8,1], 30, 5); SFX.stinger(); }
    } else if (Z.skill === 'papers') {
      if (z.filing > 0) { z.filing -= dt; z.hp = Math.min(z.max, z.hp + z.max*.04*dt); if (Math.random() < dt*14) burst(z.x, 2.2, z.z, [.96,.93,.84], 1, 2); return true; }
      if (!z.filed && z.hp < z.max*.5) { z.filed = 1; z.filing = 3.5; hooks.toast(T('DIA MENGAJUKAN KLAIM KESEHATAN! HENTIKAN!','HE IS FILING A HEALTH CLAIM! STOP HIM!')); return true; }
      if (z.skill <= 0 && see && td < 28) { z.skill = 4.2; for (let i = -2; i <= 2; i++) shot(z, 'paper', aim + i*.16, 11, 9); SFX.reload(); }
      if (z.skill2 <= 0) { z.skill2 = 12; for (let i = 0; i < 2; i++) spawn('clerk', World.free(z.x + i*2 - 1, z.z + 1)); }
    } else if (Z.skill === 'sandal') {
      if (!z.mad && z.hp < z.max*.4) { z.mad = 1; SFX.roar(1); hooks.toast(T('DIA INGAT KAMU NUNGGAK SEWA! CEPAT LARI!','SHE REMEMBERED YOUR RENT IS LATE! RUN!')); }
      if (z.mad) z.rage = 1;
      if (z.skill2 <= 0 && td < 5) { z.skill2 = 6; S.rings.push({ x:z.x, z:z.z, r:.5, max:6, dmg:20 }); SFX.boom(.8); S.shake = .3; }
      if (z.skill <= 0 && see && td > 3 && td < 26) { z.skill = z.mad ? 1 : 1.9; shot(z, 'sandal', aim + (Math.random()-.5)*.08, 15, 11); SFX.chop(); }
    }
    return false;
  }
  function spawnBoss(type) { S.boss = spawn(type, unseen(13, 24)); SFX.roar(1); hooks.toast(`!! ${tr(ZTYPES[type].name)} !!`); quip('boss', 1); }

  // ---------- mode zombie: bermutasi jadi mini bos ----------
  function slam(dmg) {
    const p = S.p; S.rings.push({ x:p.x, z:p.z, r:.5, max:8, own:1 }); S.shake = .55; SFX.boom(1);
    for (const e of foes()) if (near(e, p) < 7) { burst(e.x, 1.2, e.z, [.8,.05,.03], 8); damage(e, dmg, true, false, p); }
  }
  function mutate() {
    const p = S.p; if (S.mega > 0 || S.rage < RAGE) return;
    S.rage = 0; S.mega = 22; S.slam = 1; p.max = 650; p.hp = p.max;
    SFX.roar(1); slam(200); hooks.toast(T('KAMU JADI MINI BOS!','YOU ARE A MINI BOSS!')); quip('zmega', 1);
  }
  function updateMega(dt) {
    const p = S.p; S.slam -= dt;
    if (S.mega > 0 && (S.mega -= dt) <= 0) { S.mega = 0; p.max = 260; p.hp = Math.min(p.hp, p.max); hooks.toast(T('Kembali ke ukuran biasa.','Back to normal size.')); }
  }

  // ---------- bertahan tanpa akhir ----------
  function waves() {
    const w = 1 + (S.t/45|0);
    if (w === S.wave) return;
    S.wave = w; S.points += 200; S.p.nades = Math.min(4, S.p.nades + 1); SFX.stinger();
    hooks.toast(T('GELOMBANG {0}','WAVE {0}', w)); quip('wave', 1);
    if (w % 3 === 0 && !(S.boss && S.boss.hp > 0)) spawnBoss(BOSSES[(w/3 - 1) % BOSSES.length]);
  }
  // perintah panel sandbox
  function sandbox(cmd, arg) {
    if (!S?.sand) return;
    const s = S.sand, p = S.p;
    if (cmd === 'spawn') { if (ZTYPES[arg].boss || arg === 'boss') spawnBoss(arg); else for (let i = 0; i < 3; i++) spawn(arg, unseen(7, 14)); }
    if (cmd === 'mon') { S.chasers = S.chasers.filter(c => c.type !== arg); delete S.back[arg]; summon(arg, unseen(12, 22)); }
    if (cmd === 'gun') addGun(arg);
    if (cmd === 'bot') { if (S.bots.some(b => b.id === arg)) S.bots = S.bots.filter(b => b.id !== arg); else { if (S.bots.length >= 3) S.bots.shift(); addBot(arg); const b = S.bots[S.bots.length - 1]; Object.assign(b, World.free(p.x, p.z + 2)); } }
    if (cmd === 'clear') { S.zombies = []; S.chasers = []; S.pools = []; S.rings = []; S.spits = []; S.boss = null; S.bite = null; }
    if (cmd === 'heal') { p.hp = p.max; p.bleed = false; p.bandage = p.pill = 5; p.nades = 4; for (const g of p.guns) if (g.res) { g.ammo = g.mag; g.reserve = Math.max(g.reserve, g.res); } }
    if (cmd === 'set') { Object.assign(s, arg); Store.data.sand = { ...s }; Store.save(); }
  }

  function update(dt) {
    if (!S || S.over) return;
    S.t += dt; S.stT += dt; S.fade = Math.max(0, S.fade - dt*1.4);
    const p = S.p, m = stage(), key = k => input.pressed.has(k);
    weatherTick(dt);
    if (S.anim) {   // membuka pintu
      const a = S.anim; a.t += dt; input.pressed.clear();
      if (a.t >= a.dur) { S.anim = null; enterMap(a.to); S.fade = 1; nextStage(); }
      return;
    }
    if (S.sand) { Sandbox.update(dt); if (S.over) return; }
    const ghost = !!S.ghost;

    // gerak pemain
    let mx = input.mx, mz = input.mz; const len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
    const running = !ghost && input.sprint && mz > 0 && p.stamina > .02 && !p.healing && !p.crouch && !S.bite;
    p.running = running;
    p.stamina = Math.max(0, Math.min(1, p.stamina + (running ? (p.calm > 0 ? -.03 : -.14*(S.perk.speed ? .4 : 1)) : .1)*dt));
    const spd = (running ? 6.2 : p.crouch ? 2 : 3.8)*(p.healing ? .5 : 1)*(S.bite ? .35 : 1)*(S.ch.zombie ? (S.mega > 0 ? 1.5 : 1.3) : 1)*(S.perk.speed ? 1.3 : 1), sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    if (ghost) Sandbox.fly(dt, mx, mz, input.up, input.down);
    else if (!p.hidden) {
      // di sandbox lantai bisa berupa balok yang dipijak
      const floor = S.sand ? World.floorAt(p.x, p.z, .28, p.y + .55) : 0;
      if (key('jump') && p.y - floor < .01 && !p.healing && !S.bite) { p.vy = 4.7; p.crouch = false; SFX.step(1.4); }
      if (p.vy || p.y > floor) { p.vy -= 12*dt; p.y += p.vy*dt; if (p.y <= floor && p.vy <= 0) { p.y = floor; p.vy = 0; SFX.step(2); S.shake = Math.max(S.shake, .05); } }
      else p.y = floor;
      const low = S.sand ? p.y + .55 : p.y > .3 || World.blocked(p.x, p.z, .4) ? 1.15 : 0;
      World.move(p, (mx*cy - mz*sy)*spd*dt, (-mx*sy - mz*cy)*spd*dt, .4, low);
      const before = p.bob; p.bob += len*spd*dt*1.6; if (p.y === 0 && (before/Math.PI|0) !== (p.bob/Math.PI|0)) SFX.step(running ? 1.2 : p.crouch ? .2 : .65);
      if (key('crouch')) p.crouch = !p.crouch;
      // mesin minuman dan mesin upgrade tidak bisa ditembus
      for (const o of S.forge ? [...S.perks, S.forge] : []) {
        const dx = p.x - o.x - Math.sin(o.a)*.36, dz = p.z - o.z - Math.cos(o.a)*.36, d = Math.hypot(dx, dz);
        if (d < .95 && d > .01) World.move(p, dx/d*(.95 - d), dz/d*(.95 - d), .4);
      }
    }
    p.cool -= dt; p.kick = Math.max(0, p.kick - dt*.5); p.flash -= dt; p.stab = Math.max(0, p.stab - dt);
    if (p.reloading > 0 && (p.reloading -= dt) <= 0) { const g = p.guns[p.cur], take = Math.min(g.mag - g.ammo, g.reserve); g.ammo += take; g.reserve -= take; }
    if (ghost) { input.fire = false; }
    else if (S.bite) { if (key('tap') || key('use') || key('jump')) tapBite(); }
    else { if (key('bandage')) startHeal('bandage'); if (key('pill')) startHeal('pill'); }
    for (const l of World.info.lockers) l.hit -= dt;
    if (key('nv')) { if (p.nv) p.nv = false; else if (p.bat > 0 || p.spare > 0) p.nv = true; SFX.tick(); }
    updateHeal(dt); atmosphere(dt);
    p.ads += ((input.aim && p.reloading <= 0 && p.guns[p.cur].res ? 1 : 0) - p.ads)*Math.min(1, dt*12);
    if (!p.healing && !S.bite && !ghost) {
      if (key('swap') && p.guns.length > 1) { p.cur = (p.cur + 1) % p.guns.length; p.reloading = 0; p.cool = .25; p.burst = 0; SFX.reload(); }
      if (key('reload')) reload();
      if (input.fire && p.guns[p.cur].cls === 'minigun') p.spin += dt*22;
      if (p.burst > 0 && (p.burstT -= dt) <= 0) { p.burst--; p.burstT = .07; fireRound(); }
      if (key('grenade')) {
        if (S.ch.zombie && S.mega > 0) { if (S.slam <= 0) { S.slam = 2.5; slam(450); } }
        else if (S.ch.zombie) { if (p.cool <= 0) { for (let i = 0; i < 12; i++) World.move(p, -sy*.35, -cy*.35, .4); p.cool = .2; SFX.snarl(1); shoot(); } }
        else if (p.nades > 0 && S.ch.survival) { p.nades--; S.nades.push({ x:p.x, y:1.6, z:p.z, vx:-sy*13, vy:4 + Math.sin(p.pitch)*9, vz:-cy*13, t:1.4 }); }
      }
      if (input.fire && !p.hidden) { const ready = p.cool <= 0; shoot(); if (ready && S.perk.quick && p.cool > 0) p.cool *= .8; if (!p.guns[p.cur].auto && !S.ch.zombie) input.fire = false; }
      if (S.sand?.ammo) { const g = p.guns[p.cur]; if (g.res) { g.ammo = g.mag; g.reserve = g.res; p.reloading = 0; } }
    }
    if (S.ch.zombie) { if (key('mutate') || key('reload')) mutate(); updateMega(dt); }
    updateBox(dt);
    const ctx = context();
    if (key('use') && ctx) ctx.run();
    input.pressed.clear();
    if (S.over || S.anim) return;

    // muncul musuh
    const armed = p.guns.some(g => g.res) || S.ch.zombie;
    if (S.ch.zombie) {
      if (S.map !== 'ruang' && S.t > 2 && (S.spawnT -= dt) <= 0) {
        const alive = S.zombies.filter(z => ZTYPES[z.type].human && !ZTYPES[z.type].boss).length;
        const cap = m.type === 'hunt' ? Math.min(8, m.n - S.progress) : m.type === 'boss' ? 3 : 4;
        S.spawnT = 1.4; if (alive < cap) spawn(rand(S.ch.prey || ['soldier']), unseen(10, 24));
      }
    } else if (S.sand) {
      if (S.sand.auto && !S.freeze && (S.spawnT -= dt) <= 0) { S.spawnT = [0,2.5,1.2,.5][S.sand.auto]; if (S.zombies.length < [0,6,13,quality().zcap + 4][S.sand.auto]) spawn(pickType()); }
    } else if (S.map !== 'ruang' && !S.ch.lost && S.t > 8) {
      if (m.type === 'hunt') {
        const alive = S.zombies.filter(z => ZTYPES[z.type].human).length;
        if ((S.spawnT -= dt) <= 0 && alive < Math.min(S.ch.zombie ? 8 : 4, m.n - S.progress)) { S.spawnT = 1.8; spawn(soldierType()); }
      } else {
        const late = S.ch.survival ? Math.min(1.6, S.t/420) : Math.min(1, S.stT/90);
        const base = { kill:7, survive:9, hold:9, boss:4, gen:4, collect:3, goto:3, escape:3 }[m.type] || 2;
        const cap = S.ch.survival ? Math.min(quality().zcap + 3, 8 + S.wave*2) : S.chasers.length ? 2 : !armed ? 2 : Math.round(base*(.8 + S.diff*.2));
        if ((S.spawnT -= dt) <= 0) { S.spawnT = Math.max(S.ch.survival ? .45 : .7, 2.8 - late*(S.ch.survival ? 1.5 : 1) - S.lvl*.1); if (S.zombies.length < cap) spawn(armed ? pickType() : rand(['walker','crawler'])); }
      }
    }
    if ((S.growlT -= dt) <= 0) { S.growlT = .6 + Math.random()*1.6; const c = S.zombies.filter(z => !ZTYPES[z.type].human && near(z, p) < 30); if (c.length) { const z = rand(c); SFX.groan(loud(z), pan(z)); } }

    if ((S.flowT -= dt) <= 0) { S.flowT = .35; const at = p.hidden || (ghost && S.bots[0]) || p; World.flow(at.x, at.z); }
    if (S.ch.survival && !S.sand) waves();
    updateBite(dt); updateZombies(dt); chasers(dt); updateBots(dt);
    if (S.over) return;
    if (S.t - S.quipLast > 45 && !S.ch.zombie && S.map !== 'ruang') quip('idle');
    for (const f of S.pools) {
      f.life -= dt;
      for (const z of foes()) if (z.hp > 0 && near(z, f) < f.r) { z.burn = Math.max(z.burn || 0, .7); damage(z, 75*dt, true, false, f, true); }
      if (near(p, f) < f.r*.8 && p.y < .3 && !p.hidden) drain(6*dt);
    }
    S.pools = S.pools.filter(f => f.life > 0);
    for (const r of S.rings) {
      r.r += 10*dt;
      if (!r.own && !r.hit && Math.abs(near(p, r) - r.r) < .6 && p.y < .3 && !p.hidden) { r.hit = 1; hurtPlayer(r.dmg); }
    }
    S.rings = S.rings.filter(r => r.r < r.max);
    if (S.over) return;

    for (const g of S.nades) {
      g.t -= dt; g.vy -= 16*dt;
      const o = { x:g.x, z:g.z }; World.move(o, g.vx*dt, g.vz*dt, .1);
      if (o.x === g.x) g.vx *= -.4; if (o.z === g.z) g.vz *= -.4; g.x = o.x; g.z = o.z;
      g.y += g.vy*dt;
      if (g.molotov) {
        if (g.y < .15 || g.t <= 0 || foes().some(z => z.hp > 0 && near(z, g) < .6*girth(z) && g.y < height(z))) { g.t = 0; S.pools.push({ x:g.x, z:g.z, r:3, life:7 }); SFX.glass(); SFX.boom(.4*loud(g)); burst(g.x, .5, g.z, [1,.55,.1], 26, 6); }
        continue;
      }
      if (g.y < .15) { g.y = .15; g.vy *= -.35; g.vx *= .7; g.vz *= .7; }
      if (g.t <= 0) explode(g.x, g.z, 5.5, 450, 25);
    }
    S.nades = S.nades.filter(g => g.t > 0);
    for (const r of S.rockets) {
      for (let step = 0; step < 3 && r.t > 0; step++) {
        const h = dt/3; r.vy -= r.g*h; r.x += r.vx*h; r.y += r.vy*h; r.z += r.vz*h;
        const hit = foes().some(z => z.hp > 0 && near(z, r) < .5*girth(z) && r.y < height(z));
        if (hit || r.y < .1 || World.blocked(r.x, r.z, .05) && r.y < 3) { r.t = 0; explode(r.x - r.vx*h, r.z - r.vz*h, r.boom, r.dmg, near(p, r) < r.boom*.5 ? 20 : 0); }
      }
      r.t -= dt; if (r.cls === 'rocket') burst(r.x, r.y, r.z, [1,.6,.2], 2, .8);
    }
    S.rockets = S.rockets.filter(r => r.t > 0);
    for (const c of S.corpses) if (!c.soldier) { c.age += dt; c.fall = Math.min(1, c.age*2.2); c.sink = Math.max(0, c.age - 6)*.3; }
    S.corpses = S.corpses.filter(c => c.soldier || c.age < 8);
    for (const b of [...S.beams, ...S.glows]) b.life -= dt;
    S.beams = S.beams.filter(b => b.life > 0); S.glows = S.glows.filter(b => b.life > 0);
    for (const a of S.spits) {
      a.x += a.vx*dt; a.y += a.vy*dt; a.z += a.vz*dt; a.vy -= (a.g ?? 6)*dt; a.t -= dt;
      const touch = a.t > 0 && a.y < 2 + p.y && a.y > p.y && near(a, p) < .6;
      if (a.kind === 'balloon') {   // pecah saat mendarat atau mengenai pemain
        if (touch || a.y < .15 || a.y < 1.8 && World.blocked(a.x, a.z, .05)) { a.t = 0; SFX.boom(.6*loud(a)); burst(a.x, .4, a.z, a.hue, 24, 6); if (near(a, p) < 2.2) hurtPlayer(a.dmg); }
        continue;
      }
      if (touch) { a.t = 0; hurtPlayer(a.dmg ?? ZTYPES.spitter.dmg); }
      if (a.y < 0 || World.blocked(a.x, a.z, .05)) a.t = 0;
    }
    S.spits = S.spits.filter(a => a.t > 0);
    for (const f of S.fx) { f.life -= dt; f.vy -= 9*dt; f.x += f.vx*dt; f.y = Math.max(.03, f.y + f.vy*dt); f.z += f.vz*dt; }
    S.fx = S.fx.filter(f => f.life > 0);
    for (const d of S.drops) { d.t -= dt; if (!ghost && near(d, p) < 1.3 && p.y < 1.5 && take(d.kind)) d.t = 0; }
    S.drops = S.drops.filter(d => d.t > 0);
    S.zombies = S.zombies.filter(z => z.hp > 0);
    S.shake = Math.max(0, S.shake - dt); S.hit = Math.max(0, S.hit - dt);
    if (S.doc && near(S.doc, p) < 1.8) { S.doc = null; S.gotDoc = true; Store.data.docs5[S.index] = true; Store.save(); SFX.power(); hooks.toast(T('DOKUMEN RAHASIA ditemukan!','SECRET DOCUMENT found!')); }
    SFX.music(mood());
    if (S.over) return;

    // misi
    const frac = m.type === 'boss' ? 1 - S.boss.hp/S.boss.max : S.progress/m.n;
    if (m.say && S.said < m.say.length && frac >= S.said/m.say.length) say([m.say[S.said++]]);
    if ((m.type === 'goto' || m.type === 'escape') && near(S.items[0], p) < (m.heli ? 4.5 : 2.6)) S.progress = 1;
    if (m.type === 'survive' || m.type === 'hide') S.progress = Math.min(S.stT, m.n);
    if (m.type === 'boss' && S.boss.hp <= 0) S.progress = 1;
    if (S.evac) { S.evac.h = Math.max(1.6, S.evac.h - dt*2.4); if ((S.evac.snd = (S.evac.snd || 0) - dt) <= 0) { S.evac.snd = .11; SFX.heli(loud(S.evac)); } }
    if (S.progress >= m.n) nextStage();
  }

  function updateBox(dt) {
    const box = S.box;
    if (box.state === 'idle') return;
    box.t -= dt;
    if (box.state === 'spin') {
      if ((box.next -= dt) <= 0) { box.id = rand(Object.keys(WEAPONS)); box.next = .07 + Math.max(0, 1 - box.t)*.18; SFX.tick(); }
      if (box.t <= 0) {
        const owned = S.p.guns.map(g => g.key), list = Store.ofRarity(Store.roll('box')).filter(k => !owned.includes(k));
        box.id = list.length ? rand(list) : rand(Object.keys(WEAPONS).filter(k => !owned.includes(k))) || rand(Object.keys(WEAPONS));
        box.state = 'ready'; box.t = 12; const w = WEAPONS[box.id]; SFX.jackpot(w.r);
        hooks.say('Gacha', `${T(RARITY[w.r].name, RARITY[w.r].en)}! ${w.name}`);
      }
    } else if (box.t <= 0) box.state = 'idle';
  }

  // tentara: jaga jarak, menyamping, menembak beruntun
  function soldierAI(z, Z, tgt, td, dt) {
    if (Z.flee) {
      if (td < 13 && World.visible(z, tgt)) z.panic = 3;
      z.panic = (z.panic || 0) - dt; if (z.panic <= 0) return;
      const dx = (z.x - tgt.x)/(td || 1), dz = (z.z - tgt.z)/(td || 1), ox = z.x, oz = z.z, v = Z.spd*(z.slow > 0 ? .4 : 1);
      World.move(z, dx*v*dt, dz*v*dt, .35);
      if (Math.hypot(z.x - ox, z.z - oz) < v*dt*.5) World.move(z, -dz*v*dt, dx*v*dt, .35);
      z.walk += v*dt*3; z.yaw = Math.atan2(dx, dz); return;
    }
    const see = td < Z.range + 6 && World.visible(z, tgt);
    z.seen = see; z.fx -= dt; z.cool -= dt;
    let gx = tgt.x, gz = tgt.z;
    if (!see) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; }
    const d = Math.hypot(gx - z.x, gz - z.z) || 1; let dx = (gx - z.x)/d, dz = (gz - z.z)/d;
    z.yaw = Math.atan2(tgt.x - z.x, tgt.z - z.z);
    if (!see) z.yaw = Math.atan2(dx, dz);
    let speed = Z.spd*DIFF[S.diff].spd*(z.slow > 0 ? .35 : 1);
    if (see && td < Z.range) { const side = Math.sin(S.t*.8 + z.id*2.1); [dx, dz] = [Math.cos(z.yaw)*side, -Math.sin(z.yaw)*side]; speed *= .45; if (td < 5) { dx = -(tgt.x-z.x)/td; dz = -(tgt.z-z.z)/td; } }
    World.move(z, dx*speed*dt, dz*speed*dt, .35); z.walk += speed*dt*3;
    if (see && z.cool <= 0 && td < Z.range + 3) {
      z.shots = z.shots > 0 ? z.shots - 1 : Z.burst - 1;
      z.cool = z.shots ? .14 : Z.rest*(.8 + Math.random()*.5);
      z.fx = .06; SFX.shot(.45*loud(z), WEAPONS[Z.gun].cls, pan(z));
      const hit = Math.random() < Math.max(.18, .75 - td/40);
      S.beams.push({ a:[z.x, 1.35, z.z], b:[tgt.x + (hit ? 0 : (Math.random()-.5)*2), 1.2, tgt.z + (hit ? 0 : (Math.random()-.5)*2)], w:.02, c:[1,.55,.3], life:.06 });
      if (hit) tgt === S.p ? hurtPlayer(Z.dmg) : hurtBot(tgt, Z.dmg);
    }
  }
  function updateZombies(dt) {
    const p = S.p;
    for (const z of S.zombies) {
      if (z.hp <= 0) continue;
      const Z = ZTYPES[z.type];
      z.flash -= dt; z.slow -= dt; z.burn -= dt;
      if (S.freeze) continue;
      if (z.rise > 0) { z.rise -= dt*1.3; continue; }
      if (z.burn > 0) { if (Math.random() < dt*10) burst(z.x, 1.3, z.z, [1,.5,.05], 1, 1); damageZombie(z, 45*dt, true, false, true); if (z.hp <= 0) continue; }
      if (S.bite && S.bite.z === z) continue;
      let tgt = S.ghost ? null : p, td = tgt ? near(z, p) : 1e9;
      if (!Z.human && !Z.skill || S.sand) for (const b of S.bots) if (!(b.down > 0)) { const d = near(z, b); if (d < td - 1 || p.hidden && d < 30) { tgt = b; td = d; } }
      if (!tgt || p.hidden && tgt === p) { z.walk += dt; World.move(z, Math.sin(z.id*7 + S.t*.4)*dt*.5, Math.cos(z.id*7 + S.t*.4)*dt*.5, .35); continue; }
      if (Z.human) { soldierAI(z, Z, tgt, td, dt); continue; }
      const reach = .7 + Z.s*.5, see = World.visible(z, tgt);
      let gx = tgt.x, gz = tgt.z;
      if (!see) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; }
      let dx = gx - z.x, dz = gz - z.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      z.yaw = Math.atan2(dx, dz); z.cool -= dt; z.rage -= dt; z.skill -= dt;
      let speed = Z.spd * DIFF[S.diff].spd * (z.rage > 0 ? 1.7 : 1) * (z.slow > 0 ? .35 : 1);
      if (Z.skill && tgt === p && bossSkill(z, Z, td, see, dt)) continue;
      if (z.type === 'spitter' && see && td < 15 && td > 4) {
        speed = 0;
        if (z.cool <= 0) { z.cool = 2.4; const t = td/11; S.spits.push({ x:z.x, y:1.6, z:z.z, vx:(tgt.x-z.x)/t, vy:3*t - .4/t, vz:(tgt.z-z.z)/t, t:3 }); }
      }
      if (z.type === 'screamer' && z.skill <= 0 && td < 25) { z.skill = 9; SFX.scream(loud(z), pan(z)); for (const o of S.zombies) if (near(o, z) < 14) o.rage = 5; }
      if ((z.type === 'boss') && z.skill <= 0) { z.skill = 11; SFX.roar(1); for (let i = 0; i < 3; i++) spawn(rand(['runner','crawler','bomber'])); z.rage = 3.5; }
      if (td > reach) {
        for (const o of S.zombies) if (o !== z) { const ox = z.x-o.x, oz = z.z-o.z, q = Math.hypot(ox, oz); if (q < .8 && q > .001) { dx += ox/q*.5; dz += oz/q*.5; } }
        World.move(z, dx*speed*dt, dz*speed*dt, .35); z.walk += speed*dt*4;
      } else if (z.type === 'bomber') { z.hp = 0; explode(z.x, z.z, 3.6, 180, Z.dmg); }
      else if (z.cool <= 0) {
        z.cool = 1.15; SFX.snarl(loud(z), pan(z));
        if (tgt !== p) hurtBot(tgt, Z.dmg);
        else if (p.y > 1.4) continue;   // di atas menara tidak tergapai
        else if (z.biter && !S.bite && S.t > S.biteCool && !S.over && !p.hidden && !S.sand?.god) startBite(z);
        else hurtPlayer(Z.dmg);
      }
    }
  }


  // ---------- gambar ----------
  function drawRain(cam, t) {
    const storm = S.ch.weather === 'badai', n = quality().rain[storm ? 1 : 0], slant = storm ? .22 : .06, col = [.45,.55,.72], rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    for (let i = 0; i < n; i++) {
      const x = cam.x + ((i*7.31) % 18) - 9, z = cam.z + ((i*11.77) % 18) - 9, y = 6 - ((t*(storm ? 13 : 10) + i*.737) % 6);
      if (Math.abs(x - cam.x) < .8 && Math.abs(z - cam.z) < .8) continue;
      R.streak(x + slant*(y - 3), y, z, x + slant*(y - 2.6), y + .34, z, .008, col, rx, rz);
    }
  }
  function drawSupplies() {
    for (const s of [...S.supplies, ...S.drops]) {
      if (!inView(s, 34) || (s.t !== undefined && s.t < 6 && Math.sin(s.t*14) > 0)) continue;
      R.push(); R.translate(s.x, .3 + Math.sin(S.t*2 + s.x)*.05, s.z); R.rotY(S.t*1.2);
      if (s.kind === 'bandage') { R.cyl(0, 0, 0, .15, .15, .2, 10, 1, [.95,.93,.86], TX.cloth, .45); R.box(0, .11, 0, .14, .012, .05, [1,.1,.1], 0, 1); R.box(0, .112, 0, .05, .012, .14, [1,.1,.1], 0, 1); }
      else if (s.kind === 'pill') { R.cyl(0, 0, 0, .1, .1, .26, 8, 1, [1,.55,.1], TX.metal, .5); R.cyl(0, .17, 0, .11, .11, .07, 8, 1, [.95,.95,.95], 0, .6); }
      else if (s.kind === 'battery') { R.cyl(0, 0, 0, .09, .09, .28, 8, 1, [.25,.9,.4], TX.metal, .6); R.box(0, .17, 0, .06, .05, .06, [.9,.9,.9], 0, .8); }
      else { R.box(0, 0, 0, .34, .2, .22, [.45,.55,.3], TX.paint, .35); for (let i = -1; i <= 1; i++) R.cyl(i*.09, .16, 0, .03, .01, .13, 6, 1, [1,.8,.3], TX.metal, .7); }
      R.pop();
    }
  }
  // jarak + di depan kamera; yang di belakang tidak perlu dibangun
  function inView(o, max) {
    const p = S.p, dx = o.x - p.x, dz = o.z - p.z, d = dx*dx + dz*dz;
    return d < 9 || (d < max*max && -dx*Math.sin(p.yaw) - dz*Math.cos(p.yaw) > -1.5);
  }
  function marker(x, z, col) { R.box(x, 7, z, .07, 9, .07, col, 0, 1); }
  function drawItem(it) {
    const t = S.t, m = stage();
    if (it.type === 'mark') return marker(it.x, it.z, [1,.8,.25]);
    R.push(); R.translate(it.x, 0, it.z);
    if (it.type === 'loot') { R.pop(); drawSoldier({ x:it.x, z:it.z, yaw:1, col:[.4,.46,.3], face:'face2', fall:1, cine:1 }, 0); R.flat(it.x, .03, it.z, 2.2, 2.2, [.8,.7,.7], TX.blood);
      R.push(); R.translate(it.x + .7, .12, it.z + .2); R.rotZ(1.57); R.rotY(1); drawWeapon(it.gun); R.pop(); return marker(it.x, it.z, [.4,1,.5]); }
    if (it.type === 'pick') {
      marker(0, 0, [.3,.6,1]); R.translate(0, .75 + Math.sin(t*3 + it.x)*.08, 0); R.rotY(t*1.4);
      if (it.kind === 'phone') { R.box(0,0,0,.14,.3,.07,[.16,.18,.16],TX.metal,.3); R.box(.04,.24,0,.035,.2,.035,[.1,.1,.1]); R.box(0,.05,.04,.09,.07,.005,[.3,1,.4],0,1); }
      else if (it.kind === 'fuel') { R.box(0,0,0,.34,.4,.16,[.8,.16,.08],TX.paint,.3); R.box(.1,.25,0,.08,.1,.08,[.2,.2,.2]); }
      else if (it.kind === 'fuse') { R.cyl(0,0,0,.07,.07,.24,8,1,[.9,.85,.6],TX.metal,.5); for (const s of [-.14,.14]) R.cyl(0,s,0,.085,.085,.05,8,1,[.8,.6,.2],TX.metal,.5); }
      else if (it.kind === 'medicine') { R.cyl(0,0,0,.08,.08,.26,8,1,[.3,1,.8],TX.energy,.8); R.cyl(0,.17,0,.05,.05,.07,8,1,[.9,.9,.9],0,.6); }
      else if (it.kind === 'valve') { for (let i = 0; i < 4; i++) { R.rotZ(Math.PI/4); R.box(0,0,0,.5,.06,.06,[.85,.15,.1],TX.rust,.5); } }
      else if (it.kind === 'card') R.box(0,0,0,.32,.2,.02,[.3,.7,1],TX.energy,.8);
      else if (it.kind === 'booster') { R.box(0,0,0,.3,.14,.2,[.2,.22,.26],TX.metal,.4); for (const x of [-.1,.1]) R.box(x,.17,0,.02,.22,.02,[.8,.8,.85],TX.metal,.5); R.box(0,.02,.105,.1,.04,.005,[.2,1,.4],0,1); }
      else if (it.kind === 'tag') { R.box(0,0,0,.3,.2,.02,[.96,.96,.9],0,.6); R.box(0,.06,.012,.26,.04,.006,[.2,.4,.9],0,.8); R.box(0,.15,0,.03,.12,.01,[.8,.1,.1]); }
      else if (it.kind === 'stamp') { R.box(0,-.08,0,.24,.07,.18,[.8,.12,.12],TX.paint,.5); R.cyl(0,.04,0,.05,.05,.18,8,1,[.6,.4,.2],TX.wood,.4); R.cyl(0,.16,0,.085,.085,.08,8,1,[.6,.4,.2],TX.wood,.4); }
      else R.cyl(0,0,0,.18,.18,.08,10,2,[.9,.82,.55],TX.metal,.6);
    } else if (it.type === 'gen') { R.box(0, .65, 0, 1.2, 1.2, .8, [.75,.6,.2], TX.paint); R.panel(0, .65, .41, 1, .45, [1,1,1], TX.hazard);
      R.box(.3, 1.35, 0, .22, .22, .22, it.on ? [.2,1,.3] : [1,.15,.1], 0, 1); if (!it.on) marker(0, 0, [1,.4,.1]); }
    else if (it.type === 'door' || it.site) {
      R.rotY(it.a); const k = .6 + Math.sin(t*5)*.4;
      R.box(0, 2.72, .14, .7, .1, .05, [.2,1,.4], 0, 1); R.box(0, 8.5, .6, .07, 8, .07, [.3*k,k,.5*k], 0, 1); R.flat(0, .13, .5, 1.8, .5, [.2,.9,.4], 0, 0, 1);
    } else if (it.type === 'goal' && !it.heli) { marker(0, 0, [.25,.8,1]); R.rotY(t); R.box(0, .08, 0, 2.4, .08, .3, [.25,.8,1], 0, 1); R.box(0, .08, 0, .3, .08, 2.4, [.25,.8,1], 0, 1); }
    R.pop();
  }
  function drawDoorAnim(cam) {
    const a = S.anim, k = a.t/a.dur, swing = Math.max(0, Math.min(1, (k - .3)/.45)), walk = Math.max(0, (k - .55)/.45);
    R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    R.translate(0, 0, -1.05 + walk*.75);
    // kusen lalu daun pintu yang berayun pada engselnya
    for (const s of [-.82,.82]) R.box(s, -.1, 0, .18, 2.2, .14, [.45,.33,.22], TX.wood); R.box(0, .82, 0, 1.82, .16, .14, [.45,.33,.22], TX.wood);
    R.push(); R.translate(-.72, -.1, 0); R.rotY(swing*1.75); R.box(.72, 0, 0, 1.44, 1.72, .06, [.8,.7,.6], TX.door, .1, { front:TX.door });
    R.box(1.26, -.05 - (k > .18 && k < .3 ? .03 : 0), .07, .14, .04, .04, [1,.85,.4], TX.metal, .3); R.pop();
    const reach = Math.min(1, k/.22)*(1 - walk);
    R.push(); R.translate(.34 + (1 - reach)*.5 - swing*.25, -.3 - (1 - reach)*.4, .5 - reach*.18 - swing*.2); hand(.16, .13, -.06); R.box(.24, .02, .14, .09, .09, .34, SLEEVE, TX.camo); R.pop();
    R.pop();
  }
  function drawFists(cam) {
    const p = S.p, k = p.stab/.26; R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    for (const s of [-1,1]) {
      const hit = s === p.side ? Math.sin(k*Math.PI) : 0;
      R.push(); R.translate(s*(.24 - hit*.17), -.21 + hit*.09 + Math.sin(p.bob*.5 + s)*.012, -.46 - hit*.34); R.rotY(s*.22*(1 - hit)); R.rotX(.18);
      R.box(0, 0, 0, .1, .085, .1, SKIN, TX.cloth); for (let i = 0; i < 4; i++) R.box(-.036 + i*.024, .012, -.058, .02, .055, .03, SKIN, TX.cloth); R.box(-s*.055, -.015, -.02, .025, .03, .07, SKIN, TX.cloth);
      R.box(0, -.005, .09, .09, .09, .08, [.2,.2,.2], TX.cloth); R.box(0, -.01, .27, .11, .11, .3, SLEEVE, TX.camo); R.pop();
    }
    R.pop();
  }
  function drawPhone(cam) {
    const h = S.phone, up = Math.min(1, (h.dur - h.t)*4, h.t*4), t = S.t;
    R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    R.translate(-.29, -.18 - (1 - up)*.3, -.5); R.rotY(.35); R.rotZ(.06);
    R.box(0, 0, 0, .105, .22, .045, [.2,.23,.2], TX.metal, .15); R.box(.03, .18, 0, .028, .16, .028, [.08,.08,.08], TX.cloth); R.box(.03, .27, 0, .036, .03, .036, [.1,.1,.1]);
    R.box(0, .045, .025, .078, .07, .003, [.08,.35,.12], 0, 1); for (let i = 0; i < 4; i++) R.box(-.024 + i*.016, .032 + i*.005, .028, .01, .012 + i*.011, .002, [.5,1,.55], 0, 1);
    for (let i = 0; i < 7; i++) R.box(-.028 + i*.0095, .066, .028, .006, .004 + Math.abs(Math.sin(t*13 + i*2))*.016, .002, [.6,1,.6], 0, 1);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) R.box(-.028 + x*.028, -.025 - y*.026, .025, .019, .016, .008, [.7,.72,.66], 0, .2);
    hand(.015, -.085, .045); R.box(-.02, -.19, .12, .085, .085, .26, SLEEVE, TX.camo);
    R.pop();
  }

  let menuSpot = null, menuKey = '';
  function render(time) {
    const night = !!(S && S.p.nv && !Dialog.open && !Cine.open);
    if (!Dialog.open) R.tint = night ? 1 : 0;
    if (Cine.open) return Cine.render(time);
    if (Dialog.open) return Dialog.render(time, ENVS[api.backdrop] || ENVS.merah);
    R.begin();
    let cam, env = ENVS[api.backdrop] || ENVS.merah;
    if (!S) {
      World.drawDynamic(time);
      if (menuKey !== World.key) { menuKey = World.key; menuSpot = World.free(0, 0); }
      const c = menuSpot;
      cam = { x:c.x + Math.sin(time*.07)*9, y:3.1, z:c.z + Math.cos(time*.07)*9, yaw:time*.07, pitch:-.14, fov:1.1 };
      World.sky(cam, env);
      ['jangkung','pengantin','mekar','merayap'].forEach((type, i) => { const a = time*.07 + (i-1.5)*.34, d = 3 + (i % 2)*1.6; drawMonster({ type, x:c.x + Math.sin(a)*d, z:c.z + Math.cos(a)*d, yaw:a, walk:time*2 + i, cool:0 }, time); });
      R.draw(cam, env, World.nearLights(cam, time, 8)); return;
    }
    const p = S.p, sh = S.shake, g = p.guns[p.cur];
    env = ENVS[S.env] || ENVS.malam;
    const out = !World.info.indoor, wet = out && (S.ch.weather === 'hujan' || S.ch.weather === 'badai');
    if (wet) env = { ...env, dens:env.dens*1.15 };
    if (night) env = { ...env, fog:[.02,.05,.02], sky:[.01,.03,.01], amb:[1,1.1,1], dens:Math.min(env.dens, .04), flash:.4 };
    if (S.flash > 0 && out) { const f = S.flash*(Math.sin(S.t*40) > -.3 ? 1 : .2); env = { ...env, amb:env.amb.map(v => v + f*.9), sky:env.sky.map(v => v + f*.45), fog:env.fog.map(v => v + f*.3), dens:env.dens*(1 - f*.5) }; }
    const tall = R.canvas.clientWidth < R.canvas.clientHeight, base = tall ? 1.35 : 1.1;
    cam = { x:p.x, y:(S.ch.zombie ? (S.mega > 0 ? 2.35 : 1.45) : p.crouch ? 1.1 : 1.65) + p.y + (S.ghost ? Math.sin(S.t*2)*.05 : Math.sin(p.bob)*.045) + (Math.random()-.5)*sh*.3, z:p.z, yaw:p.yaw + (Math.random()-.5)*sh*.08, pitch:p.pitch + p.kick*.25,
      fov: base - p.ads*(g?.scope ? base - .34 : .32) };
    if (p.hidden) cam.y = 1.5;
    World.sky(cam, env); World.drawDynamic(time, cam);
    const Q = quality(), far = night ? 48 : Q.zdist;
    // kalau kerumunan sangat banyak, yang jauh digambar sederhana
    const crowd = S.sand ? S.zombies.length + S.bots.length : 0, lod = crowd > 90 ? 8 : crowd > 40 ? 14 : 99;
    for (const z of S.zombies) if (S.bite?.z !== z && inView(z, far)) near(z, p) > lod ? drawSimple(z, ZTYPES[z.type].cloth, ZTYPES[z.type].skin, ZTYPES[z.type].s) : drawZombie(z, S.t);
    for (const b of S.bots) if (inView(b, far)) near(b, p) > lod ? drawSimple(b, b.col) : drawSoldier(b, S.t);
    for (const c of S.corpses) if (inView(c, 30)) { if (c.soldier) drawSoldier({ x:c.x, z:c.z, yaw:1, col:[.4,.46,.3], face:'face2', fall:1, cine:1 }, 0); else if (c.mon) drawMonster(c, 0); else drawZombie(c, c.id); }
    for (const c of S.chasers) if (inView(c, 48)) drawMonster(c, S.t);
    for (const n of S.npcs) if (inView(n, 34)) { n.head = 0; if (near(n, p) < 5 && !n.fall) { let a = Math.atan2(p.x - n.x, p.z - n.z) - n.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); n.head = Math.max(-1, Math.min(1, a)); if (n.name !== 'Survivor') n.yaw += n.head*.05; } drawSoldier(n, S.t); }
    // tiga rekan yang gugur di lokasi jatuh
    if (S.ch.wreck && S.map === S.ch.map) for (const [name, x, z, yaw] of FALLEN) if (inView({ x, z }, 34)) { R.flat(x, .03, z, 2, 2, [.8,.7,.7], TX.blood); drawSoldier({ x, z, yaw, ...Dialog.look(name), gun:null, fall:1, cine:1 }, 0); }
    drawStations(); drawShop(); drawSupplies();
    for (const it of S.items) if (inView(it, 70)) drawItem(it);
    if (S.doc) { R.push(); R.translate(S.doc.x, .9 + Math.sin(S.t*2)*.1, S.doc.z); R.rotY(S.t); R.box(0, 0, 0, .34, .44, .04, [1,.9,.5], 0, 1); R.box(0, .08, .025, .22, .04, .01, [.7,.1,.05], 0, 1); R.pop(); }
    for (const n of S.nades) { R.push(); R.translate(n.x, n.y, n.z); R.rotX(n.t*9); R.cyl(0, 0, 0, .1, .08, .22, 7, 1, [.45,.6,.3], TX.metal); R.box(0, .14, 0, .05, .08, .05, [1,.3,.1], 0, 1); R.pop(); }
    for (const r of S.rockets) { R.push(); R.translate(r.x, r.y, r.z); R.rotY(Math.atan2(r.vx, r.vz)); R.cyl(0, 0, 0, .09, .09, .42, 7, 2, [.5,.55,.35], TX.paint); R.box(0, 0, -.28, .1, .1, .1, [1,.6,.15], TX.fire, 1); R.pop(); }
    for (const a of S.spits) {
      R.push(); R.translate(a.x, a.y, a.z); R.rotY(S.t*8); R.rotX(S.t*6);
      if (a.kind === 'balloon') R.cyl(0, 0, 0, .26, .18, .5, 8, 1, a.hue, 0, .55);
      else if (a.kind === 'paper') R.box(0, 0, 0, .34, .02, .44, [1,.97,.88], TX.cloth, .8);
      else if (a.kind === 'sandal') { R.box(0, 0, 0, .17, .07, .44, [.2,.65,.95], TX.cloth, .5); R.box(0, .06, -.06, .15, .04, .03, [1,.9,.3], 0, .6); }
      else R.box(0, 0, 0, .24, .24, .24, [.55,1,.15], TX.energy, 1);
      R.pop();
    }
    for (const f of S.pools) for (let i = 0; i < 11; i++) {
      const a = i*2.4, d = f.r*Math.sqrt((i + .5)/11)*Math.min(1, f.life);
      R.push(); R.translate(f.x + Math.cos(a)*d, 0, f.z + Math.sin(a)*d); R.rotY(cam.yaw);
      const h = (.7 + Math.sin(S.t*14 + i*2)*.22)*Math.min(1, f.life); R.panel(0, h/2, 0, .8, h, [1,1,1], TX.fire, 1); R.pop();
    }
    for (const r of S.rings) for (let i = 0; i < 40; i++) { const a = i*.157; R.box(r.x + Math.cos(a)*r.r, .18, r.z + Math.sin(a)*r.r, .34, .3, .34, r.own ? (i % 2 ? [.35,1,.3] : [.8,1,.5]) : i % 2 ? [1,.25,.15] : [1,.85,.3], 0, 1); }
    // garis peringatan sebelum bos menyeruduk
    if (S.boss && S.boss.tele > 0 && S.boss.dx !== undefined) for (let i = 2; i < 13; i += 1.4) R.box(S.boss.x + S.boss.dx*i, .06, S.boss.z + S.boss.dz*i, .5, .04, .5, [1,.1,.05], 0, 1);
    for (const f of S.fx) R.box(f.x, f.y, f.z, f.s, f.s, f.s, f.c, 0, .8);
    for (const b of S.beams) R.beam(b.a, b.b, b.w, b.c);
    if (wet) drawRain(cam, time);
    if (S.evac) drawHeli(S.evac.x, S.evac.h, S.evac.z, S.t);
    if (S.sand) Sandbox.render(time, cam);
    if (S.ghost) {} else if (S.anim) drawDoorAnim(cam);
    else if (p.hidden) { R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch); for (let i = -4; i <= 4; i++) R.box(0, i*.09, -.3, 1.4, .062, .02, [.12,.16,.18], TX.metal); R.pop(); }
    else if (S.bite) drawBite(cam);
    else if (p.healing) drawHeal(cam);
    else {
      if (g.cls === 'claws') drawClaws(cam);
      else if (g.cls === 'fists' || (!g.ammo && !g.reserve)) drawFists(cam);
      else if (!(g.scope && p.ads > .8)) drawView(cam, g);
      if (S.phone) drawPhone(cam);
    }
    const lights = [...S.glows, ...World.nearLights(cam, time, Q.lights)];
    for (const f of S.pools) lights.unshift({ x:f.x, y:1.2, z:f.z, r:9, c:[1.6,.7,.2] });
    if (p.flash > 0) lights.unshift({ x:p.x - Math.sin(p.yaw)*1.4, y:1.6, z:p.z - Math.cos(p.yaw)*1.4, r:9, c: g.r === 3 ? g.skin[1].map(v => v*1.6) : [1.7,1.25,.6] });
    for (const c of S.chasers) if (near(c, p) < 12) lights.unshift({ x:c.x + Math.sin(c.yaw)*.8, y:MON[c.type].eye, z:c.z + Math.cos(c.yaw)*.8, r:2.6, c:[.5,.07,.05] });
    R.draw(cam, env, lights);
  }

  function drawSimple(o, col, skin = [1,.9,.8], s = 1) {
    R.push(); R.translate(o.x, 0, o.z); R.rotY(o.yaw); if (s !== 1) R.scale(s);
    if (o.down > 0) R.box(0, .15, 0, .45, .28, 1.5, col, TX.camo);
    else { R.box(0, .45, 0, .3, .9, .2, col, TX.cloth); R.box(0, 1.22, 0, .5, .65, .28, col, TX.camo); R.box(0, 1.7, 0, .28, .3, .28, skin, TX.cloth); }
    R.pop();
  }
  function drawView(cam, g) {
    const p = S.p, a = p.ads, m = weaponModel(g.key);
    R.viewmodel();
    R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    const bobX = Math.sin(p.bob*.5)*.012*(1-a), bobY = -Math.abs(Math.cos(p.bob*.5))*.012*(1-a);
    const low = p.reloading > 0 ? Math.sin(Math.min(1, 1 - p.reloading/(p.rd || g.reload))*Math.PI) : 0;
    const cut = g.cls === 'katana' ? Math.sin(Math.min(1, p.stab/.26)*Math.PI) : 0;
    const big = g.cls === 'rocket' || g.cls === 'minigun' ? .04 : 0;
    const gunAt = (side, mirror) => {
      const chop = g.cls === 'axe' || g.cls === 'molotov' ? Math.sin(Math.min(1, p.stab/.34)*Math.PI) : 0, buzz = g.cls === 'chainsaw' && p.stab > 0 ? (Math.random()-.5)*.014 : 0;
      R.push(); R.translate(side + bobX - chop*.12 + buzz - cut*.22, -.19 + a*.075 + bobY - low*.2 - big + chop*.06 + buzz, -.46 + p.kick*.45 - chop*.12 - cut*.14);
      if (g.cls === 'katana') { R.rotZ(cut*1.35*p.side); R.rotX(.62 - cut*1.3); R.rotY(.16); }
      R.rotX(p.kick*1.1 - low*.9 + (g.cls === 'axe' ? .7 - chop*1.7 : 0)); R.rotY((1-a)*.045*mirror + (g.cls === 'chainsaw' ? .12 : 0)); R.rotZ(low*.5*mirror + chop*.5);
      drawWeapon(g.key, p.spin);
      const hand = (x, y, z, ax, ay) => {
        R.push(); R.translate(x, y, z); R.box(0, 0, 0, .062, .065, .085, [.34,.33,.3], TX.cloth);
        for (let i = 0; i < 3; i++) R.box(-.036*mirror, .016 - i*.022, -.012, .025, .018, .06, [.95,.7,.54], TX.cloth);
        R.rotY(ay); R.rotX(ax); R.box(0, 0, .15, .075, .075, .24, [.46,.6,.34], TX.camo); R.box(0, 0, .045, .068, .068, .04, [.2,.2,.2], TX.cloth); R.pop();
      };
      hand(0, -.075, .035, .45, .25*mirror);
      if (!g.dual && g.cls !== 'pistol' && g.cls !== 'revolver' && g.cls !== 'molotov' && g.cls !== 'katana') hand(-.035, -.07 - low*.1, Math.max(-.3, m.muzzle*.5) + low*.2, .65, -.55);
      if (p.flash > 0) { const s = g.cls === 'shotgun' || g.boom || g.cls === 'flame' ? .34 : .2, col = g.r === 3 ? g.skin[1] : [1,1,1];
        R.translate(0, .015, m.muzzle - .06); R.rotZ(Math.random()*3); R.panel(0, 0, 0, s, s, col, TX.fire, 1); R.rotZ(1.57); R.panel(0, 0, -.02, s, s*.7, col, TX.fire, 1); }
      R.pop();
    };
    if (g.dual) { gunAt(.2*(1-a*.5), 1); gunAt(-.2*(1-a*.5), -1); } else gunAt(.19*(1-a), 1);
    R.pop();
  }
  const SKIN = [.95,.7,.54], SLEEVE = [.46,.6,.34];
  function hand(x, y, z) { R.box(x, y, z, .075, .05, .09, SKIN, TX.cloth); for (let i = 0; i < 4; i++) R.box(x - .028 + i*.019, y - .002, z - .065, .016, .022, .05, SKIN, TX.cloth); }
  function drawHeal(cam) {
    const h = S.p.healing, k = h.t/h.dur, ease = Math.min(1, k*6, (1 - k)*6 + .15);
    R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch); R.translate(0, (ease - 1)*.22, 0);
    if (h.kind === 'bandage') {
      R.translate(.01, -.14, -.57); R.rotY(.25); R.rotZ(.08);
      R.box(-.27, 0, 0, .34, .095, .095, SLEEVE, TX.camo); R.box(.01, 0, 0, .24, .07, .07, SKIN, TX.flesh); hand(.17, 0, .01);
      R.box(.02, .036, 0, .1, .006, .05, [.6,.03,.02], TX.blood);   // luka
      const wraps = Math.min(8, Math.floor(k*10));
      for (let i = 0; i < wraps; i++) R.box(-.075 + i*.025, 0, 0, .024, .08 + (i % 2)*.003, .08 + (i % 2)*.003, [.96,.94,.88], TX.cloth);
      if (k < .82) { const a = h.t*11, x = -.075 + Math.min(.19, k*.24), ry = Math.sin(a)*.085, rz = Math.cos(a)*.085;
        R.cyl(x, ry, rz, .028, .028, .035, 8, 0, [.98,.96,.9], TX.cloth); R.beam([x, ry, rz], [x, ry*.45, rz*.45], .022, [.96,.94,.88]);
        hand(x + .012, ry + .045, rz + .03); R.box(x + .07, ry + .06, rz + .16, .07, .07, .2, SLEEVE, TX.camo); }
      else { hand(.05, .06, .02); }
    } else {
      const up = k < .55 ? 0 : Math.min(1, (k - .55)/.2);
      R.push(); R.translate(.09, -.13 - up*.1, -.4); R.rotZ(k > .3 && k < .55 ? Math.sin(h.t*38)*.22 : -.15);
      R.cyl(0, 0, 0, .036, .036, .11, 10, 1, [1,.55,.08], TX.metal, .25); R.box(0, -.005, .037, .05, .055, .004, [.95,.95,.9], 0, .4); R.box(0, -.005, .041, .012, .035, .002, [.8,.05,.05], 0, .6);
      const open = Math.max(0, Math.min(1, (k - .2)/.12));
      R.cyl(open*.09, .067 + open*.03, 0, .038, .038, .024, 10, 1, [.96,.96,.96]);
      hand(.015, -.035, .035); R.box(.07, -.1, .14, .075, .075, .22, SLEEVE, TX.camo); R.pop();
      if (k > .3) { R.push(); R.translate(-.07 + up*.07, -.17 + Math.min(1, (k - .3)/.2)*.04 + up*.08, -.38 + up*.14);
        hand(0, 0, 0); R.box(-.07, -.05, .13, .075, .075, .22, SLEEVE, TX.camo);
        if (k < .82) for (const x of [-.014,.016]) R.box(x, .033, -.01, .022, .012, .012, [1,1,1], 0, .8); R.pop(); }
    }
    R.pop();
  }
  // zombie menancapkan giginya ke tanganmu
  function drawBite(cam) {
    const z = S.bite.z, Z = ZTYPES[z.type], t = S.t, sh = Math.sin(t*19)*.018;
    R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    R.push(); R.translate(sh - .03, -.24 + Math.abs(sh), -.68); R.rotZ(sh*9); R.rotX(-.12); R.box(0, -.22, -.08, .5, .34, .24, Z.cloth, TX.torn); zombieHead(z, Z, Z.skin, t);
    R.box(0, .05, .2, .2, .07, .02, [1,.05,.05], 0, 1); for (let i = -2; i <= 2; i++) R.box(i*.038, .085, .215, .018, .04, .012, [1,.97,.85], 0, .7); R.pop();
    R.push(); R.translate(.04 + sh, -.19, -.44); R.rotY(.65); hand(0, 0, 0); R.box(.02, -.02, .18, .085, .085, .32, SLEEVE, TX.camo); R.box(0, .03, -.02, .08, .012, .07, [.8,.03,.02], TX.blood); R.pop();
    R.pop();
  }
  function drawClaws(cam) {
    const p = S.p; R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    const k = S.mega > 0 ? 1.6 : 1, col = S.mega > 0 ? [.75,.32,.3] : [.55,.78,.6];
    for (const s of [-1,1]) { R.push(); R.translate(s*(.3*(k > 1 ? 1.15 : 1) - (s > 0 ? p.kick*1.4 : p.kick)), -.3 + Math.abs(Math.sin(p.bob*.5))*.03 + p.kick*.5, -.55 - p.kick);
      R.scale(k); R.rotY(s*.2); R.rotX(.5); R.box(0, 0, .2, .11, .1, .45, col, TX.flesh); R.box(0, 0, -.05, .13, .06, .13, col, TX.flesh);
      if (k > 1) for (let i = 0; i < 3; i++) R.box(0, .07, .06 + i*.11, .035, .07, .035, [1,.92,.75]);
      for (let i = -1; i <= 1; i++) R.box(i*.04, -.01, -.16, .022, .024, .12, [1,.92,.75], 0, 0, { tx:.3 }); R.pop(); }
    R.pop();
  }
  function drawStations() {
    const t = S.t, box = S.box, C = S.crate, A = S.ammo;
    if (C) {
      R.push(); R.translate(C.x, 0, C.z);
      R.box(0, .36, 0, 1.7, .66, .9, [.9,.75,.5], TX.crate);
      R.push(); R.translate(0, .7, -.45); R.rotX(box.state === 'idle' ? 0 : -1.7); R.box(0, .06, .45, 1.74, .14, .94, [.8,.66,.42], TX.planks); R.pop();
      for (const x of [-.86,.86]) R.box(x, .36, 0, .08, .7, .94, [1,.78,.3], TX.metal);
      const col = box.state === 'idle' ? [1,.8,.25] : hex(RARITY[WEAPONS[box.id].r].col);
      R.box(0, 9, 0, .14, 14, .14, col, 0, 1);
      R.push(); R.translate(0, box.state === 'idle' ? 1.45 + Math.sin(t*2)*.1 : 1.35 + Math.sin(t*4)*.05, 0);
      if (box.state === 'idle') { R.rotY(t*1.6); R.box(0, .04, 0, .12, .3, .12, col, 0, 1); R.box(0, -.24, 0, .12, .1, .12, col, 0, 1); }
      else { R.rotY(Math.PI/2); R.scale(1.7); drawWeapon(box.id); }
      R.pop(); R.pop();
    }
    if (A) {
      R.push(); R.translate(A.x, 0, A.z);
      R.box(0, .35, 0, 1.4, .7, .9, [.45,.62,.32], TX.paint); R.box(0, .74, 0, 1.46, .1, .96, [.4,.52,.28], TX.metal);
      for (let i = 0; i < 4; i++) R.cyl(-.45 + i*.3, .92, 0, .06, .02, .26, 6, 1, [1,.78,.3], TX.metal);
      R.translate(0, 1.5 + Math.sin(t*2.4)*.08, 0); R.rotY(t); R.box(0, 0, 0, .14, .4, .14, [.3,1,.4], 0, 1); R.box(0, 0, 0, .4, .14, .14, [.3,1,.4], 0, 1);
      R.pop();
    }
  }
  // cetak biru di dinding, mesin minuman, dan mesin upgrade
  function drawShop() {
    const t = S.t;
    for (const w of S.walls) if (inView(w, 40)) {
      R.push(); R.translate(w.x, 0, w.z); R.rotY(w.a);
      if (w.post) for (const x of [-.65,.65]) R.box(x, .55, -.04, .09, 1.1, .09, [.5,.4,.3], TX.wood);
      R.translate(0, 0, .14);
      R.box(0, 1.55, 0, 1.6, 1.05, .06, [.07,.17,.42], 0, .55);
      for (const y of [1,2.1]) R.box(0, y, .04, 1.68, .05, .03, [.7,.9,1], 0, 1);
      for (const x of [-.82,.82]) R.box(x, 1.55, .04, .05, 1.15, .03, [.7,.9,1], 0, 1);
      const m = weaponModel(w.key), mid = (m.muzzle + .25)/2, k = Math.min(1.9, 1.3/(.25 - m.muzzle));
      R.translate(0, 1.55, .09); R.scale(k); R.rotY(Math.PI/2); R.translate(0, 0, -mid);
      for (const [c, x, y, z, sx, sy, sz] of m.parts) R.box(x*.2, y, z, (c === 'b' ? sx : sx*2)*.2, c === 'b' ? sy : sx*2, sz, [.75,.93,1], 0, 1);
      R.pop();
    }
    for (const d of S.perks) if (inView(d, 40)) {
      const col = PERKS[d.id].col, have = S.perk[d.id];
      R.push(); R.translate(d.x, 0, d.z); R.rotY(d.a); R.translate(0, 0, .3);
      R.box(0, .95, 0, .92, 1.9, .55, col, TX.paint, .28); R.box(0, 1.95, 0, .98, .14, .6, [.9,.9,.9], TX.metal, .3);
      R.box(0, 1.35, .29, .68, .62, .02, col, 0, have ? .25 : 1); R.box(0, .55, .29, .4, .22, .03, [.05,.05,.06]);
      R.translate(0, 2.3 + Math.sin(t*2.5 + d.x)*.07, 0); R.rotY(t*1.5);
      R.cyl(0, 0, 0, .11, .11, .28, 8, 1, col, 0, 1); R.cyl(0, .2, 0, .045, .045, .14, 8, 1, [.95,.95,.95], 0, .8);
      R.pop();
    }
    const F = S.forge;
    if (F && inView(F, 48)) {
      R.push(); R.translate(F.x, 0, F.z); R.rotY(F.a); R.translate(0, 0, .42);
      R.box(0, .6, 0, 1.6, 1.2, .75, [.28,.28,.32], TX.metal, .2); R.box(0, .72, .39, .8, .45, .02, [1,1,1], TX.fire, 1);
      R.box(0, 1.28, 0, 1.7, .16, .82, [1,.6,.1], TX.hazard, .3);
      for (const x of [-.6,.6]) { R.push(); R.translate(x, 1.72, 0); R.rotZ(t*(x > 0 ? 2 : -2)); for (let i = 0; i < 4; i++) { R.rotZ(Math.PI/4); R.box(0, 0, 0, .4, .07, .07, [.8,.82,.9], TX.metal, .5); } R.pop(); }
      R.box(0, 8, 0, .1, 13, .1, [1,.55,.1], 0, 1);
      R.pop();
    }
  }
  const hex = c => [1,3,5].map(i => parseInt(c.slice(i, i+2), 16)/255);
  function drawHeli(x0, h, z0, t) {
    const c = [.5,.62,.4];
    R.push(); R.translate(x0, h, z0);
    R.box(0, 1.1, 0, 2.2, 1.5, 3.6, c, TX.camo, 0, { tx:.82, tz:.86 });
    R.box(0, 1.05, 2.2, 1.8, 1.2, .9, [.35,.55,.66], TX.winDark, 0, { tx:.6, tz:.4 });
    R.box(0, 2, -.3, 1.2, .5, 1.6, c, TX.metal, 0, { tx:.7, tz:.8 });
    for (const x of [-1.11,1.11]) { R.box(x, 1.1, -.1, .05, 1, 1.2, [.1,.1,.1]); R.box(x*.95, .1, 0, .12, .12, 3.2, [.25,.25,.25], TX.metal); R.box(x*.9, .3, 1, .09, .45, .09, [.25,.25,.25]); R.box(x*.9, .3, -1, .09, .45, .09, [.25,.25,.25]); }
    R.cyl(0, 1.3, -3.2, .16, .36, 3, 8, 2, c, TX.camo); R.box(0, 1.9, -4.6, .12, 1.2, .5, c, TX.camo, 0, { tz:.6 });
    R.cyl(0, 2.45, 0, .1, .1, .45, 7, 1, [.3,.3,.3], TX.metal);
    R.push(); R.translate(0, 2.68, 0); R.rotY(t*23); R.box(0, 0, 0, 9.4, .05, .32, [.16,.16,.16], TX.metal); R.box(0, .01, 0, .32, .05, 9.4, [.16,.16,.16], TX.metal); R.pop();
    R.push(); R.translate(.18, 1.6, -4.7); R.rotX(t*31); R.box(0, 0, 0, .04, 1.3, .12, [.2,.2,.2]); R.pop();
    R.box(0, .42, 1.9, .24, .2, .2, [1,.95,.8], 0, 1); if (Math.sin(t*8) > 0) R.box(0, 2.6, -4.6, .14, .14, .14, [1,.1,.1], 0, 1);
    R.pop();
  }

  // jembatan untuk mode sandbox
  const bridge = { get S() { return S; }, input, BOTS, spawn, summon, addBot, addGun, gun, fists, folk, burst, explode, foes, toast:t => hooks.toast(t) };
  const api = { backdrop:'merah', ENVS, DIFF, BOTS, BOSSES, PERKS, RAGE, quality, level, applyGfx, start, update, render, input, hooks, context, spawn, sandbox, pick, drawHeli, ring, stop() { S = null; World.build(null); }, get state() { return S; } };
  return api;
})();
