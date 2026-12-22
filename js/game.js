'use strict';
/* Logika permainan. */
const Game = (() => {
  const ENVS = {
    malam: { fog:[.05,.075,.12], sky:[.04,.06,.13], amb:[.55,.62,.85], dens:.03,  flash:1.1, city:[.05,.06,.1],  moon:[.9,.92,1] },
    kabut: { fog:[.27,.3,.27],   sky:[.3,.33,.31],  amb:[.85,.9,.85],  dens:.05,  flash:.6,  city:[.19,.21,.2], moon:[.7,.72,.66] },
    lab:   { fog:[.02,.09,.06],  sky:[.015,.07,.05],amb:[.45,.8,.6],   dens:.036, flash:1.3, city:[.02,.04,.03],moon:[.6,1,.7] },
    merah: { fog:[.17,.05,.035], sky:[.2,.045,.03], amb:[.85,.55,.5],  dens:.028, flash:.9,  city:[.07,.02,.02], moon:[1,.4,.25] },
    fajar: { fog:[.55,.36,.27],  sky:[.72,.46,.3],  amb:[1.08,.92,.8], dens:.022, flash:.35, city:[.24,.14,.14], moon:[1,.85,.55] },
  };
  const input = { mx:0, mz:0, fire:false, sprint:false, aim:false, pressed:new Set() };
  let S = null;                       // state
  const hooks = { say(){}, win(){}, lose(){} };
  const rand = a => a[Math.random()*a.length|0];
  const near = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);
  const loud = o => Math.max(0, 1 - near(o, S.p)/35);
  const gun = key => {
    const lv = Store.data.owned[key] || 1, w = WEAPONS[key];
    return { key, ...w, lv, dmg: w.dmg*(1 + .1*(lv-1)), ammo: w.mag, reserve: w.res };
  };

  function start(ep, index) {
    const p = { x:0, z:6, yaw:0, pitch:0, hp:100, lastHit:-9, guns:Store.data.load.map(gun), cur:1, flash:0, spin:0, ads:0, burst:0, sway:0, cool:0, reloading:0, nades:3, kick:0, bob:0 };
    S = { ep, index, env: ENVS[ep.env], t:0, p, zombies:[], fx:[], spits:[], nades:[], items:[], points:500, kills:0,
      progress:0, beat:0, corpses:[], beams:[], rockets:[], glows:[], box:{ state:'idle', t:0, id:'ar7' }, claimed:0, spawnT:3, growlT:2, flowT:0, radio:0, follow:true, over:false, evac:null, id:1, shake:0, hit:0,
      bots: SQUAD.map((s, i) => ({ ...s, max:s.hp, x:(i-2)*1.8, z:9, yaw:Math.PI, walk:0, cool:1, fx:0, down:false, revive:0 })) };
    const m = ep.mission;
    if (m.type === 'collect') for (const [x,z] of [[-31,-32],[33,-33],[-33,33]]) S.items.push({ type:'data', x, z });
    if (m.type === 'generator') for (const [x,z] of [[-18,0],[18,8],[6,30]]) S.items.push({ type:'gen', x, z, on:false });
    if (m.type === 'boss') S.boss = spawn('boss', { x:0, z:-19 });
  }

  function spawn(type, at) {
    const T = ZTYPES[type], p = at || World.randomSpot(S.p.x, S.p.z, 22);
    const scale = 1 + S.t/400;
    const z = { id:S.id++, type, x:p.x, z:p.z, yaw:0, walk:Math.random()*6, hp:T.hp*scale, max:T.hp*scale, cool:0, flash:0, rage:0, slow:0, burn:0, skill:3+Math.random()*3 };
    S.zombies.push(z); return z;
  }

  // jenis zombie makin beragam seiring episode & waktu
  function pickType() {
    const i = S.ep === SURVIVAL ? Math.min(4, 1 + (S.t/60|0)) : S.index;
    const pool = ['walker','walker','walker','walker','runner','crawler'];
    if (i >= 1) pool.push('runner','screamer','bomber');
    if (i >= 2) pool.push('spitter','spitter','crawler');
    let type = rand(pool);
    if (i >= 2 && Math.random() < .035 + i*.008) type = 'brute';
    return type;
  }

  function damageZombie(z, dmg, byPlayer, head) {
    if (z.hp <= 0) return;
    z.hp -= dmg; z.flash = .08;
    if (byPlayer) { S.points += 8; S.hit = .12; }
    if (z.hp > 0) return;
    S.kills++; S.points += byPlayer ? ZTYPES[z.type].pts : ZTYPES[z.type].pts*.3|0;
    burst(z.x, 1.1, z.z, [.7,.04,.03], 14);
    if (S.corpses.length > 14) S.corpses.shift();
    S.corpses.push({ type:z.type, id:z.id, x:z.x, z:z.z, yaw:z.yaw, walk:0, cool:0, flash:0, slow:0, fall:0, sink:0, age:0 });
    if (z.type === 'bomber') explode(z.x, z.z, 4, 220, 40);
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

  function hurtPlayer(d) { if (S.over) return; S.p.hp -= d; S.p.lastHit = S.t; SFX.hurt(); if (S.p.hp <= 0) { S.p.hp = 0; end(false); } }
  function hurtBot(b, d) { b.hp -= d; if (b.hp <= 0) { b.hp = 0; b.down = true; b.revive = 0; hooks.say(b.name, 'Aku tumbang! Tolong!'); } }
  function end(win) { if (S.over) return; S.over = true; (win ? hooks.win : hooks.lose)(); }

  function shoot() {
    const p = S.p, g = p.guns[p.cur];
    if (p.cool > 0 || p.reloading > 0) return;
    if (g.ammo <= 0) return reload();
    p.cool = g.rate; p.burst = (g.burst || 1) - 1; p.burstT = .07;
    fireRound();
  }
  function fireRound() {
    const p = S.p, g = p.guns[p.cur], eye = 1.65;
    if (g.ammo <= 0) { p.burst = 0; return; }
    g.ammo--; p.kick = g.boom || g.cls === 'sniper' || g.cls === 'shotgun' ? .16 : .06; p.flash = .06;
    SFX.shot(1, g.cls);
    // bantuan bidik ringan untuk layar sentuh
    if (document.body.classList.contains('touch')) {
      let best = null, bd = input.aim ? .08 : .15;
      for (const z of S.zombies) {
        const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        if (da < bd && World.visible(p, z)) { bd = da; best = z; }
      }
      if (best) { p.yaw = Math.atan2(-(best.x-p.x), -(best.z-p.z));
        p.pitch = Math.atan2((best.type === 'crawler' ? .4 : 1.3*ZTYPES[best.type].s) - eye, near(best, p)); }
    }
    const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    const muzzle = [p.x + cy*.18 - sy*.8, eye - .18, p.z - sy*.18 - cy*.8];
    for (let k = 0; k < g.pellets; k++) {
      const sp = g.spread*(input.aim ? .35 : 1);
      const yaw = p.yaw + (Math.random()-.5)*sp*2, pitch = p.pitch + (Math.random()-.5)*sp*2;
      const dx = -Math.sin(yaw)*Math.cos(pitch), dy = Math.sin(pitch), dz = -Math.cos(yaw)*Math.cos(pitch);
      if (g.boom) { S.rockets.push({ x:muzzle[0], y:muzzle[1] + .08, z:muzzle[2], vx:dx*g.speed, vy:dy*g.speed + (g.cls === 'launcher' ? 3 : 0), vz:dz*g.speed, g:g.cls === 'launcher' ? 12 : g.cls === 'crossbow' ? 3 : 0, boom:g.boom, dmg:g.dmg, t:3, cls:g.cls }); continue; }
      const wall = World.ray(p.x, eye, p.z, dx, dy, dz);
      const hits = [];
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
      const len = used.length && !g.pierce ? used[0].t : wall, end = [p.x + dx*len, eye + dy*len, p.z + dz*len];
      if (!used.length) burst(p.x+dx*(wall-.1), eye+dy*(wall-.1), p.z+dz*(wall-.1), [1,.8,.35], 3, 2);
      const special = g.r === 3 || g.pierce;
      if (special || Math.random() < .5) S.beams.push({ a:muzzle, b:end, w:special ? .05 : .016, c:g.r === 3 ? g.skin[1] : [1,.85,.45], life:special ? .09 : .045 });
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
    if (p.reloading > 0 || g.ammo >= g.mag || g.reserve <= 0) return;
    p.reloading = g.reload; SFX.reload();
  }

  // interaksi yang tersedia di dekat pemain
  function context() {
    const p = S.p;
    const down = S.bots.find(b => b.down && near(b, p) < 2.2);
    if (down) return { text:`Bangunkan ${down.name}`, run() { down.down = false; down.hp = down.max*.6; SFX.buy(); } };
    const gen = S.items.find(i => i.type === 'gen' && !i.on && near(i, p) < 3);
    if (gen) return { text:'Nyalakan generator', run() { gen.on = true; S.progress++; SFX.buy(); for (let i = 0; i < 5; i++) spawn(pickType()); } };
    if (near(World.CRATE, p) < 2.8) {
      const box = S.box;
      if (box.state === 'spin') return { text:'Gacha berputar...', run() {} };
      if (box.state === 'ready') { const w = WEAPONS[box.id]; return { text:`Ambil ${w.name} [${RARITY[w.r].name}]`, run() {
        const slot = p.guns.findIndex(g => g.key === box.id);
        const s = slot >= 0 ? slot : p.cur; p.guns[s] = gun(box.id); p.cur = s; p.reloading = 0; p.cool = .3; box.state = 'idle'; SFX.buy(); } }; }
      return { text:'Gacha Senjata — 950 poin', run() {
        if (S.points < 950) return hooks.say('Sistem', 'Poin belum cukup.');
        S.points -= 950; SFX.buy(); box.state = 'spin'; box.t = 2.6; box.next = 0; } };
    }
    if (near(World.AMMO, p) < 2.8) return { text:'Isi amunisi & granat — 500 poin', run() {
      if (S.points < 500) return hooks.say('Sistem', 'Poin belum cukup.');
      S.points -= 500; SFX.buy(); p.nades = 3; for (const g of p.guns) { g.reserve = g.res; g.ammo = g.mag; } } };
    return null;
  }

  function update(dt) {
    if (!S || S.over) return;
    S.t += dt;
    const p = S.p, m = S.ep.mission, key = k => input.pressed.has(k);

    // pemain
    let mx = input.mx, mz = input.mz; const len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
    const spd = input.sprint && mz > 0 ? 7 : 4.6, sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
    World.move(p, (mx*cy - mz*sy)*spd*dt, (-mx*sy - mz*cy)*spd*dt, .4);
    p.bob += len*spd*dt*1.6;
    p.cool -= dt; p.kick = Math.max(0, p.kick - dt*.5);
    if (p.reloading > 0 && (p.reloading -= dt) <= 0) {
      const g = p.guns[p.cur], take = Math.min(g.mag - g.ammo, g.reserve); g.ammo += take; g.reserve -= take;
    }
    if (S.t - p.lastHit > 4) p.hp = Math.min(100, p.hp + 14*dt);
    if (key('swap')) { p.cur = 1 - p.cur; p.reloading = 0; p.cool = .25; p.burst = 0; }
    p.flash -= dt; p.ads += ((input.aim && p.reloading <= 0 ? 1 : 0) - p.ads)*Math.min(1, dt*12);
    if (input.fire && p.guns[p.cur].cls === 'minigun') p.spin += dt*22;
    if (p.burst > 0 && (p.burstT -= dt) <= 0) { p.burst--; p.burstT = .07; fireRound(); }
    updateBox(dt);
    if (key('reload')) reload();
    if (key('order')) { S.follow = !S.follow; hooks.say('Kapten Arya', S.follow ? 'Regu, ikuti saya!' : 'Regu, tahan posisi!'); }
    if (key('grenade') && p.nades > 0) { p.nades--;
      S.nades.push({ x:p.x, y:1.6, z:p.z, vx:-sy*13, vy:4 + Math.sin(p.pitch)*9, vz:-cy*13, t:1.4 }); }
    const ctx = context();
    if (key('use') && ctx) ctx.run();
    if (input.fire) { shoot(); if (!p.guns[p.cur].auto) input.fire = false; }
    input.pressed.clear();

    // muncul zombie
    const late = m.type === 'survive' ? S.t/m.goal : Math.min(1, S.t/200);
    const cap = m.type === 'boss' ? 12 : Math.round(12 + S.index*2 + late*18);
    if ((S.spawnT -= dt) <= 0) { S.spawnT = Math.max(.35, 1.8 - late*1.2 - S.index*.1); if (S.zombies.length < cap) spawn(pickType()); }
    if ((S.growlT -= dt) <= 0) { S.growlT = .6 + Math.random()*1.6; if (S.zombies.length) SFX.growl(loud(rand(S.zombies))); }

    if ((S.flowT -= dt) <= 0) { S.flowT = .35; World.flow(p.x, p.z); }
    updateZombies(dt); updateBots(dt);

    // granat, asam, partikel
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
        if (hit || r.y < .1 || World.ray(r.x - r.vx*h, r.y, r.z - r.vz*h, r.vx*h, 0, r.vz*h, 1) < 1) { r.t = 0; explode(r.x, r.z, r.boom, r.dmg, near(p, r) < r.boom*.5 ? 20 : 0); }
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
      for (const tgt of [p, ...S.bots]) if (!tgt.down && a.t > 0 && a.y < 2 && near(a, tgt) < .6) {
        a.t = 0; if (tgt === p) hurtPlayer(ZTYPES.spitter.dmg); else hurtBot(tgt, ZTYPES.spitter.dmg); }
      if (a.y < 0 || World.blocked(a.x, a.z, .05)) a.t = 0;
    }
    S.spits = S.spits.filter(a => a.t > 0);
    for (const f of S.fx) { f.life -= dt; f.vy -= 9*dt; f.x += f.vx*dt; f.y = Math.max(.03, f.y + f.vy*dt); f.z += f.vz*dt; }
    S.fx = S.fx.filter(f => f.life > 0);
    S.zombies = S.zombies.filter(z => z.hp > 0);
    S.shake = Math.max(0, S.shake - dt); S.hit = Math.max(0, S.hit - dt);

    // radio cerita
    const line = S.ep.radio[S.radio];
    if (line && S.t >= line[0]) { hooks.say(line[1], line[2]); S.radio++; }
    const beat = (S.ep.beats || [])[S.beat];
    const done = m.type === 'boss' ? 1 - S.boss.hp/S.boss.max : S.progress/m.goal;
    if (beat && done >= beat[0]) { for (const [who, text] of beat[1]) hooks.say(who, text); S.beat++; }

    // misi
    if (m.type === 'kill') { S.progress = S.kills; if (S.kills >= m.goal) end(true); }
    if (m.type === 'collect') {
      for (const it of S.items) if (!it.got && near(it, p) < 1.8) { it.got = true; S.progress++; SFX.buy(); hooks.say('Dr. Laras', `Rekaman ${S.progress} dari 3 diamankan.`); }
      S.items = S.items.filter(i => !i.got); if (S.progress >= m.goal) end(true);
    }
    if (m.type === 'generator' && S.progress >= m.goal) end(true);
    if (m.type === 'boss' && S.boss.hp <= 0) end(true);
    if (m.type === 'survive') {
      S.progress = Math.min(S.t, m.goal);
      if (S.t >= m.goal - 20 && !S.evac) { S.evac = { h:30 }; hooks.say('Pilot Garuda-2', 'Saya di atas kalian! Bersihkan helipad!'); }
      if (S.evac) {
        S.evac.h = Math.max(1.6, S.evac.h - dt*1.6);
        if ((S.evac.snd = (S.evac.snd || 0) - dt) <= 0) { S.evac.snd = .11; SFX.heli(loud(World.HELI)); }
        if (S.t >= m.goal && near(p, World.HELI) < 4.5) end(true);
      }
    }
  }

  function updateBox(dt) {
    const box = S.box;
    if (box.state === 'idle') return;
    box.t -= dt;
    if (box.state === 'spin') {
      if ((box.next -= dt) <= 0) { const all = Object.keys(WEAPONS); box.id = rand(all); box.next = .07 + Math.max(0, 1 - box.t)*.18; SFX.tick(); }
      if (box.t <= 0) {
        const owned = S.p.guns.map(g => g.key);
        const list = Store.ofRarity(Store.roll('box')).filter(k => !owned.includes(k));
        box.id = list.length ? rand(list) : rand(Object.keys(WEAPONS).filter(k => !owned.includes(k)));
        box.state = 'ready'; box.t = 12; SFX.jackpot(WEAPONS[box.id].r);
        hooks.say('Gacha', `${RARITY[WEAPONS[box.id].r].name}! ${WEAPONS[box.id].name}`);
      }
    } else if (box.t <= 0) box.state = 'idle';
  }

  function updateZombies(dt) {
    const p = S.p;
    for (const z of S.zombies) {
      if (z.hp <= 0) continue;
      const T = ZTYPES[z.type];
      let tgt = p, td = near(z, p);
      for (const b of S.bots) if (!b.down) { const d = near(z, b); if (d < td*.7) { tgt = b; td = d; } }
      const reach = .7 + T.s*.5, see = World.visible(z, tgt);
      let gx = tgt.x, gz = tgt.z;
      if (!see) { const n = World.steer(z.x, z.z); if (n) [gx, gz] = n; }
      let dx = gx - z.x, dz = gz - z.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      z.yaw = Math.atan2(dx, dz); z.flash -= dt; z.cool -= dt; z.rage -= dt; z.skill -= dt;
      z.slow -= dt; z.burn -= dt;
      if (z.burn > 0) { if (Math.random() < dt*10) burst(z.x, 1.3, z.z, [1,.5,.05], 1, 1); damageZombie(z, 45*dt, true); if (z.hp <= 0) continue; }
      let speed = T.spd * (z.rage > 0 ? 1.7 : 1) * (z.slow > 0 ? .35 : 1);
      if (z.type === 'spitter' && see && td < 15 && td > 4) {
        speed = 0;
        if (z.cool <= 0) { z.cool = 2.4; const t = td/11;
          S.spits.push({ x:z.x, y:1.6, z:z.z, vx:(tgt.x-z.x)/t, vy:3*t - .4/t, vz:(tgt.z-z.z)/t, t:3 }); }
      }
      if (z.type === 'screamer' && z.skill <= 0 && td < 25) {
        z.skill = 9; SFX.scream(loud(z)); for (const o of S.zombies) if (near(o, z) < 14) o.rage = 5;
      }
      if (z.type === 'boss' && z.skill <= 0) {
        z.skill = 11; SFX.scream(1); for (let i = 0; i < 4; i++) spawn(rand(['runner','crawler','bomber']));
        z.rage = 3.5;
      }
      if (td > reach) {
        for (const o of S.zombies) if (o !== z) { const ox = z.x-o.x, oz = z.z-o.z, q = Math.hypot(ox, oz); if (q < .8 && q > .001) { dx += ox/q*.5; dz += oz/q*.5; } }
        World.move(z, dx*speed*dt, dz*speed*dt, .35);
        z.walk += speed*dt*4;
      } else if (z.type === 'bomber') { z.hp = 0; explode(z.x, z.z, 3.6, 180, T.dmg); }
      else if (z.cool <= 0) { z.cool = 1.15; if (tgt === p) hurtPlayer(T.dmg); else hurtBot(tgt, T.dmg*.6); }
    }
  }

  function updateBots(dt) {
    const p = S.p;
    S.bots.forEach((b, i) => {
      b.cool -= dt; b.fx -= dt;
      if (b.down) {   // bangun sendiri setelah lama, lebih cepat bila ada rekan di dekatnya
        const helper = S.bots.some(o => o !== b && !o.down && near(o, b) < 3);
        b.revive += dt * (helper ? 2.5 : 1);
        if (b.revive > 25) { b.down = false; b.hp = b.max*.5; hooks.say(b.name, 'Aku kembali!'); }
        return;
      }
      let foe = null, fd = b.range;
      for (const z of S.zombies) { const d = near(b, z); if (z.hp > 0 && d < fd && World.visible(b, z)) { foe = z; fd = d; } }
      if (S.follow) {
        const a = p.yaw + (i - 2)*.7, gx = p.x + Math.sin(a)*3.5, gz = p.z + Math.cos(a)*3.5;
        let goal = World.blocked(gx, gz, .4) ? p : { x:gx, z:gz };
        if (near(b, goal) > 1) {
          if (!World.visible(b, goal)) { const n = World.steer(b.x, b.z); if (n) goal = { x:n[0], z:n[1] }; }
          const d = near(b, goal) || 1, v = near(b, p) > 9 ? 7 : 4;
          World.move(b, (goal.x-b.x)/d*v*dt, (goal.z-b.z)/d*v*dt, .35); b.walk += v*dt*2.5; b.yaw = Math.atan2(goal.x-b.x, goal.z-b.z);
          if (near(b, p) > 30) { b.x = p.x; b.z = p.z; }
        }
      }
      if (foe) {
        b.yaw = Math.atan2(foe.x-b.x, foe.z-b.z);
        if (b.cool <= 0) { b.cool = b.rate*(.8 + Math.random()*.4); b.fx = .05; SFX.shot(.25*loud(b)); damageZombie(foe, b.dmg*.75, false); }
      }
      if (b.name === 'Sari') {
        for (const o of [p, ...S.bots]) if (!o.down && near(b, o) < 7) o.hp = Math.min(o === p ? 100 : o.max, o.hp + 4*dt);
      }
    });
  }

  function render(time) {
    R.begin();
    World.drawDynamic(time);
    let cam, env = ENVS[api.backdrop] || ENVS.merah;
    if (!S) {   // kamera berputar di menu
      cam = { x:Math.sin(time*.07)*11, y:3.2, z:Math.cos(time*.07)*11, yaw:time*.07, pitch:-.14, fov:1.1 };
      World.sky(cam, env);
      ['walker','runner','brute','screamer','walker','spitter'].forEach((type, i) => {
        const a = time*.07 + (i-2.5)*.27, d = 3 + (i % 3)*1.3;
        drawZombie({ type, id:i+1, x:Math.sin(a)*d, z:Math.cos(a)*d, yaw:a, walk:time*2 + i, cool:0, flash:0, slow:0 }, time);
      });
      R.draw(cam, env, World.nearLights(cam, time, 8)); return;
    }
    const p = S.p, sh = S.shake, g = p.guns[p.cur];
    env = S.env;
    const tall = R.canvas.clientWidth < R.canvas.clientHeight, base = tall ? 1.35 : 1.1;
    cam = { x:p.x, y:1.65 + Math.sin(p.bob)*.045 + (Math.random()-.5)*sh*.3, z:p.z, yaw:p.yaw + (Math.random()-.5)*sh*.08, pitch:p.pitch + p.kick*.25,
      fov: base - p.ads*(g.scope ? base - .34 : .32) };
    World.sky(cam, env);
    for (const z of S.zombies) if (near(z, p) < 48) drawZombie(z, S.t);
    for (const c of S.corpses) drawZombie(c, c.id);
    for (const b of S.bots) drawSoldier(b, S.t);
    drawStations();
    for (const it of S.items) {
      R.push(); R.translate(it.x, 0, it.z);
      if (it.type === 'data') { R.box(0, .4, 0, .9, .8, .6, [.5,.52,.56], TX.metal); R.box(0, 8, 0, .1, 13, .1, [.25,.55,1], 0, 1);
        R.translate(0, 1.2 + Math.sin(S.t*3)*.12, 0); R.rotY(S.t*2); R.box(0, 0, 0, .46, .32, .1, [.35,.75,1], TX.energy, 1); }
      else { R.box(0, .65, 0, 1.6, 1.2, 1, [.75,.6,.2], TX.paint, 0); R.box(0, .08, 0, 1.8, .16, 1.2, [.5,.5,.5], TX.metal); R.panel(0, .65, .51, 1.4, .5, [1,1,1], TX.hazard);
        R.cyl(-.5, 1.45, 0, .1, .1, .5, 7, 1, [.4,.4,.4], TX.rust); R.box(.35, 1.35, 0, .22, .22, .22, it.on ? [.2,1,.3] : [1,.15,.1], 0, 1);
        if (!it.on) R.box(0, 8, 0, .1, 12, .1, [1,.35,.1], 0, 1); }
      R.pop();
    }
    for (const n of S.nades) { R.push(); R.translate(n.x, n.y, n.z); R.rotX(n.t*9); R.cyl(0, 0, 0, .1, .08, .22, 7, 1, [.45,.6,.3], TX.metal); R.box(0, .14, 0, .05, .08, .05, [1,.3,.1], 0, 1); R.pop(); }
    for (const r of S.rockets) { R.push(); R.translate(r.x, r.y, r.z); R.rotY(Math.atan2(r.vx, r.vz)); R.cyl(0, 0, 0, .09, .09, .42, 7, 2, [.5,.55,.35], TX.paint); R.box(0, 0, -.28, .1, .1, .1, [1,.6,.15], TX.fire, 1); R.pop(); }
    for (const a of S.spits) { R.push(); R.translate(a.x, a.y, a.z); R.rotY(S.t*8); R.rotX(S.t*6); R.box(0, 0, 0, .24, .24, .24, [.55,1,.15], TX.energy, 1); R.pop(); }
    for (const f of S.fx) R.box(f.x, f.y, f.z, f.s, f.s, f.s, f.c, 0, .8);
    for (const b of S.beams) R.beam(b.a, b.b, b.w, b.c);
    if (S.evac) drawHeli(S.evac.h, S.t);
    if (!(g.scope && p.ads > .8)) drawView(cam, g);
    const lights = [...S.glows, ...World.nearLights(cam, time, 6)];
    if (p.flash > 0) lights.unshift({ x:p.x - Math.sin(p.yaw)*1.4, y:1.6, z:p.z - Math.cos(p.yaw)*1.4, r:9, c: g.r === 3 ? g.skin[1].map(v => v*1.6) : [1.7,1.25,.6] });
    R.draw(cam, env, lights);
  }

  // senjata dan tangan di depan kamera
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
        R.rotY(ay); R.rotX(ax); R.box(0, 0, .15, .075, .075, .24, [.46,.6,.34], TX.camo, 0); R.box(0, 0, .045, .068, .068, .04, [.2,.2,.2], TX.cloth); R.pop();
      };
      hand(0, -.075, .035, .45, .25*mirror);
      if (!g.dual && g.cls !== 'pistol' && g.cls !== 'revolver') hand(-.035, -.07 - low*.1, Math.max(-.3, m.muzzle*.5) + low*.2, .65, -.55);
      if (p.flash > 0) {
        const s = g.cls === 'shotgun' || g.boom ? .34 : .2, col = g.r === 3 ? g.skin[1] : [1,1,1];
        R.translate(0, .015, m.muzzle - .06); R.rotZ(Math.random()*3); R.panel(0, 0, 0, s, s, col, TX.fire, 1); R.rotZ(1.57); R.panel(0, 0, -.02, s, s*.7, col, TX.fire, 1);
      }
      R.pop();
    };
    if (g.dual) { gunAt(.2*(1-a*.5), 1); gunAt(-.2*(1-a*.5), -1); }
    else gunAt(.19*(1-a), 1);
    R.pop();
  }

  function drawStations() {
    const t = S.t, box = S.box, C = World.CRATE, A = World.AMMO;
    R.push(); R.translate(C.x, 0, C.z);
    R.box(0, .36, 0, 1.7, .66, .9, [.9,.75,.5], TX.crate);
    R.push(); R.translate(0, .7, -.45); R.rotX(box.state === 'idle' ? 0 : -1.7); R.box(0, .06, .45, 1.74, .14, .94, [.8,.66,.42], TX.planks); R.pop();
    for (const x of [-.86,.86]) R.box(x, .36, 0, .08, .7, .94, [1,.78,.3], TX.metal);
    const col = box.state === 'idle' ? [1,.8,.25] : hex(RARITY[WEAPONS[box.id].r].col);
    R.box(0, box.state === 'idle' ? 8 : 6.5, 0, .09, 12, .09, col, 0, 1);
    R.push(); R.translate(0, box.state === 'idle' ? 1.45 + Math.sin(t*2)*.1 : 1.35 + Math.sin(t*4)*.05, 0);
    if (box.state === 'idle') { R.rotY(t*1.6); R.box(0, 0, 0, .12, .34, .12, col, 0, 1); R.box(0, -.28, 0, .12, .1, .12, col, 0, 1); }
    else { R.rotY(Math.PI/2); R.scale(1.7); drawWeapon(box.id); }
    R.pop(); R.pop();
    R.push(); R.translate(A.x, 0, A.z);
    R.box(0, .35, 0, 1.4, .7, .9, [.45,.62,.32], TX.paint); R.box(0, .74, 0, 1.46, .1, .96, [.4,.52,.28], TX.metal);
    for (let i = 0; i < 4; i++) R.cyl(-.45 + i*.3, .92, 0, .06, .02, .26, 6, 1, [1,.78,.3], TX.metal);
    R.translate(0, 1.5 + Math.sin(t*2.4)*.08, 0); R.rotY(t); R.box(0, 0, 0, .14, .4, .14, [.3,1,.4], 0, 1); R.box(0, 0, 0, .4, .14, .14, [.3,1,.4], 0, 1);
    R.pop();
  }
  const hex = c => [1,3,5].map(i => parseInt(c.slice(i, i+2), 16)/255);

  function drawHeli(h, t) {
    const c = [.5,.62,.4];
    R.push(); R.translate(World.HELI.x, h, World.HELI.z);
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

  const api = { backdrop:'merah', start, update, render, input, hooks, context, spawn, stop(){ S = null; }, get state(){ return S; } };
  return api;
})();
