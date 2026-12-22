'use strict';
/* Adegan 3D tanpa dialog: helikopter jatuh, dijemput helikopter, naik truk. */
const Cine = (() => {
  const root = document.getElementById('cine'), $ = s => root.querySelector(s);
  let kind = null, t = 0, last = null, done = null, c = null, flags = {};
  const CAPS = {
    crash:[[0,'Mesin mati. Rotor ekor patah.','Engine dead. Tail rotor gone.'],[4,'Hutan Lindung Varuna, 00.12','Varuna Forest, 00:12'],[8,'Satu orang membuka mata.','One man opens his eyes.']],
    heli: [[0,'Garuda-2 mendekati titik jemput.','Garuda-2 approaches the pickup point.'],[4,'"Naik! Cepat!"','"Get in! Now!"'],[7.5,'Menuju lokasi berikutnya...','Heading to the next location...']],
    truck:[[0,'Truk tua itu masih mau hidup.','The old truck still starts.'],[4.5,'Tiga puluh kilometer tanpa sinyal.','Thirty kilometers without a signal.']],
    walk: [[0,'Raka bergerak sendirian dalam gelap.','Raka moves alone through the dark.'],[3.5,'Langkah kedua terdengar di belakangnya.','A second set of footsteps sounds behind him.']],
  };
  const DUR = { crash:12, heli:10, truck:8, walk:7 };
  function play(k, onDone) {
    kind = k; t = 0; last = null; done = onDone; flags = {}; c = World.free(0, 0);
    root.classList.remove('hidden'); $('button').textContent = T('LEWATI ⏭','SKIP ⏭');
    SFX.music(k === 'crash' ? 'boss' : k === 'walk' ? 'horror' : 'victory');
  }
  function finish() { if (!done) return; root.classList.add('hidden'); const f = done; done = null; kind = null; f(); }
  const raka = (x, z, yaw, walk, extra) => drawSoldier({ x, z, yaw, walk, col:[.46,.62,.34], face:'face1', cine:1, ...extra }, t);
  const smoke = (x, y, z, n, spread) => { for (let i = 0; i < n; i++) { const k = (t*1.4 + i/n) % 1, s = .25 + k*1.1; R.box(x + Math.sin(i*7.3)*spread*k + k*1.2, y + k*3.2, z + Math.cos(i*5.1)*spread*k, s, s, s, [.14 + k*.1,.13 + k*.1,.13 + k*.1], 0, .25); } };
  const cue = (name, at, fn) => { if (t >= at && !flags[name]) { flags[name] = 1; fn(); } };
  function render(time) {
    const dt = last === null ? 0 : Math.min(.05, time - last); last = time; t += dt;
    if (!done) return;
    const lines = CAPS[kind]; let cap = lines[0]; for (const l of lines) if (t >= l[0]) cap = l; $('p').textContent = T(cap[1], cap[2]);
    R.begin(); World.drawDynamic(time);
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
        [['Bima',-2.4,-6,[.66,.58,.36]],['Dewi',2.2,-5,[.4,.5,.62]],['Sari',3.6,-7.5,[.86,.86,.82]],['Jaka',-3.8,-8,[.6,.4,.28]]].forEach(([n, dx, dz, col], i) => drawSoldier({ x:c.x + dx, z:c.z + dz, yaw:i*1.9, col, face:'face' + (i % 3 + 1), fall:1, cine:1, name:n }, t));
        const up = Math.max(0, Math.min(1, (t - 8)/2.5));
        raka(c.x, c.z - 3, .3, 0, up >= 1 ? { kneel:true } : { fall:1 - up*.9 });
        lights.push({ x:wx, y:2.5, z:wz, r:18, c:[2.2 + boom*2,.9 + boom,.25] });
        const s = Math.min(1, (t - 5.5)/6);
        pos = [c.x - 3 + s*1.5, 3.2 - s*1.6, c.z + 3.5 - s*3]; look = [c.x, .8, c.z - 5 + s*1.5];
      }
    } else if (kind === 'heli') {
      const land = Math.min(1, t/3.5), lift = Math.max(0, (t - 6.5)/3.5);
      const x = c.x + (1 - land)*14 + lift*lift*16, y = 1.3 + (1 - land)**2*9 + lift*lift*9, z = c.z - 6;
      Game.drawHeli(x, y, z, t); rotor(); rotor();
      if (t > 2.8 && t < 6.3) { const k = Math.min(1, (t - 2.8)/3.2); raka(c.x - 3 + k*2.6, c.z - 1 - k*4.2, 2.6, t*8); }
      for (let i = 0; i < 26 && t > 2 && lift < .5; i++) { const a = i*.7 + t*3, r = 3 + ((t*4 + i*.37) % 3); R.box(c.x + Math.cos(a)*r, .15 + (i % 4)*.12, z + Math.sin(a)*r, .16, .1, .16, [.45,.42,.36], 0, .3); }
      lights.push({ x, y:y + 1, z:z + 2, r:12, c:[1,.9,.7] });
      pos = t < 6.5 ? [c.x + 4.5 - t*.4, 2, c.z + 4] : [c.x + 3, 1.2, c.z + 5]; look = t < 6.5 ? [c.x - .5, 1.3, c.z - 4] : [x, y, z];
    } else if (kind === 'truck') {
      const z = c.z + 10 - t*3.4, x = c.x;
      R.push(); R.translate(x, Math.abs(Math.sin(t*11))*.04, z);
      R.box(0, .9, .2, 2, .5, 4.4, [.36,.4,.26], TX.rust); R.box(0, 1.7, -1.2, 1.9, 1.2, 1.3, [.42,.46,.3], TX.paint, 0, { tx:.85, tz:.85 }); R.box(0, 1.9, -1.88, 1.5, .5, .05, [.3,.4,.5], TX.winDark);
      for (const s of [-1,1]) { R.box(s*.95, 1.35, 1, .1, .5, 2.6, [.4,.34,.22], TX.planks); R.box(s*.6, 1, -1.92, .24, .18, .05, [1,.95,.7], 0, 1); for (const w of [-1.3,1.5]) { R.push(); R.translate(s*1.05, .5, w); R.rotX(-t*7); R.cyl(0, 0, 0, .5, .5, .34, 9, 0, [.1,.1,.1], TX.cloth); R.box(s*.19, 0, 0, .02, .5, .1, [.6,.6,.6]); R.pop(); } }
      raka(0, 1.3, 3.14, 0, { kneel:true, scale:.9 }); R.pop();
      if (Math.random() < dt*12) SFX.engine();
      lights.push({ x, y:1.6, z:z - 4, r:11, c:[1.3,1.2,.9] });
      pos = [x + 5.5, 2.4, c.z + 1]; look = [x, 1.2, z];
    } else {
      const z = c.z + 4 - t*1.5;
      raka(c.x, z, Math.PI, t*6); if (t > 3) { drawMonster({ type:'jangkung', x:c.x + .8, z:z + 7 - (t - 3)*.5, yaw:Math.PI, walk:t*3, cool:0 }, t); cue('m', 3, () => { SFX.moan(.8, .4); SFX.stinger(); }); }
      else if (Math.random() < dt*3) SFX.step(2);
      pos = [c.x + 1.5, 1.9, z - 4]; look = [c.x, 1.4, z + 2]; env = Game.ENVS.gelap; lights.push({ x:c.x, y:2, z:z - 1, r:5, c:[.5,.5,.6] });
    }
    // hujan
    if (!World.info.indoor) for (let i = 0; i < 160; i++) { const x = pos[0] + ((i*7.31) % 16) - 8, z = pos[2] + ((i*11.77) % 16) - 8, y = 6 - ((time*11 + i*.737) % 6); R.beam([x, y, z], [x + .05, y + .3, z], .008, [.45,.55,.72]); }
    const dx = look[0]-pos[0], dy = look[1]-pos[1], dz = look[2]-pos[2];
    const cam = { x:pos[0] + (Math.random()-.5)*boom*.5, y:pos[1] + (Math.random()-.5)*boom*.4, z:pos[2], yaw:Math.atan2(-dx, -dz), pitch:Math.atan2(dy, Math.hypot(dx, dz)), fov:1.05 };
    World.sky(cam, env);
    R.draw(cam, { ...env, flash:.5, dens:env.dens*.8 }, [...lights, ...World.nearLights(cam, time, 5)]);
    if (t >= DUR[kind]) finish();
  }
  $('button').addEventListener('click', finish);
  return { play, render, get open() { return !!done; } };
})();
