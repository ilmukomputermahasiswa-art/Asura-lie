'use strict';
/* Peta distrik Kalamaya, tabrakan, dan peta aliran (pathfinding). */
const World = (() => {
  const HALF = 40, solids = [], deco = [];
  const rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  const add = (x, z, w, d, h, c) => solids.push({ x, z, w, d, h, c });
  // tembok batas
  add(0,-HALF-1,HALF*2+4,2,5,[.16,.15,.15]); add(0,HALF+1,HALF*2+4,2,5,[.16,.15,.15]);
  add(-HALF-1,0,2,HALF*2,5,[.16,.15,.15]); add(HALF+1,0,2,HALF*2,5,[.16,.15,.15]);
  // gedung
  for (const [x,z,w,d,h,c] of [
    [-24,-24,12,10,9,[.28,.2,.18]],[0,-28,14,7,7,[.2,.23,.25]],[25,-23,10,12,11,[.24,.22,.18]],
    [-29,2,8,14,6,[.18,.24,.2]],[29,4,8,12,8,[.26,.2,.24]],[-22,25,14,9,7,[.25,.24,.22]],
    [22,26,12,10,10,[.2,.2,.27]],[-12,-7,6,5,4,[.3,.25,.2]],[13,-9,5,7,5,[.22,.26,.27]]]) {
    add(x,z,w,d,h,c);
    // jendela menyala, sebagian berkedip
    for (let y = 2; y < h - 1; y += 2.4) for (let i = -w/2 + 1.2; i < w/2 - .8; i += 2.2)
      for (const side of [-1,1]) if (rnd() < .4) deco.push({ x:x+i, y, z:z+side*(d/2+.03), w:.9, h:1, d:.05, c: rnd()<.5 ? [.9,.7,.3] : [.25,.4,.5], glow:.7, flick: rnd()<.15 });
  }
  // mobil rongsok dan barikade
  for (const [x,z,v] of [[-6,12,0],[9,10,1],[17,-1,0],[-18,-13,1],[5,-17,0],[-10,31,1],[33,-10,0],[-33,-15,1]]) {
    add(x, z, v ? 2 : 4, v ? 4 : 2, 1.3, [.3+rnd()*.25, .1+rnd()*.1, .08]);
    deco.push({ x, y:1.65, z, w: v?1.8:2.2, h:.7, d: v?2.2:1.8, c:[.07,.09,.1] });
  }
  for (const [x,z] of [[-4,-12],[4,-12],[-16,8],[16,14],[0,20]]) add(x,z,3,.8,1,[.45,.4,.12]);
  // noda darah, puing, garis jalan
  for (let i = 0; i < 90; i++) deco.push({ x:(rnd()-.5)*76, y:.012 + i*.0001, z:(rnd()-.5)*76, w:.3+rnd()*1.6, h:.01, d:.3+rnd()*1.6, c: rnd()<.45 ? [.22,.01,.01] : [.11,.1,.09], yaw: rnd()*3 });
  for (let z = -36; z < 38; z += 6) deco.push({ x:0, y:.03, z, w:.25, h:.01, d:2.4, c:[.5,.45,.15] });

  const HELI = { x: 0, z: 0 };
  const CRATE = { x: -7, z: -1 }, AMMO = { x: 7, z: -1 };

  const blocked = (x, z, r) => solids.some(s => Math.abs(x - s.x) < s.w/2 + r && Math.abs(z - s.z) < s.d/2 + r);
  function move(e, dx, dz, r) {
    if (!blocked(e.x + dx, e.z, r)) e.x += dx;
    if (!blocked(e.x, e.z + dz, r)) e.z += dz;
  }
  // jarak sinar ke tembok pertama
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

  // peta aliran BFS menuju target
  const N = 80, CELL = 1, open = new Uint8Array(N*N), dist = new Int16Array(N*N), queue = new Int32Array(N*N);
  const idx = (x, z) => Math.max(0, Math.min(N-1, (z + HALF) / CELL | 0)) * N + Math.max(0, Math.min(N-1, (x + HALF) / CELL | 0));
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
    return { x: 36, z: 36 };
  }
  function draw(time) {
    R.box(0, -.5, 0, HALF*2+4, 1, HALF*2+4, [.15,.14,.14]);
    for (const s of solids) R.box(s.x, s.h/2, s.z, s.w, s.h, s.d, s.c);
    for (const d of deco) if (!d.flick || Math.sin(time*13 + d.x*7) > -.3) R.box(d.x, d.y, d.z, d.w, d.h, d.d, d.c, d.yaw || 0, d.glow || 0);
    // helipad
    R.box(HELI.x, .04, HELI.z, 7, .02, 7, [.2,.2,.22]);
    for (const [x,w,d] of [[-1.3,.5,4],[1.3,.5,4],[0,2.6,.5]]) R.box(HELI.x+x, .06, HELI.z, w, .02, d, [.8,.75,.3]);
  }
  return { HALF, HELI, CRATE, AMMO, blocked, move, ray, visible, flow, steer, randomSpot, draw, solids };
})();
