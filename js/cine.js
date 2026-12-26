'use strict';
/* Adegan 3D tanpa dialog: helikopter jatuh, dijemput helikopter, naik truk. */
const Cine = (() => {
  const root = document.getElementById('cine'), $ = s => root.querySelector(s);
  let kind = null, t = 0, last = null, done = null, c = null, flags = {};
  const CAPS = {
    crash:[[0,'Mesin mati. Rotor ekor patah.','Engine dead. Tail rotor gone.'],[4,'Hutan Lindung Varuna, 00.12','Varuna Forest, 00:12'],[8,'Satu orang membuka mata.','One man opens his eyes.']],
    heli: [[0,'Eagle-2 mendekati titik jemput.','Eagle-2 approaches the pickup point.'],[4,'"Naik! Cepat!"','"Get in! Now!"'],[7.5,'Menuju lokasi berikutnya...','Heading to the next location...']],
    truck:[[0,'Truk tua itu masih mau hidup.','The old truck still starts.'],[4.5,'Tiga puluh kilometer tanpa sinyal.','Thirty kilometers without a signal.']],
    walk: [[0,'Ryan bergerak sendirian dalam gelap.','Ryan moves alone through the dark.'],[3.5,'Langkah kedua terdengar di belakangnya.','A second set of footsteps sounds behind him.']],
  };
  const DUR = { crash:12, heli:10, truck:8.5, walk:7 };
  function play(k, onDone) {
    kind = k; t = 0; last = null; done = onDone; flags = {};
    if (k === 'crash') { World.load('hutan'); c = World.free(0, 0); } else { World.load(k === 'heli' ? 'lz' : 'jalan'); c = { x:0, z:0 }; }
    root.classList.remove('hidden'); $('button').innerHTML = T('LEWATI','SKIP') + ' ' + Icons.html('skip');
    SFX.music(k === 'crash' ? 'boss' : k === 'walk' ? 'horror' : 'victory');
  }
  function finish() { if (!done) return; root.classList.add('hidden'); const f = done; done = null; kind = null; f(); }
  const raka = (x, z, yaw, walk, extra) => drawSoldier({ x, z, yaw, walk, col:[.46,.62,.34], face:'face1', cine:1, ...extra }, t);
  const smoke = (x, y, z, n, spread) => { for (let i = 0; i < n; i++) { const k = (t*1.4 + i/n) % 1, s = .25 + k*1.1; R.box(x + Math.sin(i*7.3)*spread*k + k*1.2, y + k*3.2, z + Math.cos(i*5.1)*spread*k, s, s, s, [.14 + k*.1,.13 + k*.1,.13 + k*.1], 0, .25); } };
  // truk bak terbuka: kabin tertutup, bak berdinding, roda berputar; muka truk ke arah -z
  function truck(x, z, go) {
    const body = [.42,.48,.3], dark = [.17,.18,.15], spin = -go*go*2.3;
    R.push(); R.translate(x, go ? Math.abs(Math.sin(t*13))*.035 : 0, z);
    R.box(0, .72, .1, 1.7, .26, 5, dark, TX.metal);                                   // sasis
    R.box(0, 1.17, -2.05, 1.9, .66, 1.05, body, TX.paint, 0, { tx:.92 });             // kap mesin
    R.box(0, 1.22, -.95, 2.14, .76, 1.2, body, TX.paint);                             // badan kabin
    R.box(0, 1.93, -.95, 2.06, .68, 1.12, body, TX.paint, 0, { tx:.92, tz:.9 }); R.box(0, 2.33, -.93, 1.98, .12, 1.12, [.34,.4,.24], TX.metal);
    R.box(0, 1.94, -1.5, 1.7, .46, .06, [.5,.66,.78], TX.winDark);                    // kaca depan
    for (const s of [-1,1]) { R.box(s*1.005, 1.94, -.93, .03, .44, .7, [.5,.66,.78], TX.winDark); R.box(s*1.08, 1.22, -.95, .02, .62, .84, [.34,.4,.24], TX.metal); R.box(s*1.1, 1.42, -.68, .03, .06, .2, [.8,.8,.75], TX.metal); }
    R.box(0, 1.06, 1.1, 2.1, .2, 2.85, [.55,.42,.26], TX.planks);                     // lantai bak
    for (const s of [-1,1]) R.box(s*1.0, 1.46, 1.1, .12, .62, 2.85, body, TX.planks);
    R.box(0, 1.46, -.27, 2.1, .62, .12, body, TX.planks); R.box(0, 1.46, 2.48, 2.1, .62, .12, body, TX.planks);
    R.box(-.45, 1.4, .4, .7, .5, .7, [.9,.75,.5], TX.crate); R.cyl(.5, 1.5, 1.6, .32, .32, .7, 10, 1, [.3,.45,.2], TX.rust);
    R.box(0, .82, -2.66, 2.24, .2, .18, [.5,.5,.52], TX.metal); R.box(0, 1.15, -2.6, .9, .36, .03, dark, TX.shutter);
    for (const s of [-1,1]) {
      R.box(s*.68, 1.18, -2.6, .26, .2, .05, [1,.95,.7], 0, t > 3.3 ? 1 : .4); R.box(s*.85, 1.3, 2.56, .16, .12, .04, [.9,.1,.08], 0, .9);
      for (const w of [-1.75,1.55]) {
        R.box(s*1.04, 1.04, w, .26, .12, 1.3, dark, TX.metal);                        // spakbor
        R.push(); R.translate(s*1.05, .5, w); R.rotX(spin); R.cyl(0, 0, 0, .5, .5, .34, 12, 0, [.1,.1,.1], TX.cloth); R.cyl(s*.17, 0, 0, .22, .22, .04, 10, 0, [.6,.62,.64], TX.metal); R.box(s*.2, 0, 0, .02, .38, .08, [.3,.3,.3]); R.pop();
      }
    }
    R.pop();
  }
  const cue = (name, at, fn) => { if (t >= at && !flags[name]) { flags[name] = 1; fn(); } };
  function render(time) {
    const dt = last === null ? 0 : Math.min(.05, time - last); last = time; t += dt;
    if (!done) return;
    const lines = CAPS[kind]; let cap = lines[0]; for (const l of lines) if (t >= l[0]) cap = l; $('p').textContent = T(cap[1], cap[2]);
    R.begin();
    let pos, look, env = Game.ENVS.malam, boom = 0; const lights = [];
    const rotor = () => { if (Math.random() < dt*9) SFX.heli(.8); };
    if (kind === 'crash') {
      if (t < 5.5) {
        const k = t/5.5, x = c.x + 12 - k*12, y = 17 - k*k*16, z = c.z - 9;
        R.push(); R.translate(x, y, z); R.rotY(t*(1 + k*7)); R.rotZ(Math.sin(t*5)*.25*k); Game.drawHeli(0, 0, 0, t); R.pop();
        smoke(x, y + 1.5, z, 14, 1.5); lights.push({ x, y:y + 1, z, r:12, c:[2,.8,.2] }); rotor(); cue('a', 1, () => SFX.stinger()); cue('b', 3.5, () => SFX.thunder(1));
        pos = [c.x + 2, 1.6, c.z + 7]; look = [x, y + 1, z];
      } else {
        cue('hit', 5.5, () => { SFX.boom(1); SFX.boom(1); SFX.thunder(1); });
        boom = Math.max(0, 1 - (t - 5.5)*.8);
        const wx = c.x, wz = c.z - 9;
        R.push(); R.translate(wx, -.5, wz); R.rotY(.7); R.rotZ(.5); Game.drawHeli(0, 0, 0, 0); R.pop();
        for (let i = 0; i < 9; i++) { const a = i*2.3; R.push(); R.translate(wx + Math.sin(a)*(1.5 + i*.45), .5 + Math.sin(t*12 + i)*.08, wz + Math.cos(a)*(1 + i*.3)); R.rotY(t + i); R.panel(0, 0, 0, 1.1, 1.3 + Math.sin(t*15 + i)*.3, [1,1,1], TX.fire, 1); R.rotY(1.57); R.panel(0, 0, 0, .8, 1, [1,1,1], TX.fire, 1); R.pop(); }
        smoke(wx, 1.5, wz, 22, 3);
        for (const [n, x, z, yaw] of FALLEN) drawSoldier({ x, z, yaw, ...Dialog.look(n), gun:null, fall:1, cine:1 }, t);
        const up = Math.max(0, Math.min(1, (t - 8)/2.5));
        raka(c.x, c.z - 3, .3, 0, up >= 1 ? { kneel:true } : { fall:1 - up*.9 });
        lights.push({ x:wx, y:2.5, z:wz, r:18, c:[2.2 + boom*2,.9 + boom,.25] });
        const s = Math.min(1, (t - 5.5)/6);
        pos = [c.x - 3 + s*1.5, 3.2 - s*1.6, c.z + 3.5 - s*3]; look = [c.x, .8, c.z - 5 + s*1.5];
      }
    } else if (kind === 'heli') {
      const land = Math.min(1, t/3.5), lift = Math.max(0, (t - 6.5)/3.5);
      const x = c.x + (1 - land)*14 + lift*lift*16, y = .1 + (1 - land)**2*9 + lift*lift*9, z = c.z - 6;
      Game.drawHeli(x, y, z, t); rotor(); rotor();
      // berjalan ke pintu samping lalu naik (menghilang di pintu, tidak menembus badan heli)
      if (t > 2.8 && t < 6) { const k = (t - 2.8)/3.2; raka(c.x - 4.6 + k*3.1, c.z - 1.6 - k*4.2, .64, t*8); }
      cue('in', 6, () => SFX.door());
      for (let i = 0; i < 20 && t > 2 && lift < .5; i++) { const a = i*.7 + t*3, r = 3 + ((t*4 + i*.37) % 3); R.box(c.x + Math.cos(a)*r, .15 + (i % 4)*.12, z + Math.sin(a)*r, .16, .1, .16, [.45,.42,.36], 0, .3); }
      lights.push({ x, y:y + 1, z:z + 2, r:12, c:[1,.9,.7] });
      pos = t < 6.5 ? [c.x + 4.5 - t*.4, 2, c.z + 4] : [c.x + 3, 1.2, c.z + 5]; look = t < 6.5 ? [c.x - .5, 1.3, c.z - 4] : [x, y, z];
    } else if (kind === 'truck') {
      const go = Math.max(0, t - 3.4), z = c.z + 2 - go*go*1.15;
      // Raka berjalan ke pintu sopir, naik, lalu truk berangkat
      if (t < 2.8) { const k = Math.min(1, t/2.5); raka(c.x + 3.8 - k*2.45, c.z + 3.6 - k*2.7, -2.3, k < 1 ? t*8 : 0); }
      cue('door', 2.8, () => SFX.door()); cue('start', 3.3, () => { SFX.engine(); SFX.roar(.25); });
      truck(c.x, z, go);
      if (t > 3.3 && Math.random() < dt*12) SFX.engine();
      lights.push({ x:c.x, y:1.6, z:z - 4.5, r:12, c: t > 3.3 ? [1.8,1.65,1.2] : [.5,.45,.35] }, { x:c.x + 3, y:3, z:c.z + 3, r:9, c:[.7,.75,.9] });
      pos = [c.x + 6.2, 2.5, c.z + 4.6 - go*1.4]; look = [c.x, 1.25, z - .2];
    } else {
      const z = c.z + 4 - t*1.5;
      raka(c.x, z, Math.PI, t*6); if (t > 3) { drawMonster({ type:'jangkung', x:c.x + .8, z:z + 7 - (t - 3)*.5, yaw:Math.PI, walk:t*3, cool:0 }, t); cue('m', 3, () => { SFX.moan(.8, .4); SFX.stinger(); }); }
      else if (Math.random() < dt*3) SFX.step(2);
      pos = [c.x + 1.5, 1.9, z - 4]; look = [c.x, 1.4, z + 2]; env = Game.ENVS.gelap; lights.push({ x:c.x, y:2, z:z - 1, r:5, c:[.5,.5,.6] });
    }
    // hujan
    const dx = look[0]-pos[0], dy = look[1]-pos[1], dz = look[2]-pos[2], yaw = Math.atan2(-dx, -dz), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    if (!World.info.indoor) for (let i = 0; i < Game.quality().rain[0]; i++) { const x = pos[0] + ((i*7.31) % 16) - 8, z = pos[2] + ((i*11.77) % 16) - 8, y = 6 - ((time*11 + i*.737) % 6); R.streak(x, y, z, x + .05, y + .3, z, .008, [.45,.55,.72], rx, rz); }
    World.drawDynamic(time);
    const cam = { x:pos[0] + (Math.random()-.5)*boom*.5, y:pos[1] + (Math.random()-.5)*boom*.4, z:pos[2], yaw, pitch:Math.atan2(dy, Math.hypot(dx, dz)), fov:1.05 };
    World.sky(cam, env);
    R.draw(cam, { ...env, flash:.5, dens:env.dens*.8 }, [...lights, ...World.nearLights(cam, time, 5)]);
    if (t >= DUR[kind]) finish();
  }
  $('button').addEventListener('click', finish);
  return { play, render, get open() { return !!done; } };
})();
