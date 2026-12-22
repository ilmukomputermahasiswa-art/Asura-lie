'use strict';
/* Logika permainan. */
const Game = (() => {
  const ENVS = {
    malam: { fog:[.05,.075,.12], sky:[.04,.06,.13], amb:[.58,.66,.9],  dens:.03,  flash:1.1, city:[.05,.06,.1],  moon:[.9,.92,1] },
    gelap: { fog:[.006,.008,.012], sky:[0,0,0],     amb:[.2,.24,.3],   dens:.085, flash:1.5, city:[.02,.02,.03], moon:[.5,.5,.6] },
    kabut: { fog:[.27,.3,.27],   sky:[.3,.33,.31],  amb:[.85,.9,.85],  dens:.045, flash:.6,  city:[.19,.21,.2],  moon:[.7,.72,.66] },
    lab:   { fog:[.02,.09,.06],  sky:[.015,.07,.05],amb:[.5,.82,.65],  dens:.034, flash:1.3, city:[.02,.04,.03], moon:[.6,1,.7] },
    merah: { fog:[.17,.05,.035], sky:[.2,.045,.03], amb:[.88,.6,.55],  dens:.028, flash:.9,  city:[.07,.02,.02], moon:[1,.4,.25] },
    fajar: { fog:[.55,.36,.27],  sky:[.72,.46,.3],  amb:[1.08,.92,.8], dens:.022, flash:.35, city:[.24,.14,.14], moon:[1,.85,.55] },
  };
  const input = { mx:0, mz:0, fire:false, sprint:false, aim:false, pressed:new Set() };
  let S = null;
  const hooks = { say(){}, win(){}, lose(){}, toast(){}, scene(){} };
  const rand = a => a[Math.random()*a.length|0];
  const near = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);
  const loud = o => Math.max(0, 1 - near(o, S.p)/35);
  const pan = o => Math.sin(Math.atan2(o.x - S.p.x, -(o.z - S.p.z)) + S.p.yaw);
  const say = lines => { for (const l of lines || []) { hooks.say(l[0], T(l[1], l[2])); if (l[3]?.stinger) SFX.stinger(); } };
  const gun = key => { const lv = Store.data.owned[key] || 1, w = WEAPONS[key]; return { key, ...w, lv, dmg:w.dmg*(1 + .1*(lv-1)), ammo:w.mag, reserve:w.res }; };
  const claws = () => ({ key:'claws', name:T('Cakar','Claws'), r:2, cls:'claws', dmg:120, rate:.38, mag:1, ammo:1, reserve:Infinity, reload:1, spread:0, pellets:1, lv:1 });

  function start(ch, index, opt = {}) {
    World.load(opt.map || ch.map);
    const info = World.info, st = World.free(info.start[0], info.start[1]);
    const squad = SQUAD.filter(m => ch.squad.includes(m.name) && !(m.name === 'Jaka' && index >= 9 && !ch.flashback && !ch.survival && !Store.data.flags.jaka));
    const p = { x:st.x, z:st.z, yaw:info.start[2], pitch:0, hp:100, max:ch.zombie ? 260 : 100, lastHit:-9, cur:1, cool:0, reloading:0, nades:3, kick:0, bob:0, flash:0, spin:0, ads:0, burst:0, stamina:1, hidden:null,
      guns: ch.zombie ? [claws(), claws()] : ch.noWeapon ? [] : Store.data.load.map(gun) };
    p.hp = p.max;
    Object.assign(p, { bandage:2, pill:1, bat:100, spare:1, nv:false, crouch:false, bleed:false, healing:null, calm:0, regen:0 });
    for (const g of p.guns) if (g.cls !== 'claws') g.reserve = Math.ceil(g.res*.45);   // amunisi langka
    if (!ch.zombie) ch = { ...ch, stages: ch.stages.map(m => m.type === 'kill' ? { ...m, n:Math.ceil(m.n*.6) } : m.type === 'hunt' ? { ...m, n:Math.ceil(m.n*.7) } : m) };
    // jangan mulai menghadap tembok
    const room = y => World.ray(p.x, 1.6, p.z, -Math.sin(y), 0, -Math.cos(y), 30);
    if (room(p.yaw) < 7) p.yaw = [0,1,2,3].map(i => i*Math.PI/2).sort((x, y) => room(y) - room(x))[0];
    S = { ch, index, env:ENVS[ch.env], t:0, st:-1, p, zombies:[], fx:[], spits:[], nades:[], items:[], drops:[], corpses:[], beams:[], rockets:[], glows:[], points:500, kills:0,
      spawnT:2, growlT:1.5, flowT:0, follow:true, over:false, evac:null, id:1, shake:0, hit:0, dbl:0, claimed:0, boss:null, stalker:null, doc:null, gotDoc:false, chase:false,
      box:{ state:'idle', t:0, id:'ar7', uses:0 }, crate:null, ammo:null, lvl: ch.survival ? 1 : Math.min(4, 1 + index/4 | 0),
      bots: squad.map((s, i) => { const q = World.free(p.x + (i-2)*1.4, p.z + 2); return { ...s, max:s.hp, x:q.x, z:q.z, yaw:Math.PI, walk:0, cool:1, fx:0, down:false, revive:0 }; }) };
    if (!ch.noWeapon && !ch.zombie) { S.crate = World.free(p.x - 7, p.z - 6); S.ammo = World.free(p.x + 7, p.z - 6); }
    if (ch.noWeapon) { const q = World.randomSpot(p.x, p.z, 28); S.stalker = spawn('stalker', q); S.stalker.wake = 9; S.stalker.goal = null; }
    if (!ch.survival && !ch.zombie && ch.doc && !Store.data.docs[index]) S.doc = World.randomSpot(p.x, p.z, 22);
    S.supplies = []; S.visit = ch.survival ? 90 : 60; S.visitLeft = 0; S.supplyT = 30; S.heart = 0; S.breath = 2; S.amb = 4;
    if (!ch.zombie) {
      const list = ch.noWeapon ? { bandage:3, pill:2, battery:5 } : { bandage:4, pill:3, battery:4, ammo:5 };
      for (const [kind, n] of Object.entries(list)) for (let i = 0; i < n; i++) S.supplies.push({ kind, ...World.randomSpot(p.x, p.z, 8) });
    }
    nextStage(opt.stage || 0);
    SFX.music(mood());
  }

  const stage = () => S.ch.stages[S.st];
  function nextStage(to) {
    S.st = to === undefined ? S.st + 1 : to;
    const m = stage(); if (!m) return end(true);
    S.progress = 0; S.stT = 0; S.items = []; S.said = 0; S.boss = null; S.radius = null;
    const p = S.p, far = d => World.randomSpot(p.x, p.z, d, d + 30);
    if (m.type === 'collect' || m.type === 'gen') for (let i = 0; i < m.n; i++) {
      let q, k = 0; do { q = World.randomSpot(p.x, p.z, 14); } while (k++ < 30 && S.items.some(it => near(it, q) < 16));
      S.items.push({ type: m.type === 'gen' ? 'gen' : 'data', x:q.x, z:q.z, on:false });
    }
    if (m.type === 'goto') S.items.push({ type:'goal', ...(m.heli ? heliSpot() : far(22)) });
    if (m.type === 'hold') S.radius = { ...(S.ch.heli ? heliSpot() : far(10)), r:9 };
    if (m.type === 'boss') S.boss = spawn(m.boss, World.free(p.x, p.z - 18));
    if (m.heli && m.type === 'goto' && !S.evac) S.evac = { h:1.6, ...heliSpot() };
    if (to === undefined) { SFX.power(); hooks.toast(tr(m.text)); }
    say(m.say?.slice(0, 1)); S.said = 1;
    if (to === undefined && m.scene) hooks.scene(m.scene);
  }
  const heliSpot = () => World.free(World.HELI.x, World.HELI.z);
  const mood = () => S.ch.noWeapon ? 'horror' : S.boss ? 'boss' : 'combat';

  function spawn(type, at) {
    const Z = ZTYPES[type], p = at || World.randomSpot(S.p.x, S.p.z, 18, 34);
    const scale = Z.boss || type === 'boss' ? 1 : 1 + Math.min(1, S.t/600) + (S.index > 8 && !S.ch.survival ? .2 : 0);
    const z = { id:S.id++, type, x:p.x, z:p.z, yaw:0, walk:Math.random()*6, hp:Z.hp*scale, max:Z.hp*scale, cool: Z.human ? 1.5 : 0, flash:0, rage:0, slow:0, burn:0, skill:3+Math.random()*3, shots:0, fx:0, rise: Z.human || type === 'stalker' ? 0 : 1 };
    S.zombies.push(z); return z;
  }
  function pickType() {
    const i = S.ch.survival ? Math.min(4, 1 + (S.t/100|0)) : S.lvl;
    const pool = ['walker','walker','walker','walker','runner','crawler'];
    if (i >= 2) pool.push('runner','screamer','bomber');
    if (i >= 3) pool.push('spitter','spitter','crawler');
    if (i >= 2 && Math.random() < .02 + i*.008) return 'brute';
    return rand(pool);
  }
  const soldierType = () => { const r = Math.random(); return r < .14 ? 'heavy' : r < .26 && S.lvl > 1 ? 'marksman' : 'soldier'; };

  function damageZombie(z, dmg, byPlayer, head) {
    if (z.hp <= 0 || z.type === 'stalker') { if (z.type === 'stalker') z.flash = .08; return; }
    z.hp -= dmg; z.flash = .08;
    if (byPlayer) { S.points += 8*(S.dbl > 0 ? 2 : 1); S.hit = .12; }
    if (z.hp > 0) return;
    const Z = ZTYPES[z.type];
    S.kills++; S.points += (byPlayer ? Z.pts : Z.pts*.3|0)*(S.dbl > 0 ? 2 : 1);
    burst(z.x, 1.1, z.z, [.7,.04,.03], 14); SFX.die(loud(z), pan(z));
    if (S.corpses.length > 14) S.corpses.shift();
    S.corpses.push({ type:z.type, id:z.id, x:z.x, z:z.z, yaw:z.yaw, walk:0, cool:0, flash:0, slow:0, fall:0, sink:0, age:0 });
    const m = stage();
    if (m && ((m.type === 'kill' && !Z.human) || (m.type === 'hunt' && Z.human))) S.progress++;
    if (z.type === 'bomber') explode(z.x, z.z, 4, 220, 40);
    if (!S.ch.noWeapon && !S.ch.zombie && Math.random() < .07) S.drops.push({ kind:rand(['ammo','ammo','med','med','double','nuke']), x:z.x, z:z.z, t:20 });
    if (S.ch.zombie) S.p.hp = Math.min(S.p.max, S.p.hp + 25);
  }
  function burst(x, y, z, c, n, speed = 3) {
    for (let i = 0; i < n && S.fx.length < 300; i++)
      S.fx.push({ x, y, z, vx:(Math.random()-.5)*speed, vy:Math.random()*speed, vz:(Math.random()-.5)*speed, c, life:.5+Math.random()*.4, s:.07+Math.random()*.08 });
  }
  function explode(x, z, radius, zdmg, pdmg) {
    const o = { x, z };
    SFX.boom(loud(o)); S.shake = .35*loud(o); burst(x, 1, z, [1,.55,.1], 40, 9); burst(x, .5, z, [.3,.28,.26], 20, 6);
    S.glows.push({ x, y:1.4, z, r:radius*3, c:[2.2,1.2,.4], life:.25 });
    for (const e of S.zombies) if (near(e, o) < radius) damageZombie(e, zdmg, true);
    if (near(S.p, o) < radius) hurtPlayer(pdmg);
    for (const b of S.bots) if (!b.down && near(b, o) < radius) hurtBot(b, pdmg*.6);
  }
  function hurtPlayer(d) { if (S.over || S.p.hidden || d <= 0) return; S.p.hp -= d;
    if (d >= 14 && !S.ch.zombie && !S.p.bleed && Math.random() < .4) { S.p.bleed = true; hooks.toast(T('KAMU BERDARAH! Pakai perban.','YOU ARE BLEEDING! Use a bandage.')); } S.p.lastHit = S.t; S.shake = Math.max(S.shake, .12); SFX.hurt(); if (S.p.hp <= 0) { S.p.hp = 0; end(false); } }
  function hurtBot(b, d) { b.hp -= d; if (b.hp <= 0 && !b.down) { b.hp = 0; b.down = true; b.revive = 0; hooks.say(b.name, T('Aku tumbang! Tolong!', 'I\'m down! Help!')); } }
  function end(win) { if (S.over) return; S.over = true; (win ? hooks.win : hooks.lose)(); }

  // ---------- senjata ----------
  function shoot() {
    const p = S.p, g = p.guns[p.cur];
    if (!g || p.cool > 0 || p.reloading > 0 || p.healing) return;
    if (g.cls !== 'claws' && g.ammo <= 0 && g.reserve <= 0) {   // peluru habis: pisau
      p.cool = .65; p.stab = .25; SFX.tick();
      for (const z of S.zombies) { const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw; if (near(z, p) < 2.4 && Math.cos(a) > .5) { burst(z.x, 1.3, z.z, [.8,.05,.03], 8); damageZombie(z, 90, true); break; } }
      return;
    }
    if (g.cls === 'claws') {
      p.cool = g.rate; p.kick = .14; SFX.snarl(.6);
      for (const z of S.zombies) { const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw; if (near(z, p) < 2.6 && Math.cos(a) > .4) { burst(z.x, 1.3, z.z, [.8,.05,.03], 10); damageZombie(z, g.dmg, true); } }
      return;
    }
    if (g.ammo <= 0) return reload();
    p.cool = g.rate; p.burst = (g.burst || 1) - 1; p.burstT = .07;
    fireRound();
  }
  function fireRound() {
    const p = S.p, g = p.guns[p.cur], eye = 1.65;
    if (g.ammo <= 0) { p.burst = 0; return; }
    g.ammo--; p.kick = g.boom || g.cls === 'sniper' || g.cls === 'shotgun' ? .16 : .06; p.flash = .06;
    SFX.shot(1, g.cls);
    if (document.body.classList.contains('touch')) {   // bantuan bidik ringan
      let best = null, bd = input.aim ? .08 : .15;
      for (const z of S.zombies) {
        if (z.type === 'stalker') continue;
        const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        if (da < bd && World.visible(p, z)) { bd = da; best = z; }
      }
      if (best) { p.yaw = Math.atan2(-(best.x-p.x), -(best.z-p.z)); p.pitch = Math.atan2((best.type === 'crawler' ? .4 : 1.3*ZTYPES[best.type].s) - eye, near(best, p)); }
    }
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
    if (!g || g.cls === 'claws' || p.reloading > 0 || g.ammo >= g.mag || g.reserve <= 0) return;
    p.reloading = g.reload; SFX.reload();
  }

  // ---------- interaksi ----------
  function context() {
    const p = S.p;
    if (p.healing) return null;
    if (p.hidden) return { text:T('Keluar dari loker','Leave the locker'), run() { p.x = p.hidden.x; p.z = p.hidden.z; p.hidden = null; SFX.door(); } };
    const down = S.bots.find(b => b.down && near(b, p) < 2.2);
    if (down) return { text:`${T('Bangunkan','Revive')} ${down.name}`, run() { down.down = false; down.hp = down.max*.6; SFX.buy(); } };
    const locker = World.info.lockers.find(l => near(l, p) < 1.7);
    if (locker && S.stalker) return { text:T('Sembunyi di loker','Hide in locker'), run() { p.hidden = { x:p.x, z:p.z, seen: S.chase && near(S.stalker, p) < 4 }; p.x = locker.x; p.z = locker.z; SFX.door(); } };
    const gen = S.items.find(i => i.type === 'gen' && !i.on && near(i, p) < 3);
    if (gen) return { text:T('Nyalakan','Activate'), run() { gen.on = true; S.progress++; SFX.power(); for (let i = 0; i < 4; i++) spawn(pickType()); } };
    if (S.crate && near(S.crate, p) < 2.8) {
      const box = S.box;
      if (box.state === 'spin') return { text:T('Gacha berputar...','Spinning...'), run() {} };
      if (box.state === 'ready') { const w = WEAPONS[box.id]; return { text:`${T('Ambil','Take')} ${w.name} [${T(RARITY[w.r].name, RARITY[w.r].en)}]`, run() {
        const slot = p.guns.findIndex(g => g.key === box.id), s = slot >= 0 ? slot : p.cur; p.guns[s] = gun(box.id); p.cur = s; p.reloading = 0; p.cool = .3; box.state = 'idle'; SFX.buy();
        if (S.ch.survival && ++box.uses >= 3) { box.uses = 0; S.crate = World.randomSpot(p.x, p.z, 16, 40); hooks.toast(T('Kotak Gacha pindah! Lihat radar.','The Gacha Box moved! Check the radar.')); } } }; }
      return { text:T('Gacha Senjata — 950 poin','Weapon Gacha — 950 pts'), run() {
        if (S.points < 950) return hooks.say('Sistem', T('Poin belum cukup.','Not enough points.'));
        S.points -= 950; SFX.buy(); box.state = 'spin'; box.t = 2.6; box.next = 0; } };
    }
    if (S.ammo && near(S.ammo, p) < 2.8) return { text:T('Isi amunisi & granat — 500 poin','Refill ammo & grenades — 500 pts'), run() {
      if (S.points < 500) return hooks.say('Sistem', T('Poin belum cukup.','Not enough points.'));
      S.points -= 500; SFX.buy(); p.nades = 3; for (const g of p.guns) { g.reserve = g.res; g.ammo = g.mag; } } };
    return null;
  }
  const SUP = { bandage:['Perban','Bandage'], pill:['Painkiller','Painkiller'], battery:['Baterai','Battery'], ammo:['Amunisi','Ammo'] };
  function take(kind) {
    const p = S.p;
    if (kind === 'ammo') { let got = false; for (const g of p.guns) if (g.reserve < g.res) { g.reserve = Math.min(g.res, g.reserve + Math.ceil(g.mag*1.5)); got = true; }
      if (p.nades < 3 && Math.random() < .35) { p.nades++; got = true; } if (!got) return false; }
    else { const k = kind === 'battery' ? 'spare' : kind; if (p[k] >= 5) return false; p[k]++; }
    SFX.buy(); hooks.toast('+ ' + T(...SUP[kind])); return true;
  }
  // memakai perban / painkiller butuh waktu: cari tempat aman dulu
  function startHeal(kind) {
    const p = S.p;
    if (p.healing || p.hidden || S.ch.zombie) return;
    if (p[kind] <= 0) return hooks.toast(T(`${SUP[kind][0]} habis!`, `No ${SUP[kind][1].toLowerCase()} left!`));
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
  // Si Penjagal datang berkunjung di bab bersenjata
  function visits(dt) {
    const m = stage();
    if (S.ch.noWeapon || S.ch.zombie || (!S.ch.survival && (S.index < 1 || m.type === 'hunt' || m.type === 'boss'))) { if (!S.ch.noWeapon && S.stalker) leave(); return; }
    if (!S.stalker) { if ((S.visit -= dt) <= 0) { S.stalker = spawn('stalker', World.randomSpot(S.p.x, S.p.z, 22, 34)); S.stalker.wake = 4; S.stalker.goal = null; S.visitLeft = 32; SFX.roar(.7); SFX.stinger();
      hooks.toast(T('SI PENJAGAL DATANG. Peluru tidak mempan. SEMBUNYI!','THE BUTCHER IS COMING. Bullets do nothing. HIDE!')); } }
    else if ((S.visitLeft -= dt) <= 0 && !S.chase) { leave(); hooks.toast(T('Langkahnya menjauh...','Its footsteps fade away...')); }
  }
  function leave() { S.zombies.splice(S.zombies.indexOf(S.stalker), 1); S.stalker = null; S.chase = false; S.visit = 80 + Math.random()*40; }
  function atmosphere(dt) {
    const p = S.p, d = S.stalker ? near(S.stalker, p) : 99, danger = Math.max(S.chase ? .8 : 0, 1 - d/18, p.hp < 35 ? .6 : 0);
    if ((S.heart -= dt) <= 0 && danger > .2) { S.heart = 1.2 - danger*.7; SFX.heart(.4 + danger*.8); }
    if ((S.breath -= dt) <= 0) { const hard = p.stamina < .4 || danger > .6; S.breathOut = !S.breathOut; S.breath = hard ? .8 : 2.4; if (hard || p.hidden) SFX.breath(hard ? 1 : .4, S.breathOut); }
    if ((S.amb -= dt) <= 0) { S.amb = 5 + Math.random()*9; const r = Math.random(), side = Math.random()*2 - 1; SFX[r < .4 ? 'creak' : r < .75 ? 'drip' : 'whisper'](side); }
    if (p.nv && (p.bat -= 1.5*dt) <= 0) { if (p.spare > 0) { p.spare--; p.bat = 100; SFX.reload(); hooks.toast(T('Ganti baterai','Battery swapped')); } else { p.bat = 0; p.nv = false; hooks.toast(T('BATERAI HABIS','BATTERY DEAD')); } }
    for (const s of S.supplies) if (!s.got && near(s, p) < 1.5 && !p.hidden && take(s.kind)) s.got = true;
    S.supplies = S.supplies.filter(s => !s.got);
    if ((S.supplyT -= dt) <= 0 && !S.ch.zombie) { S.supplyT = S.boss ? 14 : 30;
      if (S.supplies.length < 16) S.supplies.push({ kind: S.ch.noWeapon ? rand(['bandage','battery','pill']) : S.boss ? 'ammo' : rand(['bandage','ammo','ammo','pill','battery']), ...World.randomSpot(p.x, p.z, 10, 30) }); }
    if (S.bots.some(b => b.name === 'Sari' && !b.down && near(b, p) < 4) && p.bandage < 2 && (S.medic = (S.medic ?? 45) - dt) <= 0) { S.medic = 45; p.bandage++; hooks.say('Sari', T('Ini perban. Jangan boros.','Here, a bandage. Make it last.')); }
  }
  function pickup(d) {
    const p = S.p; SFX.power();
    if (d.kind === 'ammo') take('ammo');
    if (d.kind === 'med') take('bandage');
    if (d.kind === 'pill' || d.kind === 'battery') take(d.kind);
    if (d.kind === 'double') { S.dbl = 25; hooks.toast(T('POIN GANDA','DOUBLE POINTS')); }
    if (d.kind === 'nuke') { hooks.toast(T('NUKLIR!','NUKE!')); SFX.boom(1); S.shake = .5; S.glows.push({ x:p.x, y:4, z:p.z, r:60, c:[3,2.6,1.5], life:.4 }); for (const z of [...S.zombies]) if (near(z, p) < 25 && !ZTYPES[z.type].boss && z.type !== 'boss' && z.type !== 'stalker') damageZombie(z, 1e6, false); }
  }

  function update(dt) {
    if (!S || S.over) return;
    S.t += dt; S.stT += dt;
    const p = S.p, m = stage(), key = k => input.pressed.has(k);

    // gerak pemain
    let mx = input.mx, mz = input.mz; const len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
    const running = input.sprint && mz > 0 && p.stamina > .02 && !p.healing && !p.crouch;
    p.stamina = Math.max(0, Math.min(1, p.stamina + (running ? (p.calm > 0 ? -.03 : -.15) : .1)*dt));
    const spd = (running ? 6.2 : p.crouch ? 2 : 3.8)*(p.healing ? .5 : 1)*(S.ch.zombie ? 1.3 : 1), sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    if (!p.hidden) { World.move(p, (mx*cy - mz*sy)*spd*dt, (-mx*sy - mz*cy)*spd*dt, .4);
      const before = p.bob; p.bob += len*spd*dt*1.6; if ((before/Math.PI|0) !== (p.bob/Math.PI|0)) SFX.step(running ? 1 : p.crouch ? .2 : .6);
      if (key('crouch')) p.crouch = !p.crouch; }
    p.cool -= dt; p.kick = Math.max(0, p.kick - dt*.5); p.flash -= dt;
    if (p.reloading > 0 && (p.reloading -= dt) <= 0) { const g = p.guns[p.cur], take = Math.min(g.mag - g.ammo, g.reserve); g.ammo += take; g.reserve -= take; }
    p.stab = Math.max(0, (p.stab || 0) - dt);
    if (key('bandage')) startHeal('bandage');
    if (key('pill')) startHeal('pill');
    if (key('nv')) { if (p.nv) p.nv = false; else if (p.bat > 0 || p.spare > 0) p.nv = true; SFX.tick(); }
    updateHeal(dt); atmosphere(dt); visits(dt);
    p.ads += ((input.aim && p.reloading <= 0 && !S.ch.zombie ? 1 : 0) - p.ads)*Math.min(1, dt*12);
    if (p.guns.length && !p.healing) {
      if (key('swap')) { p.cur = 1 - p.cur; p.reloading = 0; p.cool = .25; p.burst = 0; }
      if (key('reload')) reload();
      if (input.fire && p.guns[p.cur].cls === 'minigun') p.spin += dt*22;
      if (p.burst > 0 && (p.burstT -= dt) <= 0) { p.burst--; p.burstT = .07; fireRound(); }
      if (key('grenade')) {
        if (S.ch.zombie) { if (p.cool <= 0) { for (let i = 0; i < 12; i++) World.move(p, -sy*.35, -cy*.35, .4); p.cool = .2; p.kick = .2; SFX.snarl(1); shoot(); } }
        else if (p.nades > 0) { p.nades--; S.nades.push({ x:p.x, y:1.6, z:p.z, vx:-sy*13, vy:4 + Math.sin(p.pitch)*9, vz:-cy*13, t:1.4 }); }
      }
      if (input.fire) { shoot(); if (!p.guns[p.cur].auto && !S.ch.zombie) input.fire = false; }
    }
    if (key('order') && S.bots.length) { S.follow = !S.follow; hooks.say('Kapten Arya', S.follow ? T('Regu, ikuti saya!','Squad, on me!') : T('Regu, tahan posisi!','Squad, hold position!')); }
    updateBox(dt);
    const ctx = context();
    if (key('use') && ctx) ctx.run();
    input.pressed.clear();

    // muncul musuh
    if (!S.ch.noWeapon) {
      const late = S.ch.survival ? S.t/600 : Math.min(1, S.stT/90);
      if (m.type === 'hunt') {
        const alive = S.zombies.filter(z => ZTYPES[z.type].human).length;
        if ((S.spawnT -= dt) <= 0 && alive < Math.min(S.ch.zombie ? 9 : 4 + S.lvl, m.n - S.progress)) { S.spawnT = 1.4; spawn(soldierType()); }
      } else {
        const cap = m.type === 'boss' ? 5 : S.stalker ? 3 : Math.round((S.ch.survival ? 9 + late*18 : 5 + S.lvl*2 + late*4));
        if ((S.spawnT -= dt) <= 0) { S.spawnT = Math.max(.7, 2.5 - late - S.lvl*.1);
          if (S.zombies.length < cap && !(m.type === 'goto' && S.zombies.length > cap*.6)) spawn(S.ch.survival && S.t > 240 && Math.random() < .12 ? soldierType() : pickType()); }
        if (S.ch.survival && !S.bossSpawned && S.t > 450) { S.bossSpawned = true; const b = spawn('raka', World.randomSpot(p.x, p.z, 20)); b.hp = b.max = 4000; SFX.roar(1); }
      }
    }
    if ((S.growlT -= dt) <= 0) { S.growlT = .5 + Math.random()*1.4; const c = S.zombies.filter(z => !ZTYPES[z.type].human && near(z, p) < 28); if (c.length) { const z = rand(c); SFX.groan(loud(z), pan(z)); } }

    if ((S.flowT -= dt) <= 0) { S.flowT = .35; World.flow(p.x, p.z); }
    updateZombies(dt); updateBots(dt);

    // granat, roket, asam, partikel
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
    for (const c of S.corpses) { c.age += dt; c.fall = Math.min(1, c.age*2.2); c.sink = Math.max(0, c.age - 6)*.3; }
    S.corpses = S.corpses.filter(c => c.age < 8);
    for (const b of [...S.beams, ...S.glows]) b.life -= dt;
    S.beams = S.beams.filter(b => b.life > 0); S.glows = S.glows.filter(b => b.life > 0);
    for (const a of S.spits) {
      a.x += a.vx*dt; a.y += a.vy*dt; a.z += a.vz*dt; a.vy -= 6*dt; a.t -= dt;
      for (const tgt of [p, ...S.bots]) if (!tgt.down && a.t > 0 && a.y < 2 && near(a, tgt) < .6) { a.t = 0; if (tgt === p) hurtPlayer(ZTYPES.spitter.dmg); else hurtBot(tgt, ZTYPES.spitter.dmg); }
      if (a.y < 0 || World.blocked(a.x, a.z, .05)) a.t = 0;
    }
    S.spits = S.spits.filter(a => a.t > 0);
    for (const f of S.fx) { f.life -= dt; f.vy -= 9*dt; f.x += f.vx*dt; f.y = Math.max(.03, f.y + f.vy*dt); f.z += f.vz*dt; }
    S.fx = S.fx.filter(f => f.life > 0);
    for (const d of S.drops) { d.t -= dt; if (near(d, p) < 1.3) { d.t = 0; pickup(d); } }
    S.drops = S.drops.filter(d => d.t > 0);
    S.zombies = S.zombies.filter(z => z.hp > 0);
    S.shake = Math.max(0, S.shake - dt); S.hit = Math.max(0, S.hit - dt); S.dbl -= dt;
    if (S.doc && near(S.doc, p) < 1.8) { S.doc = null; S.gotDoc = true; Store.data.docs[S.index] = true; Store.save(); SFX.power(); hooks.toast(T('DOKUMEN RAHASIA ditemukan!','SECRET DOCUMENT found!')); }
    if (S.ch.noWeapon || S.stalker) SFX.music(S.chase ? 'boss' : 'horror'); else SFX.music(S.boss ? 'boss' : 'combat');

    // misi
    const frac = m.type === 'boss' ? 1 - S.boss.hp/S.boss.max : S.progress/m.n;
    if (m.say && S.said < m.say.length && frac >= S.said/m.say.length) say([m.say[S.said++]]);
    if (m.type === 'collect') { for (const it of S.items) if (!it.got && near(it, p) < 1.8 && !p.hidden) { it.got = true; S.progress++; SFX.buy(); }
      S.items = S.items.filter(i => !i.got); }
    if (m.type === 'goto' && near(S.items[0], p) < (m.heli ? 4.5 : 2.6)) S.progress = 1;
    if (m.type === 'survive') S.progress = Math.min(S.stT, m.n);
    if (m.type === 'hold') { if (near(S.radius, p) < S.radius.r) S.progress = Math.min(m.n, S.progress + dt); }
    if (m.type === 'boss' && S.boss.hp <= 0) S.progress = 1;
    if (m.heli && m.type === 'survive') {
      if (m.n - S.stT < 20 && !S.evac) { S.evac = { h:30, ...heliSpot() }; hooks.say('Pilot Garuda-2', T('Saya di atas kalian!','I\'m right above you!')); }
    }
    if (S.evac) { S.evac.h = Math.max(1.6, S.evac.h - dt*1.6); if ((S.evac.snd = (S.evac.snd || 0) - dt) <= 0) { S.evac.snd = .11; SFX.heli(loud(S.evac)); } }
    if (S.ch.survival && m.type === 'survive' && S.stT >= m.n) { if (near(p, S.evac) < 4.5) S.progress = m.n; else return; if (near(p, S.evac) < 4.5) return end(true); }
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
    let speed = Z.spd*(z.slow > 0 ? .35 : 1);
    if (see && td < Z.range) { const side = Math.sin(S.t*.8 + z.id*2.1); [dx, dz] = [Math.cos(z.yaw)*side, -Math.sin(z.yaw)*side]; speed *= .45; if (td < 5) { dx = -(tgt.x-z.x)/td; dz = -(tgt.z-z.z)/td; } }
    World.move(z, dx*speed*dt, dz*speed*dt, .35); z.walk += speed*dt*3;
    if (see && z.cool <= 0 && td < Z.range + 3) {
      z.shots = z.shots > 0 ? z.shots - 1 : Z.burst - 1;
      z.cool = z.shots ? .14 : Z.rest*(.8 + Math.random()*.5);
      z.fx = .06; SFX.shot(.45*loud(z), WEAPONS[Z.gun].cls, pan(z));
      const hit = Math.random() < Math.max(.18, .75 - td/40);
      S.beams.push({ a:[z.x, 1.35, z.z], b:[tgt.x + (hit ? 0 : (Math.random()-.5)*2), 1.2, tgt.z + (hit ? 0 : (Math.random()-.5)*2)], w:.02, c:[1,.55,.3], life:.06 });
      if (hit) { if (tgt === S.p) hurtPlayer(Z.dmg); else hurtBot(tgt, Z.dmg*.6); }
    }
  }
  // Si Penjagal: tidak bisa dibunuh, mengejar bila melihat, kehilangan jejak bila sembunyi
  function stalkerAI(z, dt) {
    const p = S.p;
    if (z.wake > 0) { z.wake -= dt; return; }
    const d = near(z, p), sees = !p.hidden && (d < (p.crouch ? 4 : 8) || d < (p.crouch ? 13 : 24) && World.visible(z, p));
    if (sees) { if (!S.chase) { SFX.roar(1); SFX.stinger(); hooks.toast(T('DIA MELIHATMU! LARI!','IT SEES YOU! RUN!')); } S.chase = true; z.memory = 4; }
    else if ((z.memory = (z.memory || 0) - dt) <= 0 || p.hidden) S.chase = false;
    let gx, gz, speed;
    if (p.hidden && p.hidden.seen && d < 4) { p.hp -= 30; p.x = p.hidden.x; p.z = p.hidden.z; p.hidden = null; SFX.door(); return; }
    if (S.chase) { gx = p.x; gz = p.z; speed = ZTYPES.stalker.spd + Math.min(1.1, S.t/150);
      if (!World.visible(z, p)) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; } }
    else {
      if (!z.goal || near(z, z.goal) < 2 || (z.stuck += dt) > 7) { z.goal = Math.random() < .55 ? World.randomSpot(p.x, p.z, 8, 20) : World.randomSpot(z.x, z.z, 12); z.stuck = 0; }
      gx = z.goal.x; gz = z.goal.z; speed = 2;
    }
    const q = Math.hypot(gx - z.x, gz - z.z) || 1, ox = z.x, oz = z.z;
    World.move(z, (gx - z.x)/q*speed*dt, (gz - z.z)/q*speed*dt, .35);
    if (!S.chase && Math.hypot(z.x-ox, z.z-oz) < speed*dt*.3) z.stuck += dt*8;
    z.yaw = Math.atan2(gx - z.x, gz - z.z); z.walk += speed*dt*3; z.cool -= dt;
    if ((z.stepT = (z.stepT || 0) - dt) <= 0) { z.stepT = 1.6/speed; SFX.step(3*loud(z), pan(z)); }
    if (!p.hidden && d < 1.9 && z.cool <= 0) { z.cool = 1.6; hurtPlayer(ZTYPES.stalker.dmg); S.shake = .4; SFX.roar(.8); }
  }

  function updateZombies(dt) {
    const p = S.p;
    for (const z of S.zombies) {
      if (z.hp <= 0) continue;
      const Z = ZTYPES[z.type];
      z.flash -= dt; z.slow -= dt; z.burn -= dt;
      if (z.type === 'stalker') { stalkerAI(z, dt); continue; }
      if (z.rise > 0) { z.rise -= dt*1.3; continue; }
      if (z.burn > 0) { if (Math.random() < dt*10) burst(z.x, 1.3, z.z, [1,.5,.05], 1, 1); damageZombie(z, 45*dt, true); if (z.hp <= 0) continue; }
      let tgt = p, td = near(z, p);
      for (const b of S.bots) if (!b.down) { const d = near(z, b); if (d < td*.7) { tgt = b; td = d; } }
      if (Z.human) { soldierAI(z, Z, tgt, td, dt); continue; }
      const reach = .7 + Z.s*.5, see = World.visible(z, tgt);
      let gx = tgt.x, gz = tgt.z;
      if (!see) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; }
      let dx = gx - z.x, dz = gz - z.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      z.yaw = Math.atan2(dx, dz); z.cool -= dt; z.rage -= dt; z.skill -= dt;
      let speed = Z.spd * (z.rage > 0 ? 1.7 : 1) * (z.slow > 0 ? .35 : 1);
      if (z.type === 'spitter' && see && td < 15 && td > 4) {
        speed = 0;
        if (z.cool <= 0) { z.cool = 2.4; const t = td/11; S.spits.push({ x:z.x, y:1.6, z:z.z, vx:(tgt.x-z.x)/t, vy:3*t - .4/t, vz:(tgt.z-z.z)/t, t:3 }); }
      }
      if (z.type === 'screamer' && z.skill <= 0 && td < 25) { z.skill = 9; SFX.scream(loud(z), pan(z)); for (const o of S.zombies) if (near(o, z) < 14) o.rage = 5; }
      if ((z.type === 'boss' || z.type === 'raka') && z.skill <= 0) { z.skill = 11; SFX.roar(1); for (let i = 0; i < 3; i++) spawn(rand(['runner','crawler','bomber'])); z.rage = 3.5; }
      if (td > reach) {
        for (const o of S.zombies) if (o !== z) { const ox = z.x-o.x, oz = z.z-o.z, q = Math.hypot(ox, oz); if (q < .8 && q > .001) { dx += ox/q*.5; dz += oz/q*.5; } }
        World.move(z, dx*speed*dt, dz*speed*dt, .35); z.walk += speed*dt*4;
      } else if (z.type === 'bomber') { z.hp = 0; explode(z.x, z.z, 3.6, 180, Z.dmg); }
      else if (z.cool <= 0) { z.cool = 1.15; SFX.snarl(loud(z), pan(z)); if (tgt === p) hurtPlayer(Z.dmg); else hurtBot(tgt, Z.dmg*.6); }
    }
  }

  function updateBots(dt) {
    const p = S.p;
    S.bots.forEach((b, i) => {
      b.cool -= dt; b.fx -= dt;
      if (b.down) {
        const helper = S.bots.some(o => o !== b && !o.down && near(o, b) < 3);
        b.revive += dt * (helper ? 2.5 : 1);
        if (b.revive > 25) { b.down = false; b.hp = b.max*.5; hooks.say(b.name, T('Aku kembali!','I\'m back!')); }
        return;
      }
      let foe = null, fd = b.range;
      for (const z of S.zombies) { const d = near(b, z); if (z.hp > 0 && z.type !== 'stalker' && !(z.rise > 0) && d < fd && World.visible(b, z)) { foe = z; fd = d; } }
      if (S.follow) {
        const a = p.yaw + (i - (S.bots.length-1)/2)*.7, gx = p.x + Math.sin(a)*3.5, gz = p.z + Math.cos(a)*3.5;
        let goal = World.blocked(gx, gz, .4) ? p : { x:gx, z:gz };
        if (near(b, goal) > 1) {
          if (!World.visible(b, goal)) { const n = World.steer(b.x, b.z); if (n) goal = { x:n[0], z:n[1] }; }
          const d = near(b, goal) || 1, v = near(b, p) > 9 ? 7 : 4;
          World.move(b, (goal.x-b.x)/d*v*dt, (goal.z-b.z)/d*v*dt, .35); b.walk += v*dt*2.5; b.yaw = Math.atan2(goal.x-b.x, goal.z-b.z);
          if (near(b, p) > 24) { b.x = p.x; b.z = p.z; }
        }
      }
      if (foe) {
        b.yaw = Math.atan2(foe.x-b.x, foe.z-b.z);
        if (b.cool <= 0) { b.cool = b.rate*(.8 + Math.random()*.4); b.fx = .05; SFX.shot(.22*loud(b), WEAPONS[b.gun].cls, pan(b)); damageZombie(foe, b.dmg*.6, false); }
      }
      if (b.name === 'Sari') for (const o of [p, ...S.bots]) if (!o.down && near(b, o) < 7) o.hp = Math.min(o.max, o.hp + 4*dt);
    });
  }

  // ---------- gambar ----------
  function render(time) {
    const night = !!(S && S.p.nv && !Dialog.open);
    R.canvas.classList.toggle('nv', night);
    if (Dialog.open) return Dialog.render(time, ENVS[api.backdrop] || ENVS.merah);
    R.begin(); World.drawDynamic(time);
    let cam, env = ENVS[api.backdrop] || ENVS.merah;
    if (!S) {
      const c = World.free(0, 0);
      cam = { x:c.x + Math.sin(time*.07)*9, y:3.1, z:c.z + Math.cos(time*.07)*9, yaw:time*.07, pitch:-.14, fov:1.1 };
      World.sky(cam, env);
      ['walker','runner','brute','screamer','walker','spitter'].forEach((type, i) => {
        const a = time*.07 + (i-2.5)*.27, d = 2.5 + (i % 3)*1.3;
        drawZombie({ type, id:i+1, x:c.x + Math.sin(a)*d, z:c.z + Math.cos(a)*d, yaw:a, walk:time*2 + i, cool:0, flash:0, slow:0 }, time);
      });
      R.draw(cam, env, World.nearLights(cam, time, 8)); return;
    }
    const p = S.p, sh = S.shake, g = p.guns[p.cur];
    env = S.env;
    if (night) env = { ...env, fog:[.02,.05,.02], sky:[.01,.03,.01], amb:[1,1.1,1], dens:Math.min(env.dens, .04), flash:.4 };
    else if (env !== ENVS.fajar) env = { ...env, amb:env.amb.map(v => v*.68), dens:env.dens*1.2 };
    const tall = R.canvas.clientWidth < R.canvas.clientHeight, base = tall ? 1.35 : 1.1;
    cam = { x:p.x, y:(S.ch.zombie ? 1.45 : p.crouch ? 1.1 : 1.65) + Math.sin(p.bob)*.045 + (Math.random()-.5)*sh*.3, z:p.z, yaw:p.yaw + (Math.random()-.5)*sh*.08, pitch:p.pitch + p.kick*.25 + (p.healing?.kind === 'pill' ? Math.max(0, Math.sin((p.healing.t/p.healing.dur - .55)/.3*Math.PI))*(p.healing.t/p.healing.dur < .85 ? .2 : 0) : 0),
      fov: base - p.ads*(g?.scope ? base - .34 : .32) };
    if (p.hidden) cam.y = 1.5;
    World.sky(cam, env);
    for (const z of S.zombies) if (near(z, p) < 48) drawZombie(z, S.t);
    for (const c of S.corpses) drawZombie(c, c.id);
    for (const b of S.bots) drawSoldier(b, S.t);
    drawStations();
    const m = stage();
    for (const it of S.items) {
      R.push(); R.translate(it.x, 0, it.z);
      if (it.type === 'data') { R.box(0, .4, 0, .7, .8, .5, [.5,.52,.56], TX.metal); R.box(0, 8, 0, .09, 13, .09, [.25,.55,1], 0, 1);
        R.translate(0, 1.2 + Math.sin(S.t*3)*.12, 0); R.rotY(S.t*2); R.box(0, 0, 0, .46, .32, .1, [.35,.75,1], TX.energy, 1); }
      else if (it.type === 'goal') { if (!m.heli) { R.box(0, 8, 0, .2, 16, .2, [.25,.8,1], 0, 1); R.rotY(S.t); R.box(0, .08, 0, 2.4, .08, .3, [.25,.8,1], 0, 1); R.box(0, .08, 0, .3, .08, 2.4, [.25,.8,1], 0, 1); } }
      else { R.box(0, .65, 0, 1.2, 1.2, .8, [.75,.6,.2], TX.paint); R.panel(0, .65, .41, 1, .45, [1,1,1], TX.hazard);
        R.box(.3, 1.35, 0, .22, .22, .22, it.on ? [.2,1,.3] : [1,.15,.1], 0, 1); if (!it.on) R.box(0, 8, 0, .09, 12, .09, [1,.35,.1], 0, 1); }
      R.pop();
    }
    if (S.radius) for (let i = 0; i < 28; i++) { const a = i/28*6.2832 + S.t*.2; R.box(S.radius.x + Math.cos(a)*S.radius.r, .1, S.radius.z + Math.sin(a)*S.radius.r, .3, .2, .3, [.3,1,.8], 0, 1); }
    if (S.radius) R.box(S.radius.x, 8, S.radius.z, .16, 16, .16, [.3,1,.8], 0, 1);
    if (S.doc) { R.push(); R.translate(S.doc.x, .9 + Math.sin(S.t*2)*.1, S.doc.z); R.rotY(S.t); R.box(0, 0, 0, .34, .44, .04, [1,.9,.5], 0, 1); R.box(0, .08, .025, .22, .04, .01, [.7,.1,.05], 0, 1); R.pop(); }
    drawSupplies();
    const DC = { pill:[1,.6,.15], battery:[.3,1,.5], ammo:[.4,1,.4], med:[1,.3,.3], double:[1,.85,.2], nuke:[.6,.6,1] };
    for (const d of S.drops) if (d.t > 5 || Math.sin(d.t*14) > 0) { R.push(); R.translate(d.x, .8 + Math.sin(S.t*3)*.12, d.z); R.rotY(S.t*2.5);
      if (d.kind === 'med') { R.box(0,0,0,.46,.16,.16,DC.med,0,1); R.box(0,0,0,.16,.46,.16,DC.med,0,1); } else if (d.kind === 'nuke') { R.cyl(0,0,0,.18,.18,.34,8,1,DC.nuke,TX.energy,1); R.cyl(0,.26,0,.18,.02,.18,8,1,DC.nuke,TX.energy,1); } else R.box(0,0,0,.34,.34,.34,DC[d.kind],TX.energy,1);
      R.pop(); }
    for (const n of S.nades) { R.push(); R.translate(n.x, n.y, n.z); R.rotX(n.t*9); R.cyl(0, 0, 0, .1, .08, .22, 7, 1, [.45,.6,.3], TX.metal); R.box(0, .14, 0, .05, .08, .05, [1,.3,.1], 0, 1); R.pop(); }
    for (const r of S.rockets) { R.push(); R.translate(r.x, r.y, r.z); R.rotY(Math.atan2(r.vx, r.vz)); R.cyl(0, 0, 0, .09, .09, .42, 7, 2, [.5,.55,.35], TX.paint); R.box(0, 0, -.28, .1, .1, .1, [1,.6,.15], TX.fire, 1); R.pop(); }
    for (const a of S.spits) { R.push(); R.translate(a.x, a.y, a.z); R.rotY(S.t*8); R.rotX(S.t*6); R.box(0, 0, 0, .24, .24, .24, [.55,1,.15], TX.energy, 1); R.pop(); }
    for (const f of S.fx) R.box(f.x, f.y, f.z, f.s, f.s, f.s, f.c, 0, .8);
    for (const b of S.beams) R.beam(b.a, b.b, b.w, b.c);
    if (S.evac) drawHeli(S.evac.x, S.evac.h, S.evac.z, S.t);
    if (p.hidden) { R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch); for (let i = -4; i <= 4; i++) R.box(0, i*.09, -.3, 1.4, .062, .02, [.12,.16,.18], TX.metal); R.pop(); }
    else if (p.healing) drawHeal(cam);
    else if (g && g.cls !== 'claws' && !g.ammo && !g.reserve) drawKnife(cam);
    else if (g?.cls === 'claws') drawClaws(cam);
    else if (g && !(g.scope && p.ads > .8)) drawView(cam, g);
    const lights = [...S.glows, ...World.nearLights(cam, time, 6)];
    if (p.flash > 0) lights.unshift({ x:p.x - Math.sin(p.yaw)*1.4, y:1.6, z:p.z - Math.cos(p.yaw)*1.4, r:9, c: g.r === 3 ? g.skin[1].map(v => v*1.6) : [1.7,1.25,.6] });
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
  function drawSupplies() {
    for (const s of S.supplies) {
      if (near(s, S.p) > 40) continue;
      R.push(); R.translate(s.x, .28 + Math.sin(S.t*2 + s.x)*.05, s.z); R.rotY(S.t*1.2);
      if (s.kind === 'bandage') { R.cyl(0, 0, 0, .15, .15, .2, 10, 1, [.95,.93,.86], TX.cloth, .45); R.box(0, .11, 0, .14, .012, .05, [1,.1,.1], 0, 1); R.box(0, .112, 0, .05, .012, .14, [1,.1,.1], 0, 1); }
      else if (s.kind === 'pill') { R.cyl(0, 0, 0, .1, .1, .26, 8, 1, [1,.55,.1], TX.metal, .5); R.cyl(0, .17, 0, .11, .11, .07, 8, 1, [.95,.95,.95], 0, .6); }
      else if (s.kind === 'battery') { R.cyl(0, 0, 0, .09, .09, .28, 8, 1, [.25,.9,.4], TX.metal, .6); R.box(0, .17, 0, .06, .05, .06, [.9,.9,.9], 0, .8); }
      else { R.box(0, 0, 0, .34, .2, .22, [.45,.55,.3], TX.paint, .35); for (let i = -1; i <= 1; i++) R.cyl(i*.09, .16, 0, .03, .01, .13, 6, 1, [1,.8,.3], TX.metal, .7); }
      R.pop();
    }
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
  function drawKnife(cam) {
    const s = S.p.stab; R.viewmodel(); R.push(); R.translate(cam.x, cam.y, cam.z); R.rotY(cam.yaw); R.rotX(cam.pitch);
    R.translate(.16 - s*.5, -.17 + s*.15, -.42 - s*.5); R.rotY(.3 + s); R.rotX(.2);
    R.box(0, 0, -.14, .012, .045, .18, [.85,.88,.92], TX.metal, .2); R.box(0, 0, -.035, .02, .07, .02, [.3,.3,.3], TX.metal); R.box(0, 0, .02, .03, .04, .09, [.15,.12,.1], TX.wood);
    hand(0, -.02, .03); R.box(.03, -.05, .17, .075, .075, .24, SLEEVE, TX.camo); R.pop();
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

  const api = { backdrop:'merah', start, update, render, input, hooks, context, spawn, drawHeli, stop() { S = null; }, get state() { return S; } };
  return api;
})();
