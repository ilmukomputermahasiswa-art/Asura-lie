'use strict';
/* Logika permainan. */
const Game = (() => {
  const ENVS = {
    malam: { fog:[.03,.045,.075], dens:.038, flash:1.3 },
    kabut: { fog:[.17,.19,.18],   dens:.06,  flash:.9 },
    lab:   { fog:[.015,.05,.035], dens:.045, flash:1.4 },
    merah: { fog:[.11,.025,.02],  dens:.035, flash:1.1 },
    fajar: { fog:[.33,.2,.15],    dens:.028, flash:.8 },
  };
  const input = { mx:0, mz:0, fire:false, sprint:false, pressed:new Set() };
  let S = null;                       // state
  const hooks = { say(){}, win(){}, lose(){} };
  const rand = a => a[Math.random()*a.length|0];
  const near = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);
  const loud = o => Math.max(0, 1 - near(o, S.p)/35);
  const gun = key => ({ key, ...WEAPONS[key], ammo: WEAPONS[key].mag, reserve: WEAPONS[key].res });

  function start(ep, index) {
    const p = { x:0, z:6, yaw:0, pitch:0, hp:100, lastHit:-9, guns:[gun('pistol'), gun('rifle')], cur:1, cool:0, reloading:0, nades:3, kick:0, bob:0 };
    S = { ep, index, env: ENVS[ep.env], t:0, p, zombies:[], fx:[], spits:[], nades:[], items:[], points:500, kills:0,
      progress:0, spawnT:3, growlT:2, flowT:0, radio:0, follow:true, over:false, evac:null, id:1, shake:0, hit:0,
      bots: SQUAD.map((s, i) => ({ ...s, max:s.hp, x:(i-2)*1.8, z:9, yaw:Math.PI, walk:0, cool:1, fx:0, down:false, revive:0 })) };
    const m = ep.mission;
    if (m.type === 'collect') for (const [x,z] of [[-31,-32],[33,-33],[-33,33]]) S.items.push({ type:'data', x, z });
    if (m.type === 'generator') for (const [x,z] of [[-18,0],[18,8],[6,30]]) S.items.push({ type:'gen', x, z, on:false });
    if (m.type === 'boss') S.boss = spawn('boss', { x:0, z:-19 });
  }

  function spawn(type, at) {
    const T = ZTYPES[type], p = at || World.randomSpot(S.p.x, S.p.z, 22);
    const scale = 1 + S.t/400;
    const z = { id:S.id++, type, x:p.x, z:p.z, yaw:0, walk:Math.random()*6, hp:T.hp*scale, max:T.hp*scale, cool:1, flash:0, rage:0, skill:3+Math.random()*3 };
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

  function damageZombie(z, dmg, byPlayer) {
    if (z.hp <= 0) return;
    z.hp -= dmg; z.flash = .08;
    if (byPlayer) { S.points += 8; S.hit = .12; }
    if (z.hp > 0) return;
    S.kills++; S.points += byPlayer ? ZTYPES[z.type].pts : ZTYPES[z.type].pts*.3|0;
    burst(z.x, 1.1, z.z, [.5,.02,.02], 12);
    if (z.type === 'bomber') explode(z.x, z.z, 4, 220, 40);
  }

  function burst(x, y, z, c, n, speed = 3) {
    for (let i = 0; i < n && S.fx.length < 300; i++)
      S.fx.push({ x, y, z, vx:(Math.random()-.5)*speed, vy:Math.random()*speed, vz:(Math.random()-.5)*speed, c, life:.5+Math.random()*.4, s:.07+Math.random()*.08 });
  }

  function explode(x, z, radius, zdmg, pdmg) {
    const o = { x, z };
    SFX.boom(loud(o)); S.shake = .35*loud(o); burst(x, 1, z, [1,.55,.1], 40, 9);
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
    g.ammo--; p.cool = g.rate; p.kick = .06; SFX.shot();
    const eye = 1.65;
    // bantuan bidik ringan untuk layar sentuh
    if (document.body.classList.contains('touch')) {
      let best = null, bd = .14;
      for (const z of S.zombies) {
        const a = Math.atan2(-(z.x-p.x), -(z.z-p.z)) - p.yaw, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        if (da < bd && World.visible(p, z)) { bd = da; best = z; }
      }
      if (best) { p.yaw = Math.atan2(-(best.x-p.x), -(best.z-p.z));
        p.pitch = Math.atan2((best.type === 'crawler' ? .4 : 1.3*ZTYPES[best.type].s) - eye, near(best, p)); }
    }
    for (let k = 0; k < g.pellets; k++) {
      const yaw = p.yaw + (Math.random()-.5)*g.spread*2, pitch = p.pitch + (Math.random()-.5)*g.spread*2;
      const dx = -Math.sin(yaw)*Math.cos(pitch), dy = Math.sin(pitch), dz = -Math.cos(yaw)*Math.cos(pitch);
      const wall = World.ray(p.x, eye, p.z, dx, dy, dz);
      const hits = [];
      for (const z of S.zombies) {
        const s = ZTYPES[z.type].s, low = z.type === 'crawler';
        const h2 = dx*dx + dz*dz || 1e-9, t = ((z.x-p.x)*dx + (z.z-p.z)*dz) / h2;
        if (t < 0 || t > wall) continue;
        const off = Math.hypot(p.x + dx*t - z.x, p.z + dz*t - z.z), y = eye + dy*t, top = low ? .75 : 1.95*s;
        if (off < .45*s + (low ? .2 : 0) && y > 0 && y < top) hits.push({ z, t, head: !low && y > 1.45*s, y });
      }
      hits.sort((a,b) => a.t - b.t);
      for (const h of g.pierce ? hits.slice(0,4) : hits.slice(0,1)) {
        burst(h.z.x, h.y, h.z.z, [.55,.03,.02], 3);
        damageZombie(h.z, g.dmg*(h.head ? 2.2 : 1), true);
      }
      if (!hits.length) burst(p.x+dx*(wall-.1), eye+dy*(wall-.1), p.z+dz*(wall-.1), [.9,.7,.3], 2, 2);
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
    if (near(World.CRATE, p) < 2.8) return { text:'Kotak Misteri — 950 poin', run() {
      if (S.points < 950) return hooks.say('Sistem', 'Poin belum cukup.');
      S.points -= 950; SFX.buy();
      const key = rand(['smg','rifle','shotgun','shotgun','lmg','lmg','sniper','sniper','asura'].filter(k => !p.guns.some(g => g.key === k)));
      const slot = p.cur === 0 ? 1 : p.cur; p.guns[slot] = gun(key); p.cur = slot; p.reloading = 0;
      hooks.say('Kotak Misteri', `Kamu mendapat ${WEAPONS[key].name}!`); } };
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
    if (key('swap')) { p.cur = 1 - p.cur; p.reloading = 0; p.cool = .25; }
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
      let speed = T.spd * (z.rage > 0 ? 1.7 : 1);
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
    World.draw(time);
    let cam, env;
    if (!S) {   // kamera berputar di menu
      cam = { x:Math.sin(time*.07)*17, y:7, z:Math.cos(time*.07)*17, yaw:time*.07, pitch:-.32, fov:1.15 };
      R.draw(cam, ENVS.merah); return;
    }
    const p = S.p, sh = S.shake;
    env = S.env;
    cam = { x:p.x, y:1.65 + Math.sin(p.bob)*.045 + (Math.random()-.5)*sh*.3, z:p.z, yaw:p.yaw + (Math.random()-.5)*sh*.08, pitch:p.pitch + p.kick*.3,
      fov: R.canvas.clientWidth < R.canvas.clientHeight ? 1.35 : 1.15 };
    for (const z of S.zombies) drawZombie(z, S.t);
    for (const b of S.bots) drawSoldier(b);
    R.box(World.CRATE.x, .5, World.CRATE.z, 1.6, 1, 1, [.35,.22,.08]);
    R.box(World.CRATE.x, 1.6 + Math.sin(S.t*2)*.12, World.CRATE.z, .35, .35, .35, [1,.8,.2], S.t, 1);
    R.box(World.AMMO.x, .4, World.AMMO.z, 1.4, .8, .9, [.2,.32,.16]);
    R.box(World.AMMO.x, 1.4, World.AMMO.z, .2, .45, .2, [.3,1,.4], S.t, 1);
    for (const it of S.items) {
      if (it.type === 'data') { R.box(it.x, 1 + Math.sin(S.t*3)*.15, it.z, .5, .35, .15, [.3,.7,1], S.t*2, 1); R.box(it.x, 8, it.z, .12, 12, .12, [.2,.5,1], 0, 1); }
      else { R.box(it.x, .7, it.z, 1.6, 1.4, 1, [.3,.3,.32]); R.box(it.x, 1.55, it.z, .3, .3, .3, it.on ? [.2,1,.3] : [1,.15,.1], 0, 1);
        if (!it.on) R.box(it.x, 8, it.z, .12, 12, .12, [1,.3,.1], 0, 1); }
    }
    for (const g of S.nades) R.box(g.x, g.y, g.z, .22, .22, .22, [.25,.4,.15], g.t*9, .5);
    for (const a of S.spits) R.box(a.x, a.y, a.z, .25, .25, .25, [.5,1,.1], S.t*8, 1);
    for (const f of S.fx) R.box(f.x, f.y, f.z, f.s, f.s, f.s, f.c, 0, .8);
    if (S.evac) drawHeli(S.evac.h, S.t);
    // senjata di tangan
    const g = p.guns[p.cur], cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch);
    const hand = (r, u, f, w, h, d, c, glow = 0) => R.box(cam.x + cy*r + sy*sp*u - sy*cp*f, cam.y + cp*u + sp*f, cam.z - sy*r + cy*sp*u - cy*cp*f, w, h, d, c, cam.yaw, glow, cam.pitch);
    const long = g.key === 'pistol' ? .18 : g.key === 'sniper' ? .6 : .4;
    const back = .5 - p.kick, low = p.reloading > 0 ? .12 : 0;
    hand(.2, -.2-low, back, .07, .1, long, g.key === 'asura' ? [.45,.1,.6] : [.13,.13,.14]);
    hand(.2, -.28-low, back-.08, .05, .1, .07, [.08,.08,.08]);
    hand(.21, -.27-low, back-long/2, .09, .09, .2, [.2,.28,.18]);
    if (p.kick > .035) hand(.2, -.19, back + long/2 + .06, .07, .07, .07, [1,.85,.3], 1);
    R.draw(cam, env);
  }

  function drawHeli(h, t) {
    const x = World.HELI.x, z = World.HELI.z, c = [.22,.28,.2];
    R.box(x, h+1, z, 2.2, 1.5, 4, c); R.box(x, h+1.2, z+2.2, 1.7, .9, .8, [.3,.5,.6]);
    R.box(x, h+1.3, z-3.6, .5, .5, 3.4, c); R.box(x, h+1.9, z-5.2, .1, 1.3, .5, c);
    R.box(x, h+2, z, 9, .06, .35, [.05,.05,.05], t*22); R.box(x, h+2.02, z, 9, .06, .35, [.05,.05,.05], t*22 + 1.57);
    for (const s of [-1,1]) R.box(x+s*1.1, h+.05, z, .12, .12, 3.4, [.1,.1,.1]);
    R.box(x, h+.35, z+2.05, .25, .25, .1, [1,.1,.1], 0, 1);
  }

  return { start, update, render, input, hooks, context, spawn, stop(){ S = null; }, get state(){ return S; } };
})();
