'use strict';
/* Cutscene: aktor 3D beranimasi + kamera sinematik + kotak dialog berpotret. */
const Dialog = (() => {
  // warna nama, kulit, rambut, penutup kepala, baju, ciri
  const CAST = {
    'Captain Cole':    ['#ffd76a','#c98e66','#1c130e','#49552f','#3f4a2c','beard'],
    'Ryan':           ['#8fd6a0','#d29a72','#241a12','#5b7040','#4a5c34',''],
    'Diana':           ['#8fc4ff','#d9a47e','#3b1d10','#43546a','#384658','long'],
    'Ben':           ['#e0b36a','#a8704c','#0f0c0a',null,'#6a5a34','big'],
    'Dr. Laura':      ['#9ff0e0','#e0b292','#4a3426',null,'#e8eef0','long glasses'],
    'General Stone': ['#ff5a4a','#b9876c','#b8b8b0','#26331f','#2c3a22','old general'],
    'Eagle-2 Pilot': ['#7fd8ff','#c99a74','#222','#2d6f8a','#2b4a56','pilot'],
    'Command':        ['#ff7b6b','#222','#111','#181818','#141414','shadow'],
    'Nina':           ['#ffb6d9','#e6b08c','#2a1a10',null,'#d9567f','long young'],
    'Lily':        ['#c8b6ff','#d9a47e','#3b1d10',null,'#8fb8b0','long'],
    'Tom':      ['#e8c48a','#a87650','#c8c8c0',null,'#6a5a3a','old beard'],
    'Nurse Wendy':   ['#ffc7c7','#e0b292','#15100c','#eeeee8','#e4ecec','long cross'],
    'Corporal Jay':    ['#a9d27a','#c98e66','#17110c','#2c3a22','#3a4a30','young'],
    'Danny':          ['#b7d8ff','#d6b09a','#1a130d',null,'#9fb4c8','young'],
    'Survivor':          ['#d8cfae','#c08a62','#20160f',null,'#6a5a50',''],
  };
  const LOOK = {
    'Captain Cole':{ col:[.5,.56,.34], face:'face1', gun:'ar7' }, 'Dr. Laura':{ col:[.94,.96,1], face:'face3', npc:'coat' },
    'General Stone':{ col:[.3,.44,.24], face:'face2', npc:'general', scale:1.06 },
  };
  LOOK.Nina = { col:[1,.5,.68], face:'face3', npc:'coat', scale:.62 };
  LOOK.Lily = { col:[.66,.9,.84], face:'face3', npc:'coat', scale:.96 };
  LOOK['Tom'] = { col:[.5,.42,.28], face:'face2', npc:'coat' };
  LOOK['Nurse Wendy'] = { col:[.95,.98,.98], face:'face3', npc:'coat' };
  LOOK['Corporal Jay'] = { col:[.36,.46,.3], face:'face1' };
  LOOK.Danny = { col:[.62,.72,.86], face:'face1', npc:'coat' };
  LOOK.Warga = { col:[.55,.45,.38], face:'face2', npc:'coat' };
  for (const m of SQUAD) LOOK[m.name] = { col:m.col, face:m.face, gun:m.gun };
  const faces = {};
  function portrait(who) {
    if (faces[who]) return faces[who];
    const cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const g = cv.getContext('2d'), r = (x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h); };
    const c = CAST[who];
    r(0,0,32,32,'#15161b');
    if (!c) {
      if (who === 'Narrator') { r(7,7,18,18,'#5a1612'); r(10,10,12,9,'#d8cfae'); r(12,19,8,4,'#d8cfae'); r(12,13,3,3,'#e02010'); r(17,13,3,3,'#e02010'); }
      else { r(8,5,16,22,'#d8cfae'); for (let y = 9; y < 24; y += 3) r(10,y,12,1,'#4a443c'); r(10,6,8,2,'#8e1a12'); }
      return faces[who] = cv.toDataURL();
    }
    const [, skin, hair, cap, cloth, tags = ''] = c, has = t => tags.includes(t);
    for (let y = 0; y < 32; y += 2) r(0,y,32,1,'#1c1e25');
    if (has('long')) r(7,9,18,19,hair);
    r(has('big') ? 1 : 4,25,has('big') ? 30 : 24,7,cloth); r(13,22,6,5,skin); r(14,26,4,3,'#0005');
    r(9,8,14,16,skin); r(10,24,12,1,skin); r(8,14,1,4,skin); r(23,14,1,4,skin);
    r(9,8,14,3,hair); r(9,11,2,4,hair); r(21,11,2,4,hair);
    const eye = has('shadow') ? '#f33' : '#1a1410';
    if (!has('shadow')) { r(11,13,4,1,hair); r(17,13,4,1,hair); r(11,15,4,2,'#eee'); r(17,15,4,2,'#eee'); }
    r(13,15,2,2,eye); r(18,15,2,2,eye); r(15,16,2,4,'#0002'); r(13,21,6,1,'#6a2c24');
    if (has('beard')) { r(10,20,12,4,'#0004'); r(13,21,6,1,'#5a241c'); r(20,9,1,7,'#a44a3a'); }
    if (has('glasses')) { g.strokeStyle = '#222'; g.strokeRect(10.5,14.5,5,4); g.strokeRect(16.5,14.5,5,4); r(16,15,1,1,'#222'); }
    if (has('old')) { r(11,20,10,2,'#c8c8c0'); r(11,18,1,3,'#0003'); r(20,18,1,3,'#0003'); }
    if (cap) { r(8,4,16,6,cap); r(10,2,12,2,cap); r(7,9,18,2,cap); r(7,10,18,1,'#0006'); }
    if (has('general')) { r(8,9,16,2,'#111'); r(14,4,4,3,'#ffcc40'); r(4,26,6,2,'#ffcc40'); r(22,26,6,2,'#ffcc40'); r(13,15,2,2,'#ff3a20'); }
    if (has('pilot')) { r(8,10,16,3,'#111a'); r(6,13,3,7,'#111'); r(23,13,3,7,'#111'); r(9,20,5,1,'#111'); }
    if (has('cross')) { r(15,3,2,6,'#c21'); r(13,5,6,2,'#c21'); }
    if (has('young')) { r(10,9,12,3,hair); r(12,19,1,1,'#a55'); r(20,19,1,1,'#a55'); }
    return faces[who] = cv.toDataURL();
  }
  const color = who => CAST[who] ? CAST[who][0] : '#c9c2b2';

  const root = document.getElementById('dialog'), $ = s => root.querySelector(s);
  let lines = [], at = 0, shown = 0, timer = null, done = null, full = '';
  let actors = [], horde = [], center = { x:0, z:0 }, fwd = 0, shot = null, boom = 0, speaker = null, saved = null, cabin = false, phone = false;
  const REMOTE = ['Dr. Laura','General Stone','Eagle-2 Pilot','Nina','Command','Lily'];

  // ---------- panggung ----------
  // pose = adegan dengan posisi tetap (mis. sesudah helikopter jatuh)
  function setStage(cast, pose) {
    const info = World.info, p = pose ? pose.center : World.free(info.start[0], info.start[1] - 3);
    cabin = World.key === 'kabin'; center = cabin ? { x:0, z:0 } : p; fwd = info.start[2]; reset();
    ['Ryan', ...cast.filter(n => n !== 'Ryan')].forEach((name, i) => addActor(name, i));
    if (!pose) return;
    for (const a of actors) {
      const f = FALLEN.find(f => f[0] === a.name), q = a.name === 'Ryan' ? pose.ryan : f && [f[1], f[2], f[3]];
      if (q) { [a.x, a.z, a.yaw] = q; a.home = a.yaw; a.tz = undefined; a.gun = null; }
      if (pose.down?.includes(a.name)) a.fall = 1;
      if (pose.kneel?.includes(a.name)) a.kneel = true;
    }
  }
  // percakapan di tengah permainan: semua tetap di tempatnya, saling berhadapan
  function setTalk(player, other) {
    cabin = false; fwd = player.yaw; reset();
    const me = addActor('Ryan'), them = addActor(other.name);
    Object.assign(me, { x:player.x, z:player.z, tz:undefined, gun:null });
    Object.assign(them, { x:other.x, z:other.z, tz:undefined, gun:null });
    if (Math.hypot(me.x - them.x, me.z - them.z) < 1.5) { const a = Math.atan2(me.x - them.x, me.z - them.z), x = them.x + Math.sin(a)*1.6, z = them.z + Math.cos(a)*1.6; if (!World.blocked(x, z, .3)) { me.x = x; me.z = z; } }
    me.yaw = me.home = Math.atan2(them.x - me.x, them.z - me.z); them.yaw = them.home = Math.atan2(me.x - them.x, me.z - them.z);
    center = { x:(me.x + them.x)/2, z:(me.z + them.z)/2 };
  }
  function reset() { actors = []; horde = []; boom = 0; shot = null; saved = null; phone = false; memory(false); }
  function addActor(name, i = actors.length) {
    if (!LOOK[name] || actors.some(a => a.name === name)) return actors.find(a => a.name === name);
    let a;
    if (cabin) { const s = i % 2 ? 1 : -1; a = { x:s*1.55, z:-3 + (i >> 1)*1.9, yaw:-s*1.5708, sit:1 }; }
    else {
      const side = i ? (i % 2 ? 1 : -1)*Math.ceil(i/2)*1.15 : 0, back = i ? (Math.ceil(i/2))*.4 : 0;
      let x = center.x + side, z = center.z + back;
      if (World.blocked(x, z, .35)) { const q = World.free(x, z); x = q.x; z = q.z; }
      // masuk berjalan ke posisinya
      a = { x, z:z + 1.4, tz:z, yaw:Math.PI + side*-.12 };
      if (World.blocked(x, a.z, .35)) a.z = z;
    }
    Object.assign(a, { name, ...LOOK[name], walk:0, cine:1, home:a.yaw, head:0, scale:LOOK[name].scale }); if (cabin) a.gun = null;
    actors.push(a); return a;
  }
  const memory = on => R.tint = on ? 2 : 0;
  function act(o) {
    if (!o) return;
    if (o.memory) { if (!saved) saved = { actors, horde }; actors = []; horde = []; o.memory.forEach((n, i) => addActor(n, i)); memory(true); speaker = actors.find(a => a.name === lines[at][0]) || null; }
    if (o.now && saved) { ({ actors, horde } = saved); saved = null; memory(false); speaker = actors.find(a => a.name === lines[at][0]) || actors[0]; }
    if (o.music) SFX.music(o.music);
    if (o.enter) { const a = addActor(o.enter); if (a) { a.x = center.x + .6; a.z = center.z - 3.4; a.tz = center.z - 1.6; if (World.blocked(a.x, a.z, .35)) a.z = a.tz; a.yaw = a.home = 0; speaker = a; } }
    for (const key of ['die','kneel']) if (o[key]) { const a = addActor(o[key]); if (a) { if (key === 'die') { a.dying = a.fall || 0; SFX.music('farewell'); } else a.kneel = true; speaker = a; } }
    if (o.horde) for (let i = 0; i < o.horde; i++) {
      const q = World.free(center.x + (Math.random()-.5)*12, center.z - 7 - Math.random()*7);
      horde.push({ type:['walker','walker','runner','screamer','bomber','crawler'][i % 6], id:i+1, x:q.x, z:q.z, yaw:0, walk:i, cool:0, flash:0, slow:0 });
    }
    if (o.boom) { boom = 1; SFX.boom(.8); }
    if (o.stinger) SFX.stinger();
  }

  function line() {
    const l = lines[at], who = l[0];
    speaker = actors.find(a => a.name === who) || null;
    shot = { t:0, side: at % 2 ? 1 : -1, type: at % 4 };
    act(l[3]);
    // bicara jarak jauh: Ryan mengangkat telepon satelit
    const far = !saved && !speaker && REMOTE.includes(who);
    phone = !saved && (far || (who === 'Ryan' && phone));
    if (far || (who === 'Ryan' && phone)) speaker = actors.find(a => a.name === 'Ryan') || null;
    if (phone && far) SFX.tick();
    for (const a of actors) a.phone = phone && a.name === 'Ryan';
    if (speaker) speaker.gesture = at % 4;
    full = T(l[1], l[2]);
    $('.box>img').src = portrait(who); const name = $('b'); name.textContent = nameOf(who); if (phone && who !== 'Ryan') name.insertAdjacentHTML('afterbegin', Icons.html('signal') + ' '); name.style.color = color(who);
    $('small').textContent = `${at+1}/${lines.length} · ${T('ketuk untuk lanjut','tap to continue')}`;
    const out = $('p'), voice = 300 + [...who].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 500;
    shown = 0; out.textContent = ''; clearInterval(timer);
    timer = setInterval(() => {
      out.textContent = full.slice(0, ++shown);
      if (shown % 3 === 0 && who !== 'Narrator') SFX.blip(voice);
      if (shown >= full.length) { clearInterval(timer); timer = null; }
    }, 24);
  }
  function next() {
    if (!done) return;
    if (timer) { clearInterval(timer); timer = null; $('p').textContent = full; return; }
    if (++at < lines.length) line(); else finish();
  }
  function finish() {
    if (!done) return;
    clearInterval(timer); timer = null; root.classList.add('hidden'); memory(false);
    const fn = done; done = null; fn();
  }
  // skip = lewati semua baris, tetap jalankan aksinya
  function play(title, script, onDone, mus = 'sad') {
    if (!script.length) return onDone();
    lines = script; at = 0; done = onDone; root.classList.remove('hidden'); $('h3').textContent = title;
    $('button').innerHTML = T('LEWATI','SKIP') + ' ' + Icons.html('skip'); SFX.music(mus); line();
  }

  // ---------- render adegan ----------
  let last = 0;
  const turn = (a, to, k) => { let d = to - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return d*k; };
  function render(time, env) {
    const dt = Math.min(.05, Math.max(0, time - last)); last = time;
    if (shot) shot.t += dt;
    R.begin(); World.drawDynamic(time);
    for (const a of actors) {
      if (a.dying !== undefined) { a.dying = Math.min(1, a.dying + dt*.55); a.fall = a.dying; }
      const moving = a.tz !== undefined && Math.abs(a.z - a.tz) > .05 && a.fall === undefined;
      if (moving) { a.z += Math.sign(a.tz - a.z)*Math.min(Math.abs(a.tz - a.z), dt*.9); a.walk += dt*6; } else a.walk = 0;
      // semua menoleh ke pembicara
      let head = 0;
      if (speaker && speaker !== a && a.fall === undefined) { let d = Math.atan2(speaker.x - a.x, speaker.z - a.z) - a.yaw; head = Math.max(-.9, Math.min(.9, Math.atan2(Math.sin(d), Math.cos(d)))); if (!a.sit) a.yaw += turn(a.yaw, Math.atan2(speaker.x - a.x, speaker.z - a.z), dt*.7); }
      else if (!a.sit) a.yaw += turn(a.yaw, a.home, dt*1.5);
      a.head += (head - a.head)*Math.min(1, dt*5);
      a.talk = a === speaker && !!timer && a.fall === undefined && !a.phone;
      drawSoldier(a, time);
      if (a.name === 'Ryan' && a.phone && speaker === a) R.box(a.x, 2.35 + Math.sin(time*4)*.05, a.z, .12, .12, .12, [.3,1,.5], 0, 1);
    }
    for (const z of horde) {
      if (Math.hypot(z.x - center.x, z.z - center.z) > 3.5) { const d = Math.hypot(center.x - z.x, center.z - z.z); World.move(z, (center.x - z.x)/d*dt*1.3, (center.z - z.z)/d*dt*1.3, .35); z.walk += dt*5; }
      z.yaw = Math.atan2(center.x - z.x, center.z - z.z); drawZombie(z, time);
    }

    // kamera: dekat pada pembicara, lebar untuk narator
    let pos, look;
    const k = shot ? shot.t : 0, f = speaker;
    if (f) {
      const dying = f.dying !== undefined, ty = dying ? 0 : shot.type, s = f.scale || 1;
      const d = dying ? 2.6 - Math.min(.8, k*.14) : [2.2, 1.35, 2.4, 2.8][ty] - Math.min(.45, k*.07);
      let yaw = f.yaw + shot.side*([.42, .25, .6, 1.0 - Math.min(.7, k*.1)][ty] + k*.02);
      const free = World.ray(f.x, 1.6, f.z, Math.sin(yaw), 0, Math.cos(yaw), d);
      const h = (dying ? 1.1 + Math.min(.9, k*.12) : f.kneel || f.sit ? 1.3 : [1.7, 1.62, .9, 1.85][ty]);
      pos = [f.x + Math.sin(yaw)*Math.max(.7, free - .2), h*s, f.z + Math.cos(yaw)*Math.max(.7, free - .2)];
      look = [f.x, (dying ? .5 : f.kneel || f.sit ? 1.08 : ty === 1 ? 1.62 : 1.45)*s, f.z];
    } else {
      const yaw = cabin ? Math.sin(time*.2)*.15 : fwd + (shot?.side || 1)*.7 + Math.sin(time*.13)*.5, r = cabin ? 5 - Math.min(1.5, k*.25) : 7.5 - Math.min(1.5, k*.25);
      const free = World.ray(center.x, 2.4, center.z, Math.sin(yaw), 0, Math.cos(yaw), r);
      pos = [center.x + Math.sin(yaw)*Math.max(1.5, free - .3), cabin ? 2.2 : World.info.indoor ? 3 : 3.6 - Math.min(1, k*.15), center.z + Math.cos(yaw)*Math.max(1.5, free - .3)];
      look = [center.x, 1.1, center.z - 1.5];
    }
    if (cabin) pos[0] = Math.max(-1.9, Math.min(1.9, pos[0]));
    const dx = look[0]-pos[0], dy = look[1]-pos[1], dz = look[2]-pos[2];
    boom = Math.max(0, boom - dt);
    const sh = boom*.3 + (cabin ? .03 : 0);
    const cam = { x:pos[0] + (Math.random()-.5)*sh, y:pos[1] + (Math.random()-.5)*sh*.7, z:pos[2], yaw:Math.atan2(-dx, -dz), pitch:Math.atan2(dy, Math.hypot(dx, dz)) - .1, fov:1 };
    World.sky(cam, env);
    const lights = World.nearLights(cam, time, 6);
    lights.unshift({ x:center.x, y:cabin ? 2.4 : 3.2, z:center.z - (cabin ? 0 : 2), r:9, c:[.55,.5,.45] }, { x:center.x, y:2.6, z:center.z + 2, r:8, c:[.45,.45,.55] });
    if (boom > .4) lights.unshift({ x:center.x, y:2, z:center.z - 5, r:20, c:[2.5,1.4,.5] });
    R.draw(cam, { ...env, flash:env.flash*.5 }, lights);
  }

  root.addEventListener('click', e => { SFX.init(); if (e.target.closest('button')) finish(); else next(); });
  addEventListener('keydown', e => {
    if (!done) return;
    if (e.code === 'Escape') finish(); else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); next(); }
  });
  return { play, portrait, color, setStage, setTalk, render, add(n, cast, look) { CAST[n] = cast; if (look.col) LOOK[n] = look; }, look: n => LOOK[n], get open() { return !!done; } };
})();
