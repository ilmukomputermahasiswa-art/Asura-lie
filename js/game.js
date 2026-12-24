'use strict';
/* SINYAL HILANG — logika permainan single player. */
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
  const ITEMS = { phone:['Telepon satelit','Satellite phone'], fuel:['Jeriken bensin','Fuel can'], fuse:['Sekring','Fuse'], medicine:['Sampel penawar','Cure sample'], tape:['Data rekaman','Data tape'], valve:['Katup','Valve'], card:['Kartu akses','Access card'] };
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
  let S = null;
  const hooks = { say(){}, win(){}, lose(){}, toast(){}, scene(){} };
  const rand = a => a[Math.random()*a.length|0];
  const near = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);
  const loud = o => Math.max(0, 1 - near(o, S.p)/38);
  const pan = o => Math.sin(Math.atan2(o.x - S.p.x, -(o.z - S.p.z)) + S.p.yaw);
  const say = lines => { for (const l of lines || []) { hooks.say(l[0], T(l[1], l[2])); if (l[3]?.stinger) SFX.stinger(); } };
  const D = () => DIFF[S ? S.diff : Store.data.diff];
  const gun = key => { const lv = Store.data.owned[key] || 1, w = WEAPONS[key]; return { key, ...w, lv, dmg:w.dmg*(1 + .1*(lv-1)), ammo:w.mag, reserve: Number.isFinite(w.res) ? Math.ceil(w.res*.45) : S && S.ch.survival ? Infinity : 45 }; };
  const fists = () => ({ key:'fists', name:T('Tangan kosong','Bare fists'), r:0, cls:'fists', dmg:36, rate:.4, mag:1, ammo:1, reserve:Infinity, reload:1, spread:0, pellets:1, lv:1 });
  const claws = () => ({ key:'claws', name:T('Cakar','Claws'), r:2, cls:'claws', dmg:120, rate:.38, mag:1, ammo:1, reserve:Infinity, reload:1, spread:0, pellets:1, lv:1 });

  function addGun(key) {
    const g = S.p.guns, have = g.find(w => w.key === key);
    if (have) { have.reserve = WEAPONS[key].res; return; }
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
    S.zombies = []; S.chasers = []; S.drops = []; S.corpses = []; S.spits = []; S.nades = []; S.rockets = []; S.beams = []; S.glows = []; S.fx = []; S.chase = false; S.crate = S.ammo = null;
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
    if (ch.survival) { S.crate = World.free(p.x - 7, p.z - 6); S.ammo = World.free(p.x + 7, p.z - 6); }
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
    p.guns = ch.zombie ? [claws()] : [...(ch.survival ? Store.data.load : ch.guns).map(gun), fists()];
    S = { ch, index, diff, p, t:0, st:-1, kills:0, spawnT:4, growlT:2, flowT:0, over:false, evac:null, id:1, shake:0, hit:0, boss:null, gotDoc:false, anim:null, fade:1,
      phone:null, flash:0, boltT:5, heart:0, breath:2, amb:4, supplyT:35, points:500, box:{ state:'idle', t:0, id:'ar7', uses:0 }, memo:{}, map:null, lvl:Math.min(4, 1 + index/2 | 0) };
    // pulihkan keadaan bila mulai dari tengah bab: peta terakhir dan barang yang sudah didapat
    let map = ch.map; const got = [];
    for (let i = 0; i < (opt.stage || 0); i++) { const m = ch.stages[i]; if (m.type === 'door') map = m.to; if (m.type === 'loot') got.push(m.gun); if (WEAPONS[m.npc?.give]) got.push(m.npc.give); }
    enterMap(map); got.forEach(addGun);
    nextStage(opt.stage || 0);
    SFX.music(mood());
  }

  const stage = () => S.ch.stages[S.st];
  const mood = () => S.chase ? 'boss' : S.chasers.length || S.ch.lost ? 'horror' : S.boss ? 'boss' : stage() && ['survive','kill','hunt','hold'].includes(stage().type) ? 'combat' : S.map === 'ruang' ? 'sad' : 'silent';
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
    if (m.type === 'boss') S.boss = spawn(m.boss, World.free(p.x, p.z - 18));
    if (to === undefined) { SFX.power(); hooks.toast(tr(m.text)); }
    say(m.say?.slice(0, 1)); S.said = 1;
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
    const z = { id:S.id++, type, x:p.x, z:p.z, yaw:0, walk:Math.random()*6, hp:Z.hp*k, max:Z.hp*k, cool: Z.human ? 1.5 : 0, flash:0, rage:0, slow:0, burn:0, skill:3+Math.random()*3, shots:0, fx:0, rise: Z.human ? 0 : 1 };
    S.zombies.push(z); return z;
  }
  function pickType() {
    const i = S.ch.survival ? Math.min(4, 1 + (S.t/100|0)) : S.lvl;
    const pool = ['walker','walker','walker','walker','runner','crawler'];
    if (i >= 2) pool.push('runner','screamer','bomber');
    if (i >= 3) pool.push('spitter','crawler');
    if (i >= 2 && Math.random() < .015 + i*.008) return 'brute';
    return rand(pool);
  }
  const soldierType = () => { const r = Math.random(); return r < .12 ? 'heavy' : r < .24 && S.lvl > 2 ? 'marksman' : 'soldier'; };

  function damageZombie(z, dmg, byPlayer, head) {
    if (z.hp <= 0) return;
    z.hp -= dmg; z.flash = .08;
    if (byPlayer) { S.points += 8; S.hit = .12; }
    if (z.hp > 0) return;
    const Z = ZTYPES[z.type];
    S.kills++; S.points += byPlayer ? Z.pts : 0;
    burst(z.x, 1.1, z.z, [.7,.04,.03], 14); SFX.die(loud(z), pan(z));
    if (S.corpses.length > 14) S.corpses.shift();
    S.corpses.push({ type:z.type, id:z.id, x:z.x, z:z.z, yaw:z.yaw, walk:0, cool:0, flash:0, slow:0, fall:0, sink:0, age:0 });
    const m = stage();
    if (m && ((m.type === 'kill' && !Z.human) || (m.type === 'hunt' && Z.human))) S.progress++;
    if (z.type === 'bomber') explode(z.x, z.z, 4, 220, 40);
    // hanya amunisi, perban, dan painkiller yang dijatuhkan musuh
    if (!S.ch.zombie && Math.random() < (Z.human ? .8 : DIFF[S.diff].drop)) S.drops.push({ kind: Z.human ? rand(['ammo','ammo','bandage']) : rand(['ammo','ammo','ammo','bandage','bandage','pill']), x:z.x, z:z.z, t:30 });
    if (S.ch.zombie) S.p.hp = Math.min(S.p.max, S.p.hp + 25);
  }
  function burst(x, y, z, c, n, speed = 3) {
    for (let i = 0; i < n && S.fx.length < quality().fx; i++)
      S.fx.push({ x, y, z, vx:(Math.random()-.5)*speed, vy:Math.random()*speed, vz:(Math.random()-.5)*speed, c, life:.5+Math.random()*.4, s:.07+Math.random()*.08 });
  }
  function explode(x, z, radius, zdmg, pdmg) {
    const o = { x, z };
    SFX.boom(loud(o)); S.shake = .35*loud(o); burst(x, 1, z, [1,.55,.1], 40, 9); burst(x, .5, z, [.3,.28,.26], 20, 6);
    S.glows.push({ x, y:1.4, z, r:radius*3, c:[2.2,1.2,.4], life:.25 });
    for (const e of S.zombies) if (near(e, o) < radius) damageZombie(e, zdmg, true);
    if (near(S.p, o) < radius) hurtPlayer(pdmg);
  }
  function hurtPlayer(d) {
    if (S.over || S.anim || S.p.hidden || d <= 0) return;
    d *= DIFF[S.diff].dmg; S.p.hp -= d;
    if (d >= 14 && !S.ch.zombie && !S.p.bleed && Math.random() < .4) { S.p.bleed = true; hooks.toast(T('KAMU BERDARAH! Pakai perban.','YOU ARE BLEEDING! Use a bandage.')); }
    S.shake = Math.max(S.shake, .14); SFX.hurt(); if (S.p.hp <= 0) { S.p.hp = 0; end(false); }
  }
  function end(win) { if (S.over) return; S.over = true; (win ? hooks.win : hooks.lose)(); }

  // ---------- senjata ----------
  function melee(g) {
    const p = S.p; p.cool = g.rate; p.stab = .26; p.side = -p.side; SFX.punch();
    for (const z of S.zombies) {
      const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw;
      if (near(z, p) < 2.2 && Math.cos(a) > .55) { burst(z.x, 1.3, z.z, [.8,.05,.03], 6); World.move(z, -Math.sin(p.yaw)*.55, -Math.cos(p.yaw)*.55, .35); z.cool = Math.max(z.cool, .5); SFX.thud(); damageZombie(z, g.dmg, true); break; }
    }
  }
  function shoot() {
    const p = S.p, g = p.guns[p.cur];
    if (!g || p.cool > 0 || p.reloading > 0 || p.healing) return;
    if (g.cls === 'claws') {
      p.cool = g.rate; p.kick = .14; SFX.snarl(.5);
      for (const z of S.zombies) { const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw; if (near(z, p) < 2.6 && Math.cos(a) > .4) { burst(z.x, 1.3, z.z, [.8,.05,.03], 10); damageZombie(z, g.dmg, true); } }
      return;
    }
    if (g.cls === 'fists' || (g.ammo <= 0 && g.reserve <= 0)) return melee(g.cls === 'fists' ? g : fists());
    if (g.ammo <= 0) return reload();
    p.cool = g.rate; p.burst = (g.burst || 1) - 1; p.burstT = .07;
    fireRound();
  }
  function fireRound() {
    const p = S.p, g = p.guns[p.cur], eye = 1.65 + p.y;
    if (g.ammo <= 0) { p.burst = 0; return; }
    g.ammo--; p.kick = g.boom || g.cls === 'sniper' || g.cls === 'shotgun' ? .16 : .06; p.flash = .06;
    SFX.shot(1, g.cls);
    if (document.body.classList.contains('touch')) {   // bantuan bidik ringan
      let best = null, bd = input.aim ? .08 : .15;
      for (const z of S.zombies) {
        const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        if (da < bd && World.visible(p, z)) { bd = da; best = z; }
      }
      if (best) { p.yaw = Math.atan2(-(best.x-p.x), -(best.z-p.z)); p.pitch = Math.atan2((best.type === 'crawler' ? .4 : 1.3*ZTYPES[best.type].s) - eye, near(best, p)); }
    }
    // makhluk pengejar hanya bisa dibuat tersentak sebentar
    for (const c of S.chasers) { const a = Math.atan2(-(c.x-p.x), -(c.z-p.z)) - p.yaw; if (Math.cos(a) > .97 && near(c, p) < 20 && World.visible(p, c) && S.t > (c.stunAt || 0)) { c.stun = g.cls === 'shotgun' ? 1 : .35; c.stunAt = S.t + 4; burst(c.x, 1.6, c.z, [.2,.02,.02], 8); } }
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw), muzzle = [p.x + cy*.18 - sy*.8, eye - .18, p.z - sy*.18 - cy*.8];
    for (let k = 0; k < g.pellets; k++) {
      const sp = g.spread*(input.aim ? .35 : 1);
      const yaw = p.yaw + (Math.random()-.5)*sp*2, pitch = p.pitch + (Math.random()-.5)*sp*2;
      const dx = -Math.sin(yaw)*Math.cos(pitch), dy = Math.sin(pitch), dz = -Math.cos(yaw)*Math.cos(pitch);
      if (g.boom) { S.rockets.push({ x:muzzle[0], y:muzzle[1] + .08, z:muzzle[2], vx:dx*g.speed, vy:dy*g.speed + (g.cls === 'launcher' ? 3 : 0), vz:dz*g.speed, g:g.cls === 'launcher' ? 12 : g.cls === 'crossbow' ? 3 : 0, boom:g.boom, dmg:g.dmg, t:3, cls:g.cls }); continue; }
      const wall = World.ray(p.x, eye, p.z, dx, dy, dz), hits = [];
      for (const z of S.zombies) {
        const s = ZTYPES[z.type].s, low = z.type === 'crawler';
        const h2 = dx*dx + dz*dz || 1e-9, t = ((z.x-p.x)*dx + (z.z-p.z)*dz) / h2;
        if (t < 0 || t > wall) continue;
        const off = Math.hypot(p.x + dx*t - z.x, p.z + dz*t - z.z), y = eye + dy*t, top = low ? .75 : 1.95*s;
        if (off < .42*s + (low ? .2 : 0) && y > 0 && y < top) hits.push({ z, t, head: !low && y > 1.45*s, y });
      }
      hits.sort((a,b) => a.t - b.t);
      const used = g.pierce ? hits.slice(0,5) : hits.slice(0,1);
      for (const h of used) {
        burst(h.z.x, h.y, h.z.z, [.75,.05,.03], h.head ? 9 : 3);
        if (g.fx === 'burn') h.z.burn = 3;
        if (g.fx === 'slow') h.z.slow = 2.5;
        if (g.fx === 'chain') chain(h.z, g.dmg*.7);
        damageZombie(h.z, g.dmg*(h.head ? 2.2 : 1), true);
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
    p.reloading = g.reload; SFX.reload();
  }

  // ---------- interaksi ----------
  function context() {
    const p = S.p;
    if (p.healing || S.anim) return null;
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
    const locker = World.info.lockers.find(l => near(l, p) < 1.7);
    if (locker && S.chasers.length) return { text:T('Sembunyi di loker','Hide in locker'), run() { p.hidden = { x:p.x, z:p.z, seen: S.chasers.some(c => c.chase && near(c, p) < 4) }; p.x = locker.x; p.z = locker.z; p.y = 0; SFX.door(); } };
    const who = S.npcs.find(n => n.bark !== undefined && near(n, p) < 2);
    if (who) return { text:T('Bicara','Talk'), run() { hooks.say('Survivor', T(...BARKS[who.bark++ % BARKS.length])); } };
    if (S.crate && near(S.crate, p) < 2.8) {
      const box = S.box;
      if (box.state === 'spin') return { text:T('Gacha berputar...','Spinning...'), run() {} };
      if (box.state === 'ready') { const w = WEAPONS[box.id]; return { text:`${T('Ambil','Take')} ${w.name} [${T(RARITY[w.r].name, RARITY[w.r].en)}]`, run() {
        const slot = p.cur < p.guns.length - 1 ? p.cur : 0; p.guns[slot] = gun(box.id); p.guns[slot].reserve = w.res; p.cur = slot; p.reloading = 0; p.cool = .3; box.state = 'idle'; SFX.buy();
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
  function chasers(dt) {
    const m = stage(), p = S.p;
    const want = [m.chase, m.chase2].filter(Boolean);
    if (!want.length && S.ch.survival && S.t > 120) want.push(['jagal','jangkung','merayap','pengantin','mekar'][(S.t/120|0) % 5]);
    if (want.length && (S.chaseWait -= dt) <= 0) {
      for (const type of want) if (!S.chasers.some(c => c.type === type)) {
        const q = unseen(20, 32); S.chasers = S.ch.survival ? [] : S.chasers;
        S.chasers.push({ type, x:q.x, z:q.z, yaw:0, walk:0, cool:0, memory:0, goal:null, stuck:0, wake:2.5, stun:0, voice:0 });
        SFX[MON[type].sound](1, 0); SFX.stinger(); hooks.toast(T('SINYAL HILANG... SESUATU MENDEKAT','SIGNAL LOST... SOMETHING IS COMING'));
      }
      S.chaseWait = 5;
    }
    let any = false;
    for (const c of S.chasers) { monsterAI(c, dt); any = any || c.chase; }
    if (any && !S.chase) { SFX.stinger(); hooks.toast(T('DIA MELIHATMU! LARI!','IT SEES YOU! RUN!')); }
    S.chase = any;
  }
  function monsterAI(z, dt) {
    const p = S.p, M = MON[z.type], d = near(z, p);
    if (z.wake > 0) { z.wake -= dt; return; }
    if ((z.voice -= dt) <= 0) { z.voice = 2.2 + Math.random()*3; SFX[M.sound](Math.max(.12, loud(z)), pan(z)); }
    if (z.stun > 0) { z.stun -= dt; return; }
    // Si Pengantin membeku saat dipandang
    z.frozen = M.shy && !p.hidden && d > 2 && d < 20 && Math.cos(Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw) > .75 && World.visible(p, z);
    if (z.frozen) { z.chase = false; return; }
    const see = p.crouch ? .5 : 1;
    const hears = M.ears && p.running && d < 26;
    const sees = !p.hidden && (hears || d < 8*see || d < M.see*see && World.visible(z, p));
    if (sees) { z.chase = true; z.memory = 4; }
    else if ((z.memory -= dt) <= 0 || p.hidden) z.chase = false;
    if (p.hidden && p.hidden.seen && d < 4) { hurtPlayer(30); p.x = p.hidden.x; p.z = p.hidden.z; p.hidden = null; SFX.door(); return; }
    let gx, gz, speed;
    if (z.chase) {
      gx = p.x; gz = p.z; speed = M.spd*(M.burst ? .65 + Math.max(0, Math.sin(S.t*2.4))*.75 : 1)*(.9 + DIFF[S.diff].spd*.1);
      if (!World.visible(z, p)) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; }
    } else {
      if (!z.goal || near(z, z.goal) < 2 || (z.stuck += dt) > 7) { z.goal = Math.random() < .6 ? World.randomSpot(p.x, p.z, 8, 20) : World.randomSpot(z.x, z.z, 12); z.stuck = 0; }
      gx = z.goal.x; gz = z.goal.z; speed = 1.9;
    }
    const q = Math.hypot(gx - z.x, gz - z.z) || 1, ox = z.x, oz = z.z;
    World.move(z, (gx - z.x)/q*speed*dt, (gz - z.z)/q*speed*dt, .35, 1.15);
    if (!z.chase && Math.hypot(z.x-ox, z.z-oz) < speed*dt*.3) z.stuck += dt*8;
    z.yaw = Math.atan2(gx - z.x, gz - z.z); z.walk += speed*dt*3; z.cool -= dt;
    if ((z.stepT = (z.stepT || 0) - dt) <= 0) { z.stepT = 1.5/speed; SFX.step(3.5*loud(z), pan(z)); }
    if (!p.hidden && d < 1.8 && z.cool <= 0) { z.cool = 1.7; hurtPlayer(M.dmg); S.shake = .45; SFX.scream(1, pan(z)); SFX[M.sound](1, pan(z)); }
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

    // gerak pemain
    let mx = input.mx, mz = input.mz; const len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
    const running = input.sprint && mz > 0 && p.stamina > .02 && !p.healing && !p.crouch;
    p.running = running;
    p.stamina = Math.max(0, Math.min(1, p.stamina + (running ? (p.calm > 0 ? -.03 : -.14) : .1)*dt));
    const spd = (running ? 6.2 : p.crouch ? 2 : 3.8)*(p.healing ? .5 : 1)*(S.ch.zombie ? 1.3 : 1), sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    if (!p.hidden) {
      if (key('jump') && p.y === 0 && !p.healing) { p.vy = 4.7; p.crouch = false; SFX.step(1.4); }
      if (p.vy || p.y > 0) { p.vy -= 12*dt; p.y += p.vy*dt; if (p.y <= 0) { p.y = 0; p.vy = 0; SFX.step(2); S.shake = Math.max(S.shake, .05); } }
      const low = p.y > .3 || World.blocked(p.x, p.z, .4) ? 1.15 : 0;
      World.move(p, (mx*cy - mz*sy)*spd*dt, (-mx*sy - mz*cy)*spd*dt, .4, low);
      const before = p.bob; p.bob += len*spd*dt*1.6; if (p.y === 0 && (before/Math.PI|0) !== (p.bob/Math.PI|0)) SFX.step(running ? 1.2 : p.crouch ? .2 : .65);
      if (key('crouch')) p.crouch = !p.crouch;
    }
    p.cool -= dt; p.kick = Math.max(0, p.kick - dt*.5); p.flash -= dt; p.stab = Math.max(0, p.stab - dt);
    if (p.reloading > 0 && (p.reloading -= dt) <= 0) { const g = p.guns[p.cur], take = Math.min(g.mag - g.ammo, g.reserve); g.ammo += take; g.reserve -= take; }
    if (key('bandage')) startHeal('bandage');
    if (key('pill')) startHeal('pill');
    if (key('nv')) { if (p.nv) p.nv = false; else if (p.bat > 0 || p.spare > 0) p.nv = true; SFX.tick(); }
    updateHeal(dt); atmosphere(dt);
    p.ads += ((input.aim && p.reloading <= 0 && p.guns[p.cur].res ? 1 : 0) - p.ads)*Math.min(1, dt*12);
    if (!p.healing) {
      if (key('swap') && p.guns.length > 1) { p.cur = (p.cur + 1) % p.guns.length; p.reloading = 0; p.cool = .25; p.burst = 0; SFX.reload(); }
      if (key('reload')) reload();
      if (input.fire && p.guns[p.cur].cls === 'minigun') p.spin += dt*22;
      if (p.burst > 0 && (p.burstT -= dt) <= 0) { p.burst--; p.burstT = .07; fireRound(); }
      if (key('grenade')) {
        if (S.ch.zombie) { if (p.cool <= 0) { for (let i = 0; i < 12; i++) World.move(p, -sy*.35, -cy*.35, .4); p.cool = .2; SFX.snarl(1); shoot(); } }
        else if (p.nades > 0 && S.ch.survival) { p.nades--; S.nades.push({ x:p.x, y:1.6, z:p.z, vx:-sy*13, vy:4 + Math.sin(p.pitch)*9, vz:-cy*13, t:1.4 }); }
      }
      if (input.fire && !p.hidden) { shoot(); if (!p.guns[p.cur].auto && !S.ch.zombie) input.fire = false; }
    }
    updateBox(dt);
    const ctx = context();
    if (key('use') && ctx) ctx.run();
    input.pressed.clear();
    if (S.over || S.anim) return;

    // muncul musuh
    const armed = p.guns.some(g => g.res) || S.ch.zombie;
    if (S.map !== 'ruang' && !S.ch.lost && S.t > 8) {
      if (m.type === 'hunt') {
        const alive = S.zombies.filter(z => ZTYPES[z.type].human).length;
        if ((S.spawnT -= dt) <= 0 && alive < Math.min(S.ch.zombie ? 8 : 4, m.n - S.progress)) { S.spawnT = 1.8; spawn(soldierType()); }
      } else {
        const late = S.ch.survival ? S.t/600 : Math.min(1, S.stT/90);
        const base = { kill:7, survive:9, hold:9, boss:4, gen:4, collect:3, goto:3, escape:3 }[m.type] || 2;
        const cap = S.ch.survival ? Math.min(quality().zcap, Math.round(9 + late*18)) : S.chasers.length ? 2 : !armed ? 2 : Math.round(base*(.8 + S.diff*.2));
        if ((S.spawnT -= dt) <= 0) { S.spawnT = Math.max(.7, 2.8 - late - S.lvl*.1); if (S.zombies.length < cap) spawn(armed ? pickType() : rand(['walker','crawler'])); }
      }
    }
    if ((S.growlT -= dt) <= 0) { S.growlT = .6 + Math.random()*1.6; const c = S.zombies.filter(z => !ZTYPES[z.type].human && near(z, p) < 30); if (c.length) { const z = rand(c); SFX.groan(loud(z), pan(z)); } }

    if ((S.flowT -= dt) <= 0) { S.flowT = .35; World.flow(p.x, p.z); }
    updateZombies(dt); chasers(dt);

    for (const g of S.nades) {
      g.t -= dt; g.vy -= 16*dt;
      const o = { x:g.x, z:g.z }; World.move(o, g.vx*dt, g.vz*dt, .1);
      if (o.x === g.x) g.vx *= -.4; if (o.z === g.z) g.vz *= -.4; g.x = o.x; g.z = o.z;
      g.y += g.vy*dt; if (g.y < .15) { g.y = .15; g.vy *= -.35; g.vx *= .7; g.vz *= .7; }
      if (g.t <= 0) explode(g.x, g.z, 5.5, 450, 25);
    }
    S.nades = S.nades.filter(g => g.t > 0);
    for (const r of S.rockets) {
      for (let step = 0; step < 3 && r.t > 0; step++) {
        const h = dt/3; r.vy -= r.g*h; r.x += r.vx*h; r.y += r.vy*h; r.z += r.vz*h;
        const hit = S.zombies.some(z => z.hp > 0 && near(z, r) < .5*ZTYPES[z.type].s && r.y < 2*ZTYPES[z.type].s);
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
      a.x += a.vx*dt; a.y += a.vy*dt; a.z += a.vz*dt; a.vy -= 6*dt; a.t -= dt;
      if (a.t > 0 && a.y < 2 + p.y && a.y > p.y && near(a, p) < .6) { a.t = 0; hurtPlayer(ZTYPES.spitter.dmg); }
      if (a.y < 0 || World.blocked(a.x, a.z, .05)) a.t = 0;
    }
    S.spits = S.spits.filter(a => a.t > 0);
    for (const f of S.fx) { f.life -= dt; f.vy -= 9*dt; f.x += f.vx*dt; f.y = Math.max(.03, f.y + f.vy*dt); f.z += f.vz*dt; }
    S.fx = S.fx.filter(f => f.life > 0);
    for (const d of S.drops) { d.t -= dt; if (near(d, p) < 1.3 && take(d.kind)) d.t = 0; }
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
    if (S.ch.survival && m.n - S.stT < 25 && !S.evac) { S.evac = { h:30, ...heliSpot() }; hooks.say('Eagle-2 Pilot', T('Saya di atas Anda!','I\'m right above you!')); }
    if (S.evac) { S.evac.h = Math.max(1.6, S.evac.h - dt*2.4); if ((S.evac.snd = (S.evac.snd || 0) - dt) <= 0) { S.evac.snd = .11; SFX.heli(loud(S.evac)); } }
    if (S.ch.survival && S.stT >= m.n) { if (near(p, S.evac) >= 4.5) return; S.progress = m.n; return end(true); }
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
        box.id = list.length ? rand(list) : rand(Object.keys(WEAPONS).filter(k => !owned.includes(k)));
        box.state = 'ready'; box.t = 12; const w = WEAPONS[box.id]; SFX.jackpot(w.r);
        hooks.say('Gacha', `${T(RARITY[w.r].name, RARITY[w.r].en)}! ${w.name}`);
      }
    } else if (box.t <= 0) box.state = 'idle';
  }

  // tentara: jaga jarak, menyamping, menembak beruntun
  function soldierAI(z, Z, tgt, td, dt) {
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
      if (hit) hurtPlayer(Z.dmg);
    }
  }
  function updateZombies(dt) {
    const p = S.p;
    for (const z of S.zombies) {
      if (z.hp <= 0) continue;
      const Z = ZTYPES[z.type];
      z.flash -= dt; z.slow -= dt; z.burn -= dt;
      if (z.rise > 0) { z.rise -= dt*1.3; continue; }
      if (z.burn > 0) { if (Math.random() < dt*10) burst(z.x, 1.3, z.z, [1,.5,.05], 1, 1); damageZombie(z, 45*dt, true); if (z.hp <= 0) continue; }
      let tgt = p, td = near(z, p);
      if (p.hidden) { z.walk += dt; World.move(z, Math.sin(z.id*7 + S.t*.4)*dt*.5, Math.cos(z.id*7 + S.t*.4)*dt*.5, .35); continue; }
      if (Z.human) { soldierAI(z, Z, tgt, td, dt); continue; }
      const reach = .7 + Z.s*.5, see = World.visible(z, tgt);
      let gx = tgt.x, gz = tgt.z;
      if (!see) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; }
      let dx = gx - z.x, dz = gz - z.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      z.yaw = Math.atan2(dx, dz); z.cool -= dt; z.rage -= dt; z.skill -= dt;
      let speed = Z.spd * DIFF[S.diff].spd * (z.rage > 0 ? 1.7 : 1) * (z.slow > 0 ? .35 : 1);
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
      else if (z.cool <= 0) { z.cool = 1.15; SFX.snarl(loud(z), pan(z)); hurtPlayer(Z.dmg); }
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
    cam = { x:p.x, y:(S.ch.zombie ? 1.45 : p.crouch ? 1.1 : 1.65) + p.y + Math.sin(p.bob)*.045 + (Math.random()-.5)*sh*.3, z:p.z, yaw:p.yaw + (Math.random()-.5)*sh*.08, pitch:p.pitch + p.kick*.25,
      fov: base - p.ads*(g?.scope ? base - .34 : .32) };
    if (p.hidden) cam.y = 1.5;
    World.sky(cam, env); World.drawDynamic(time, cam);
    const Q = quality(), far = night ? 48 : Q.zdist;
    for (const z of S.zombies) if (inView(z, far)) drawZombie(z, S.t);
    for (const c of S.corpses) if (inView(c, 30)) { if (c.soldier) drawSoldier({ x:c.x, z:c.z, yaw:1, col:[.4,.46,.3], face:'face2', fall:1, cine:1 }, 0); else drawZombie(c, c.id); }
    for (const c of S.chasers) if (inView(c, 48)) drawMonster(c, S.t);
    for (const n of S.npcs) if (inView(n, 34)) { n.head = 0; if (near(n, p) < 5 && !n.fall) { let a = Math.atan2(p.x - n.x, p.z - n.z) - n.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); n.head = Math.max(-1, Math.min(1, a)); if (n.name !== 'Survivor') n.yaw += n.head*.05; } drawSoldier(n, S.t); }
    // tiga rekan yang gugur di lokasi jatuh
    if (S.ch.wreck && S.map === S.ch.map) for (const [name, x, z, yaw] of FALLEN) if (inView({ x, z }, 34)) { R.flat(x, .03, z, 2, 2, [.8,.7,.7], TX.blood); drawSoldier({ x, z, yaw, ...Dialog.look(name), gun:null, fall:1, cine:1 }, 0); }
    drawStations(); drawSupplies();
    for (const it of S.items) if (inView(it, 70)) drawItem(it);
    if (S.doc) { R.push(); R.translate(S.doc.x, .9 + Math.sin(S.t*2)*.1, S.doc.z); R.rotY(S.t); R.box(0, 0, 0, .34, .44, .04, [1,.9,.5], 0, 1); R.box(0, .08, .025, .22, .04, .01, [.7,.1,.05], 0, 1); R.pop(); }
    for (const n of S.nades) { R.push(); R.translate(n.x, n.y, n.z); R.rotX(n.t*9); R.cyl(0, 0, 0, .1, .08, .22, 7, 1, [.45,.6,.3], TX.metal); R.box(0, .14, 0, .05, .08, .05, [1,.3,.1], 0, 1); R.pop(); }
    for (const r of S.rockets) { R.push(); R.translate(r.x, r.y, r.z); R.rotY(Math.atan2(r.vx, r.vz)); R.cyl(0, 0, 0, .09, .09, .42, 7, 2, [.5,.55,.35], TX.paint); R.box(0, 0, -.28, .1, .1, .1, [1,.6,.15], TX.fire, 1); R.pop(); }
    for (const a of S.spits) { R.push(); R.translate(a.x, a.y, a.z); R.rotY(S.t*8); R.rotX(S.t*6); R.box(0, 0, 0, .24, .24, .24, [.55,1,.15], TX.energy, 1); R.pop(); }
    for (const f of S.fx) R.box(f.x, f.y, f.z, f.s, f.s, f.s, f.c, 0, .8);
    for (const b of S.beams) R.beam(b.a, b.b, b.w, b.c);
    if (wet) drawRain(cam, time);
    if (S.evac) drawHeli(S.evac.x, S.evac.h, S.evac.z, S.t);
    if (S.anim) drawDoorAnim(cam);
    else if (p.hidden) { R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch); for (let i = -4; i <= 4; i++) R.box(0, i*.09, -.3, 1.4, .062, .02, [.12,.16,.18], TX.metal); R.pop(); }
    else if (p.healing) drawHeal(cam);
    else {
      if (g.cls === 'claws') drawClaws(cam);
      else if (g.cls === 'fists' || (!g.ammo && !g.reserve)) drawFists(cam);
      else if (!(g.scope && p.ads > .8)) drawView(cam, g);
      if (S.phone) drawPhone(cam);
    }
    const lights = [...S.glows, ...World.nearLights(cam, time, Q.lights)];
    if (p.flash > 0) lights.unshift({ x:p.x - Math.sin(p.yaw)*1.4, y:1.6, z:p.z - Math.cos(p.yaw)*1.4, r:9, c: g.r === 3 ? g.skin[1].map(v => v*1.6) : [1.7,1.25,.6] });
    for (const c of S.chasers) if (near(c, p) < 12) lights.unshift({ x:c.x + Math.sin(c.yaw)*.8, y:MON[c.type].eye, z:c.z + Math.cos(c.yaw)*.8, r:2.6, c:[.5,.07,.05] });
    R.draw(cam, env, lights);
  }

  function drawView(cam, g) {
    const p = S.p, a = p.ads, m = weaponModel(g.key);
    R.viewmodel();
    R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    const bobX = Math.sin(p.bob*.5)*.012*(1-a), bobY = -Math.abs(Math.cos(p.bob*.5))*.012*(1-a);
    const low = p.reloading > 0 ? Math.sin(Math.min(1, 1 - p.reloading/g.reload)*Math.PI) : 0;
    const big = g.cls === 'rocket' || g.cls === 'minigun' ? .04 : 0;
    const gunAt = (side, mirror) => {
      R.push(); R.translate(side + bobX, -.19 + a*.075 + bobY - low*.2 - big, -.46 + p.kick*.45);
      R.rotX(p.kick*1.1 - low*.9); R.rotY((1-a)*.045*mirror); R.rotZ(low*.5*mirror);
      drawWeapon(g.key, p.spin);
      const hand = (x, y, z, ax, ay) => {
        R.push(); R.translate(x, y, z); R.box(0, 0, 0, .062, .065, .085, [.34,.33,.3], TX.cloth);
        for (let i = 0; i < 3; i++) R.box(-.036*mirror, .016 - i*.022, -.012, .025, .018, .06, [.95,.7,.54], TX.cloth);
        R.rotY(ay); R.rotX(ax); R.box(0, 0, .15, .075, .075, .24, [.46,.6,.34], TX.camo); R.box(0, 0, .045, .068, .068, .04, [.2,.2,.2], TX.cloth); R.pop();
      };
      hand(0, -.075, .035, .45, .25*mirror);
      if (!g.dual && g.cls !== 'pistol' && g.cls !== 'revolver') hand(-.035, -.07 - low*.1, Math.max(-.3, m.muzzle*.5) + low*.2, .65, -.55);
      if (p.flash > 0) { const s = g.cls === 'shotgun' || g.boom ? .34 : .2, col = g.r === 3 ? g.skin[1] : [1,1,1];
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
  function drawClaws(cam) {
    const p = S.p; R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    for (const s of [-1,1]) { R.push(); R.translate(s*(.3 - (s > 0 ? p.kick*1.4 : p.kick)), -.3 + Math.abs(Math.sin(p.bob*.5))*.03 + p.kick*.5, -.55 - p.kick);
      R.rotY(s*.2); R.rotX(.5); R.box(0, 0, .2, .11, .1, .45, [.55,.78,.6], TX.flesh); R.box(0, 0, -.05, .13, .06, .13, [.55,.78,.6], TX.flesh);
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

  const api = { backdrop:'merah', ENVS, DIFF, quality, level, applyGfx, start, update, render, input, hooks, context, spawn, drawHeli, ring, stop() { S = null; }, get state() { return S; } };
  return api;
})();
