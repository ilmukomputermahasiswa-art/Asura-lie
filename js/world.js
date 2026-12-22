'use strict';
/* Distrik Kalamaya: geometri, tabrakan, dan peta aliran (pathfinding). */
const World = (() => {
  const HALF = 40, solids = [], lights = [], fires = [], flickers = [];
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const add = (x, z, w, d, h) => solids.push({ x, z, w, d, h });
  const HELI = { x:0, z:0 }, CRATE = { x:-7, z:-1 }, AMMO = { x:7, z:-1 };

  const BUILD = [ // x, z, lebar, dalam, tinggi, tekstur, warna
    [-24,-24,12,10,9,'brick',[.8,.7,.66]], [0,-28,14,7,7,'concrete',[.6,.68,.72]], [25,-23,10,12,11,'plaster',[.7,.66,.54]],
    [-29,2,8,14,6,'plaster',[.5,.68,.52]], [29,4,8,12,8,'brick',[.66,.58,.68]], [-22,25,14,9,7,'concrete',[.74,.7,.62]],
    [22,26,12,10,10,'plaster',[.56,.58,.72]], [-12,-7,6,5,4,'planks',[.8,.72,.6]], [13,-9,5,7,5,'brick',[.7,.76,.78]] ];
  const CARS = [[-6,12,0,[.6,.12,.08]],[9,10,1,[.2,.32,.5]],[17,-1,0,[.62,.6,.55]],[-18,-13,1,[.6,.5,.1]],[5,-17,0,[.2,.42,.28]],[-10,31,1,[.5,.14,.1]],[33,-10,0,[.34,.36,.4]],[-33,-15,1,[.55,.55,.5]]];
  const BAGS = [[-4,-12],[4,-12],[-16,8],[16,14],[0,20]];
  const LAMPS = [[-8,-19],[9,-19],[-19,-3],[21,-6],[-12,18],[11,19],[-4,34],[36,18],[-36,18]];
  const BARRELS = [[-9,5,1],[11,3,0],[-21,12,1],[20,16,1],[2,-20,0],[3.2,-20.4,0],[-30,-8,1],[30,-32,1],[14,34,0]];
  const TREES = [[-36,-36],[36,35],[-36,8],[36,-18],[-14,36],[18,-35]];

  for (const [x,z,w,d,h] of BUILD) add(x, z, w, d, h);
  add(0,-HALF-1,HALF*2+4,2,5); add(0,HALF+1,HALF*2+4,2,5); add(-HALF-1,0,2,HALF*2,5); add(HALF+1,0,2,HALF*2,5);
  for (const [x,z,v] of CARS) add(x, z, v ? 2 : 4.2, v ? 4.2 : 2, 1.4);
  for (const [x,z] of BAGS) add(x, z, 3, .8, 1);
  for (const [x,z] of LAMPS) { add(x, z, .3, .3, 4); lights.push({ x, y:3.6, z, r:11, c:[1.1,.8,.4] }); }
  for (const [x,z,fire] of BARRELS) { add(x, z, .8, .8, 1.1); if (fire) { fires.push({ x, z }); lights.push({ x, y:1.8, z, r:9, c:[1.5,.62,.18], fire:1 }); } }
  for (const [x,z] of TREES) add(x, z, .6, .6, 4);

  function building(x, z, w, d, h, tex, col) {
    R.box(x, h/2, z, w, h, d, col, TX[tex], 0, { rep:2.2 });
    R.box(x, h+.15, z, w+.4, .3, d+.4, [.45,.43,.4], TX.concrete, 0, { rep:2.2 });
    R.box(x, .3, z, w+.16, .6, d+.16, [.4,.4,.4], TX.concrete, 0, { rep:2.2 });
    for (let i = 0; i < 3; i++) R.box(x + (rnd()-.5)*(w-2), h+.7, z + (rnd()-.5)*(d-2), .7+rnd(), .8, .7+rnd(), [.5,.5,.5], TX.rust);
    // empat sisi fasad
    for (const [a, ww, off] of [[0,w,d/2],[Math.PI,w,d/2],[Math.PI/2,d,w/2],[-Math.PI/2,d,w/2]]) {
      R.push(); R.translate(x, 0, z); R.rotY(a);
      const cols = Math.max(1, Math.floor((ww - 1)/2.2)), x0 = -(cols-1)*1.1;
      for (let y = 3.6; y < h - .6; y += 2.4) for (let i = 0; i < cols; i++) {
        const lit = rnd() < .2, wx = x0 + i*2.2;
        R.box(wx, y - .72, off + .08, 1.3, .14, .18, [.55,.52,.48], TX.concrete);
        if (lit && rnd() < .3) { R.push(); R.translate(wx, y, off + .04); const m = { x, z, a, wx, y, off }; flickers.push(m); R.pop(); }
        else R.panel(wx, y, off + .04, 1.1, 1.3, lit ? [.95,.9,.8] : [.85,.88,.92], lit ? TX.winLit : TX.winDark, lit ? .75 : 0);
      }
      for (let i = 0; i < cols; i++) {
        const wx = x0 + i*2.2, k = rnd();
        if (k < .25) R.panel(wx, 1.2, off + .1, 1.2, 2.3, [.8,.75,.7], TX.door);
        else if (k < .6) R.panel(wx, 1.3, off + .1, 1.8, 2.1, [.7,.72,.74], TX.shutter);
        else if (k < .75) R.panel(wx, 1.6, off + .11, .8, 1, [.9,.9,.85], TX.poster);
      }
      if (rnd() < .6) R.cyl(ww/2 - .25, h/2, off + .12, .08, .08, h, 6, 1, [.45,.4,.36], TX.rust);
      if (rnd() < .5) R.box(x0, 2.7, off + .45, 2.2, .12, .9, rnd() < .5 ? [.65,.14,.1] : [.14,.36,.42], TX.cloth);
      R.pop();
    }
  }
  function car(x, z, vertical, col) {
    R.push(); R.translate(x, 0, z); if (vertical) R.rotY(Math.PI/2);
    R.box(0, .66, 0, 4, .62, 1.8, col, TX.paint, 0, { tx:.97, tz:.95 });
    R.box(-.25, 1.24, 0, 2.3, .56, 1.7, col, TX.paint, 0, { tx:.72, tz:.82 });
    R.box(-.25, 1.22, 0, 2.02, .42, 1.73, [.2,.3,.36], TX.winDark, 0, { tx:.74, tz:.82 });
    R.box(2.02, .46, 0, .14, .24, 1.86, [.4,.4,.42], TX.metal); R.box(-2.02, .46, 0, .14, .24, 1.86, [.4,.4,.42], TX.metal);
    for (const s of [-.6,.6]) { R.box(2.01, .76, s, .06, .16, .32, [1,.92,.65], 0, rnd() < .4 ? .9 : 0); R.box(-2.01, .76, s, .06, .14, .3, [.8,.08,.05]); }
    for (const sx of [-1.35,1.35]) for (const sz of [-.9,.9]) { R.cyl(sx, .36, sz, .37, .37, .24, 9, 2, [.12,.12,.12], TX.cloth); R.cyl(sx, .36, sz*1.06, .17, .17, .2, 7, 2, [.6,.6,.62], TX.metal); }
    R.pop();
  }
  function build() {
    seed = 99;
    R.flat(0, 0, 0, HALF*2+4, HALF*2+4, [.62,.62,.64], TX.asphalt, 3);
    for (const [x,z,w,d] of BUILD) R.flat(x, .012, z, w+3, d+3, [.66,.64,.6], TX.paving, 1.5);
    for (let k = -36; k < 38; k += 5) { R.flat(0, .02, k, .22, 2.2, [.75,.62,.16]); R.flat(k, .022, 14, 2.2, .22, [.7,.7,.68]); }
    for (const [x,z] of [[-30,30],[32,-30],[30,33]]) R.flat(x, .016, z, 11, 9, [.55,.5,.4], TX.dirt, 2.5);
    for (let i = 0; i < 70; i++) { const s = .5 + rnd()*2; R.flat((rnd()-.5)*74, .026 + i*.0002, (rnd()-.5)*74, s, s, [.8,.7,.7], TX.blood); }
    for (const b of BUILD) building(...b);
    for (const c of CARS) car(...c);
    // tembok batas
    for (const s of solids.slice(BUILD.length, BUILD.length+4)) R.box(s.x, 2.5, s.z, s.w, 5, s.d, [.42,.4,.38], TX.concrete, 0, { rep:2.5 });
    for (let i = -36; i <= 36; i += 12) {
      for (const [x,z,a] of [[i,-HALF+.06,0],[i,HALF-.06,Math.PI],[-HALF+.06,i,Math.PI/2],[HALF-.06,i,-Math.PI/2]]) {
        R.push(); R.translate(x, 0, z); R.rotY(a); R.panel(0, 2.1, 0, 1.6, 1.6, [.95,.95,.9], TX.sign); R.panel(3, 1.7, 0, .7, .9, [.9,.9,.85], TX.poster); R.pop();
      }
    }
    for (const [x,z] of BAGS) for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - (row % 2); i++)
      R.box(x - 1.12 + i*.75 + (row % 2)*.37, .13 + row*.25, z + (rnd()-.5)*.08, .74, .26, .7, [.72,.64,.46], TX.sandbag, 0, { tx:.86, tz:.72 });
    for (const [x,z] of LAMPS) {
      R.cyl(x, .2, z, .22, .18, .4, 8, 1, [.4,.4,.4], TX.concrete); R.cyl(x, 2.1, z, .09, .07, 4, 7, 1, [.34,.36,.38], TX.metal);
      R.box(x, 4.1, z, .7, .16, .4, [.3,.3,.32], TX.metal); R.box(x, 3.98, z, .46, .08, .28, [1,.85,.5], 0, 1);
    }
    for (const [x,z,fire] of BARRELS) {
      const col = fire ? [.5,.3,.2] : [.3,.45,.2];
      R.cyl(x, .55, z, .4, .4, 1.1, 10, 1, col, TX.rust); for (const y of [.2,.9]) R.cyl(x, y, z, .43, .43, .07, 10, 1, [.3,.28,.26], TX.metal);
    }
    for (const [x,z] of TREES) {
      R.cyl(x, 1.6, z, .32, .18, 3.2, 7, 1, [.4,.28,.18], TX.wood);
      for (let i = 0; i < 6; i++) { R.push(); R.translate(x, 1.8 + i*.3, z); R.rotY(i*2.4); R.rotZ(.7 + rnd()*.5); R.cyl(0, .8, 0, .09, .03, 1.6, 5, 1, [.36,.25,.16], TX.wood); R.pop(); }
    }
    // puing
    for (let i = 0; i < 260; i++) {
      const x = (rnd()-.5)*76, z = (rnd()-.5)*76, s = .08 + rnd()*.3;
      if (Math.hypot(x, z) < 6) continue;
      R.push(); R.translate(x, s*.3, z); R.rotY(rnd()*6); R.rotZ((rnd()-.5)*.6);
      R.box(0, 0, 0, s*1.6, s*.6, s, [.5,.46,.42], rnd() < .5 ? TX.concrete : TX.brick); R.pop();
    }
    // helipad
    R.flat(0, .035, 0, 7.6, 7.6, [.95,.95,.95], TX.hazard, 1.9);
    R.flat(0, .045, 0, 6.6, 6.6, [.34,.34,.37], TX.concrete, 2.2);
    for (const [x,w,d] of [[-1.3,.5,4],[1.3,.5,4],[0,2.6,.5]]) R.flat(x, .055, 0, w, d, [.9,.82,.3]);
    for (const x of [-3.4,3.4]) for (const z of [-3.4,3.4]) R.box(x, .12, z, .2, .24, .2, [1,.3,.1], 0, 1);
  }

  // bagian bergerak: api dan jendela berkedip
  function drawDynamic(time) {
    for (const f of fires) for (let i = 0; i < 3; i++) {
      R.push(); R.translate(f.x, 1.35 + Math.sin(time*11 + i*2 + f.x)*.07, f.z); R.rotY(i*1.05 + time*.7);
      R.panel(0, 0, 0, .7, .75 + Math.sin(time*17 + i)*.14, [1,1,1], TX.fire, 1); R.pop();
    }
    for (const m of flickers) {
      R.push(); R.translate(m.x, 0, m.z); R.rotY(m.a);
      const on = Math.sin(time*13 + m.wx*7 + m.y) + Math.sin(time*5.3 + m.off) > -.4;
      R.panel(m.wx, m.y, m.off + .04, 1.1, 1.3, on ? [.95,.9,.8] : [.3,.3,.34], on ? TX.winLit : TX.winDark, on ? .75 : 0); R.pop();
    }
  }
  function sky(cam, env) {
    for (let i = 0; i < 16; i++) {
      R.push(); R.translate(cam.x, 0, cam.z); R.rotY(i/16*6.2832);
      R.panel(0, 9 + (i % 3), -92, 37, 24 + (i % 3)*2, env.city, TX.skyline, 2); R.pop();
    }
    R.push(); R.translate(cam.x, 0, cam.z); R.rotY(.6); R.panel(0, 38, -88, 11, 11, env.moon, TX.moon, 2); R.pop();
  }
  // lampu terdekat dengan kamera
  function nearLights(cam, time, n) {
    return lights.map(l => ({ l, d: (l.x-cam.x)**2 + (l.z-cam.z)**2 })).sort((a, b) => a.d - b.d).slice(0, n)
      .map(({ l }) => l.fire ? { ...l, r: l.r + Math.sin(time*14 + l.x)*.7 } : l);
  }

  const blocked = (x, z, r) => solids.some(s => Math.abs(x - s.x) < s.w/2 + r && Math.abs(z - s.z) < s.d/2 + r);
  function move(e, dx, dz, r) {
    if (!blocked(e.x + dx, e.z, r)) e.x += dx;
    if (!blocked(e.x, e.z + dz, r)) e.z += dz;
  }
  function ray(ox, oy, oz, dx, dy, dz, max = 80) {
    let best = dy < 0 ? Math.min(max, -oy / dy) : max;
    for (const s of solids) {
      let t0 = 0, t1 = best;
      for (const [o, d, lo, hi] of [[ox,dx,s.x-s.w/2,s.x+s.w/2],[oy,dy,0,s.h],[oz,dz,s.z-s.d/2,s.z+s.d/2]]) {
        let a = (lo - o) / (d || 1e-9), b = (hi - o) / (d || 1e-9);
        if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
        if (t0 > t1) break;
      }
      if (t0 <= t1) best = t0;
    }
    return best;
  }
  const visible = (a, b) => { const dx = b.x-a.x, dz = b.z-a.z, d = Math.hypot(dx,dz) || 1; return ray(a.x, 1.3, a.z, dx/d, 0, dz/d, d) >= d - .1; };

  const N = 80, open = new Uint8Array(N*N), dist = new Int16Array(N*N), queue = new Int32Array(N*N);
  const idx = (x, z) => Math.max(0, Math.min(N-1, (z + HALF) | 0)) * N + Math.max(0, Math.min(N-1, (x + HALF) | 0));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) open[j*N+i] = blocked(i - HALF + .5, j - HALF + .5, .45) ? 0 : 1;
  function flow(tx, tz) {
    dist.fill(-1); let h = 0, t = 0; const s = idx(tx, tz); queue[t++] = s; dist[s] = 0;
    while (h < t) {
      const c = queue[h++], i = c % N, j = c / N | 0;
      for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = i+a, y = j+b, k = y*N+x;
        if (x >= 0 && y >= 0 && x < N && y < N && dist[k] < 0 && open[k]) { dist[k] = dist[c] + 1; queue[t++] = k; }
      }
    }
  }
  function steer(x, z) {
    const c = idx(x, z), i = c % N, j = c / N | 0; let best = dist[c] < 0 ? 1e9 : dist[c], out = null;
    for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]) {
      const x2 = i+a, y2 = j+b; if (x2 < 0 || y2 < 0 || x2 >= N || y2 >= N) continue;
      const d = dist[y2*N+x2]; if (d < 0 || d >= best || !open[j*N+x2] || !open[y2*N+i]) continue;
      best = d; out = [x2 - HALF + .5, y2 - HALF + .5];
    }
    return out;
  }
  function randomSpot(px, pz, minD) {
    for (let k = 0; k < 200; k++) {
      const x = (Math.random()-.5)*74, z = (Math.random()-.5)*74;
      if (!blocked(x, z, 1) && Math.hypot(x-px, z-pz) > minD) return { x, z };
    }
    return { x:36, z:36 };
  }
  R.bake(build);
  return { HALF, HELI, CRATE, AMMO, blocked, move, ray, visible, flow, steer, randomSpot, drawDynamic, sky, nearLights, solids };
})();
