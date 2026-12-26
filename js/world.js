'use strict';
/* Peta, tabrakan, loker yang bisa dijebol, dan peta aliran (pathfinding). */
const World = (() => {
  const HALF = 40;
  let solids = [], lights = [], fires = [], flickers = [], info = null, key = '';
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const GC = 4, GN = 24, cellOf = v => Math.max(0, Math.min(GN-1, (v + 48)/GC | 0));
  let grid = [];
  let making = 0, base = null;   // benda buatan pemain ditandai supaya bisa dibongkar ulang
  function add(x, z, w, d, h, y0 = 0) {
    const s = { x, z, w, d, h, y0 }; if (making) s.dyn = 1; solids.push(s);
    for (let i = cellOf(x - w/2); i <= cellOf(x + w/2); i++) for (let j = cellOf(z - d/2); j <= cellOf(z + d/2); j++) grid[j*GN + i].push(s);
    return s;
  }
  const HELI = { x:0, z:0 };
  // pintu permanen yang menempel di dinding bangunan; s = { x, z, a } dengan a = arah muka pintu
  function doorway(s, sign, sx = 0, sy = 3.15, sw = 2.2) {
    R.push(); R.translate(s.x, 0, s.z); R.rotY(s.a);
    for (const k of [-.85,.85]) R.box(k, 1.3, -.02, .22, 2.6, .24, [.55,.4,.26], TX.wood);
    R.box(0, 2.72, -.02, 1.92, .26, .24, [.55,.4,.26], TX.wood);
    R.box(0, 1.28, -.05, 1.48, 2.52, .08, [.85,.74,.64], TX.door, 0, { front:TX.door });
    R.box(.5, 1.2, .02, .09, .09, .08, [1,.85,.4], 0, .8);
    R.box(0, .05, .34, 2.1, .1, .6, [.55,.55,.55], TX.concrete);
    if (sign) R.panel(sx, sy, .1, sw, sw/4, [1,1,1], TX[sign], .55);
    R.pop();
  }

  // ---------- perlengkapan yang dipakai banyak peta ----------
  const WALL = (x, z, w, d, h, tex, col) => { add(x, z, w, d, h); R.box(x, h/2, z, w, h, d, col, TX[tex], 0, { rep:2.2 }); };
  function border(tex = 'concrete', col = [.42,.4,.38], h = 5) {
    for (const [x,z,w,d] of [[0,-HALF-1,84,2],[0,HALF+1,84,2],[-HALF-1,0,2,80],[HALF+1,0,2,80]]) WALL(x, z, w, d, h, tex, col);
  }
  const ground = (col, tex, rep = 3) => R.flat(0, 0, 0, 84, 84, col, TX[tex], rep);
  const blood = n => { for (let i = 0; i < n; i++) { const s = .5 + rnd()*2; R.flat((rnd()-.5)*74, .03 + i*.0002, (rnd()-.5)*74, s, s, [.8,.7,.7], TX.blood); } };
  function lamp(x, z, c = [1.1,.8,.4], r = 11) {
    add(x, z, .3, .3, 4); lights.push({ x, y:3.6, z, r, c });
    R.cyl(x, 2.1, z, .1, .07, 4.2, 7, 1, [.34,.36,.38], TX.metal); R.box(x, 4.1, z, .7, .16, .4, [.3,.3,.32], TX.metal); R.box(x, 3.98, z, .46, .08, .28, c.map(v => Math.min(1, v)), 0, 1);
  }
  function fire(x, z, col = [.5,.3,.2]) {
    add(x, z, .8, .8, 1.1); fires.push({ x, z }); lights.push({ x, y:1.8, z, r:9, c:[1.5,.62,.18], fire:1 });
    R.cyl(x, .55, z, .4, .4, 1.1, 10, 1, col, TX.rust); for (const y of [.2,.9]) R.cyl(x, y, z, .43, .43, .07, 10, 1, [.3,.28,.26], TX.metal);
  }
  function barrel(x, z, col = [.3,.45,.2]) { add(x, z, .8, .8, 1.1); R.cyl(x, .55, z, .4, .4, 1.1, 10, 1, col, TX.rust); R.cyl(x, .9, z, .43, .43, .07, 10, 1, [.3,.28,.26], TX.metal); }
  function crate(x, z, s = 1.2, h = 0) { add(x, z, s, s, s + h); R.box(x, s/2 + h, z, s, s, s, [.9,.75,.5], TX.crate); }
  function bags(x, z, turn) {
    add(x, z, turn ? .8 : 3, turn ? 3 : .8, 1); R.push(); R.translate(x, 0, z); if (turn) R.rotY(1.5708);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - (row % 2); i++) R.box(-1.12 + i*.75 + (row % 2)*.37, .13 + row*.25, (rnd()-.5)*.08, .74, .26, .7, [.72,.64,.46], TX.sandbag, 0, { tx:.86, tz:.72 });
    R.pop();
  }
  function car(x, z, turn, col) {
    add(x, z, turn ? 2 : 4.2, turn ? 4.2 : 2, 1.4);
    R.push(); R.translate(x, 0, z); if (turn) R.rotY(Math.PI/2);
    R.box(0, .66, 0, 4, .62, 1.8, col, TX.paint, 0, { tx:.97, tz:.95 }); R.box(-.25, 1.24, 0, 2.3, .56, 1.7, col, TX.paint, 0, { tx:.72, tz:.82 });
    R.box(-.25, 1.22, 0, 2.02, .42, 1.73, [.2,.3,.36], TX.winDark, 0, { tx:.74, tz:.82 });
    for (const s of [-.6,.6]) { R.box(2.01, .76, s, .06, .16, .32, [1,.92,.65], 0, rnd() < .4 ? .9 : 0); R.box(-2.01, .76, s, .06, .14, .3, [.8,.08,.05]); }
    for (const sx of [-1.35,1.35]) for (const sz of [-.9,.9]) { R.cyl(sx, .36, sz, .37, .37, .24, 9, 2, [.12,.12,.12], TX.cloth); R.cyl(sx, .36, sz*1.06, .17, .17, .2, 7, 2, [.6,.6,.62], TX.metal); }
    R.pop();
  }
  function tree(x, z, leafy) {
    add(x, z, .7, .7, 5);
    const h = 3.4 + rnd()*1.6;
    R.cyl(x, h/2, z, .34, .16, h, 6, 1, [.45,.32,.2], TX.wood);
    if (leafy) for (let i = 0; i < 4; i++) { R.push(); R.translate(x, h - .4 + i*.25, z); R.rotY(i*.8 + rnd()); R.panel(0, 0, 0, 4 - i*.6, 2.6, [.55,.75,.5], TX.leaves); R.pop(); }
    else for (let i = 0; i < 5; i++) { R.push(); R.translate(x, 1.8 + i*.35, z); R.rotY(i*2.4); R.rotZ(.7 + rnd()*.5); R.cyl(0, .8, 0, .09, .03, 1.6, 5, 1, [.36,.25,.16], TX.wood); R.pop(); }
  }
  function building(x, z, w, d, h, tex, col) {
    WALL(x, z, w, d, h, tex, col);
    R.box(x, h+.15, z, w+.4, .3, d+.4, [.45,.43,.4], TX.concrete, 0, { rep:2.2 });
    R.box(x, .3, z, w+.16, .6, d+.16, [.4,.4,.4], TX.concrete, 0, { rep:2.2 });
    for (const [a, ww, off] of [[0,w,d/2],[Math.PI,w,d/2],[Math.PI/2,d,w/2],[-Math.PI/2,d,w/2]]) {
      R.push(); R.translate(x, 0, z); R.rotY(a);
      const cols = Math.max(1, Math.floor((ww - 1)/2.2)), x0 = -(cols-1)*1.1;
      for (let y = 3.6; y < h - .6; y += 2.4) for (let i = 0; i < cols; i++) {
        const lit = rnd() < .2, wx = x0 + i*2.2;
        R.box(wx, y - .72, off + .08, 1.3, .14, .18, [.55,.52,.48], TX.concrete);
        if (lit && rnd() < .3) flickers.push({ x, z, a, wx, y, off });
        else R.panel(wx, y, off + .04, 1.1, 1.3, [.9,.9,.88], lit ? TX.winLit : TX.winDark, lit ? .75 : 0);
      }
      for (let i = 0; i < cols; i++) { const wx = x0 + i*2.2, k = rnd();
        if (k < .25) R.panel(wx, 1.2, off + .1, 1.2, 2.3, [.8,.75,.7], TX.door);
        else if (k < .6) R.panel(wx, 1.3, off + .1, 1.8, 2.1, [.7,.72,.74], TX.shutter);
        else if (k < .75) R.panel(wx, 1.6, off + .11, .8, 1, [.9,.9,.85], TX.poster); }
      R.pop();
    }
  }
  function ceiling(col, tex) { R.push(); R.translate(0, 3.8, 0); R.rotX(Math.PI); R.flat(0, 0, 0, 82, 82, col, TX[tex], 3); R.pop(); }
  // loker digambar tiap frame karena bisa dijebol; di luar ruangan bentuknya toilet portabel
  function locker(x, z, a = 0) { info.lockers.push({ x, z, a, hp:3, hit:0, solid:add(x, z, .9, .7, 2.1) }); }
  function drawLocker(l, time) {
    const out = !info.indoor;
    R.push(); R.translate(l.x, 0, l.z); R.rotY(l.a);
    if (l.broken) {
      R.box(-.1, .12, .1, .9, .2, .7, [.3,.4,.45], TX.metal); R.push(); R.translate(.5, .1, .75); R.rotY(.7); R.box(0, 0, 0, .7, .08, 1.5, out ? [.2,.45,.8] : [.55,.7,.75], TX.shutter); R.pop();
      R.box(-.36, .55, -.2, .1, .9, .1, [.4,.55,.6], TX.rust);
    } else {
      if (l.hit > 0) R.translate(Math.sin(time*70)*.05, 0, 0);
      if (out) {
        R.box(0, 1.08, 0, .96, 2.16, .76, [.16,.42,.78], TX.paint); R.box(0, 2.22, 0, 1.08, .14, .88, [.9,.92,.95], TX.paint); R.box(0, 1, .39, .72, 1.8, .04, [.2,.5,.88], TX.shutter);
        R.box(0, 1.66, .42, .34, .18, .02, [1,1,1], 0, .7); R.box(.25, 1.02, .43, .07, .12, .04, [1,.2,.1], 0, .8); R.cyl(.3, 2.45, -.2, .06, .06, .4, 6, 1, [.3,.3,.3], TX.metal);
      } else { R.box(0, 1.05, 0, .9, 2.1, .7, [.4,.55,.6], TX.metal); R.panel(0, 1.05, .36, .7, 1.8, [.55,.7,.75], TX.shutter); R.box(.28, 1.05, .39, .06, .18, .04, [1,.85,.2], 0, .8); }
      for (let i = l.hp; i < 3; i++) R.box(-.18 + i*.22, 1.5 - i*.35, .46, .26, .05, .02, [.05,.03,.03]);
    }
    R.pop();
  }
  function breakLocker(l) { l.broken = true; l.solid.h = .3; }
  function resetLockers() { for (const l of info.lockers) { l.broken = false; l.hp = 3; l.hit = 0; l.solid.h = 2.1; } }

  // ---------- peralatan peta 6.0 ----------
  function shelf(x, z, turn, col) {
    add(x, z, turn ? 1.2 : 6, turn ? 6 : 1.2, 1.9); R.push(); R.translate(x, 0, z); if (turn) R.rotY(Math.PI/2);
    for (const y of [.1,.75,1.4]) { R.box(0, y, 0, 6, .08, 1.2, [.7,.72,.76], TX.metal); for (let i = 0; i < 9; i++) R.box(-2.6 + i*.65, y + .24, (i % 2 - .5)*.4, .36, .4, .34, col[(i + (y*3|0)) % col.length], TX.paint, .12); }
    for (const e of [-2.95,2.95]) R.box(e, .95, 0, .1, 1.9, 1.2, [.5,.52,.58], TX.metal);
    R.pop();
  }
  function desk(x, z, turn) {
    add(x, z, turn ? 1.2 : 2.2, turn ? 2.2 : 1.2, 1); R.push(); R.translate(x, 0, z); if (turn) R.rotY(Math.PI/2);
    R.box(0, .92, 0, 2.2, .1, 1.2, [.62,.46,.3], TX.wood); for (const e of [-1,1]) R.box(e, .45, 0, .1, .9, 1.1, [.45,.34,.24], TX.wood);
    R.box(-.4, 1.3, -.2, .7, .5, .1, [.12,.13,.15], TX.metal); R.box(-.4, 1.3, -.14, .6, .4, .02, [.3,.8,1], 0, .7);
    for (let i = 0; i < 4; i++) R.box(.6, .99 + i*.07, .1 + (i % 2)*.05, .5, .06, .38, [.95,.93,.86], TX.cloth, .1);
    R.pop();
  }
  function tent(x, z, a, b) {
    add(x, z, 5, 5, 3);
    for (let i = 0; i < 8; i++) { const k = i*.7854; R.push(); R.translate(x, 0, z); R.rotY(k); R.box(0, 1.3, 2.35, 1.9, 2.6, .12, i % 2 ? a : b, TX.cloth, .12); R.pop(); }
    for (let i = 0; i < 6; i++) R.cyl(x, 2.75 + i*.36, z, 3 - i*.5, 2.5 - i*.5, .36, 8, 1, i % 2 ? a : b, TX.cloth);
    R.box(x, 5.2, z, .1, .8, .1, [.8,.8,.8], TX.metal); R.box(x + .35, 5.42, z, .6, .34, .04, a, TX.cloth, .4);
  }
  function balloons(x, z) {
    add(x, z, .3, .3, 2); R.box(x, 1.2, z, .08, 2.4, .08, [.8,.8,.8], TX.metal);
    [[0,2.9,0,[1,.15,.2]],[.35,2.6,.1,[.2,.7,1]],[-.32,2.55,-.1,[1,.85,.1]]].forEach(([a,y,b,c]) => R.cyl(x + a, y, z + b, .22, .16, .44, 8, 1, c, 0, .35));
  }
  function screens(x, z, a, n) {
    R.push(); R.translate(x, 0, z); R.rotY(a);
    for (let i = 0; i < n; i++) { const dx = (i - (n-1)/2)*1.5; R.box(dx, 2.3, 0, 1.36, .9, .1, [.1,.1,.12], TX.metal); R.box(dx, 2.3, .06, 1.2, .76, .02, i % 3 === 0 ? [.3,.7,1] : i % 3 === 1 ? [1,.3,.3] : [.8,.8,.8], TX.shutter, .7); }
    R.pop();
  }

  // ---------- pernak-pernik ----------
  function burncar(x, z, turn) {
    car(x, z, turn, [.16,.13,.11]);
    fires.push({ x:x + (turn ? 0 : 1), z:z + (turn ? 1 : 0) }); lights.push({ x, y:2.2, z, r:10, c:[1.6,.6,.15], fire:1 });
    for (let i = 0; i < 6; i++) R.flat(x + (rnd()-.5)*5, .04 + i*.001, z + (rnd()-.5)*5, .8, .8, [.16,.14,.12], TX.dirt);
  }
  function body(x, z) {
    const c = [[.3,.35,.5],[.5,.2,.16],[.55,.55,.5],[.25,.3,.2]][rnd()*4|0];
    R.flat(x, .025, z, 1.6 + rnd(), 1.6 + rnd(), [.8,.7,.7], TX.blood);
    R.push(); R.translate(x, .14, z); R.rotY(rnd()*6); R.box(0, 0, 0, .46, .24, .7, c, TX.torn); R.box(.05, 0, .55, .26, .22, .26, [.66,.6,.5], TX.flesh);
    for (const s of [-1,1]) { R.box(s*.15, -.03, -.65, .17, .16, .7, c, TX.cloth); R.box(s*.42, -.05, .2 + rnd()*.2, .45, .1, .12, [.66,.6,.5], TX.flesh); } R.pop();
  }
  function ambulance(x, z) {
    add(x, z, 5, 2.4, 2.6); R.box(x - .4, 1.45, z, 3.6, 2, 2.2, [.92,.92,.9], TX.paint); R.box(x + 2, 1.05, z, 1.2, 1.3, 2.1, [.92,.92,.9], TX.paint); R.box(x + 2.3, 1.45, z, .7, .55, 2.14, [.2,.3,.36], TX.winDark);
    for (const s of [-1.12,1.12]) { R.box(x - .4, 1.55, z + s, .9, .24, .02, [1,.08,.08], 0, .6); R.box(x - .4, 1.55, z + s, .24, .9, .02, [1,.08,.08], 0, .6); }
    for (const sx of [-1.6,1.8]) for (const s of [-1.1,1.1]) R.cyl(x + sx, .42, z + s, .42, .42, .26, 9, 2, [.1,.1,.1], TX.cloth);
    R.box(x + 1.2, 2.56, z, .5, .18, 1.2, [1,.1,.1], 0, 1); fires.push({ x:x - 2.6, z }); lights.push({ x:x - 2.5, y:2, z, r:9, c:[1.5,.6,.15], fire:1 });
  }
  // jangan taruh barang di depan pintu atau tempat orang berdiri
  const clear = (x, z, d) => [info.door, info.exit, info.meet && { x:info.meet[0], z:info.meet[1] }, ...(info.folk || []).map(f => ({ x:f[0], z:f[1] }))].every(q => !q || Math.hypot(x - q.x, z - q.z) > d);
  const open_ = (x, z, r) => !blocked(x, z, r) && clear(x, z, 3 + r) && Math.hypot(x - info.start[0], z - info.start[1]) > 6 && Math.hypot(x, z) > 6;
  function scatter(n, r, fn) { for (let i = 0, made = 0; i < n*12 && made < n; i++) { const x = (rnd()-.5)*70, z = (rnd()-.5)*70; if (open_(x, z, r)) { fn(x, z); made++; } } }
  function decorate(name) {
    if (name === 'ruang' || name === 'kabin') return;
    scatter(info.indoor ? 4 : 5, .5, body);
    scatter(info.indoor ? 25 : 35, .2, (x, z) => { R.push(); R.translate(x, .03, z); R.rotY(rnd()*6); R.box(0, 0, 0, .25 + rnd()*.3, .03 + rnd()*.05, .18 + rnd()*.2, [.75,.72,.64], TX.concrete); R.pop(); });
    if (!info.indoor) {
      if (name !== 'hutan' && name !== 'jatuh') scatter(4, 3, (x, z) => burncar(x, z, rnd() < .5 ? 1 : 0));
      if (name === 'kota') { if (open_(-6, -16, 2)) ambulance(-6, -16);
        for (const [x,z] of [[-14,4],[15,7],[2,-22]]) { R.box(x, 2.4, z, .14, 4.8, .14, [.3,.3,.32], TX.metal); R.box(x, 4.3, z, 2.2, .8, .1, [.2,.35,.6], TX.sign, .25); } }
      scatter(8, .8, (x, z) => barrel(x, z, rnd() < .3 ? [.6,.2,.12] : [.3,.45,.2]));
      scatter(8, 1, (x, z) => { for (let i = 0; i < 3; i++) R.cyl(x + rnd()*.3, .13 + i*.22, z + rnd()*.3, .42, .42, .2, 10, 1, [.12,.12,.12], TX.cloth); add(x, z, .8, .8, .7); });
      scatter(12, .5, (x, z) => { R.push(); R.translate(x, .2, z); R.rotY(rnd()*6); R.box(0, 0, 0, .7, .4, .45, [[.5,.14,.1],[.2,.3,.45],[.4,.3,.2]][rnd()*3|0], TX.cloth); R.box(0, .24, 0, .2, .06, .06, [.15,.12,.1]); R.pop(); });
      scatter(3, 3, (x, z) => fire(x, z));
    } else {
      scatter(14, .5, (x, z) => { R.push(); R.translate(x, .26, z); R.rotY(rnd()*6); R.rotZ(1.57); R.box(0, 0, 0, .06, .5, .5, [.5,.36,.22], TX.wood); R.box(.3, -.2, 0, .55, .06, .5, [.5,.36,.22], TX.wood); R.pop(); });
      scatter(8, .8, (x, z) => { add(x, z, .7, .7, .9); R.box(x, .5, z, .7, .1, .7, [.6,.66,.7], TX.metal); for (const s of [-.4,.4]) R.cyl(x + s, .4, z, .4, .4, .07, 10, 0, [.14,.14,.14], TX.cloth); R.box(x, .9, z - .32, .7, .8, .08, [.6,.66,.7], TX.metal); });
    }
  }

  // ---------- daftar peta ----------
  const MAPS = {
    mall: { name:['Mal Diskon Abadi','Forever Sale Mall'], start:[0,33,0], indoor:1, meet:[-6,22], folk:[[8,24]], build() {
      ground([.78,.74,.7], 'tile', 2); border('plaster', [.75,.66,.72], 3.8); ceiling([.34,.3,.34], 'plaster');
      const goods = [[1,.2,.3],[.2,.6,1],[1,.8,.1],[.3,.85,.4],[.8,.4,1]];
      for (const x of [-28,-18,18,28]) for (const z of [-20,-4,12]) shelf(x, z, 1, goods);
      for (const x of [-8,8]) for (const z of [-22,10]) shelf(x, z, 0, goods);
      add(0, -4, 7, 7, .8); R.cyl(0, .4, -4, 3.6, 3.6, .8, 14, 1, [.8,.8,.82], TX.concrete); R.flat(0, .82, -4, 6, 6, [.4,.7,1], TX.water, 2); R.cyl(0, 1.7, -4, .5, .3, 2, 8, 1, [.85,.85,.86], TX.concrete);
      for (const [x,z] of [[-15,-37.9],[15,-37.9],[0,-37.9]]) { R.panel(x, 2.6, z + .1, 7, 1.75, [1,1,1], TX.sale, .7); }
      for (const [x,z] of [[-23,25],[23,25],[-33,-33],[33,-33]]) { add(x, z, 4, 2, 1.1); R.box(x, .55, z, 4, 1.1, 2, [.5,.3,.4], TX.wood); R.box(x + 1, 1.3, z, .6, .4, .5, [.2,.2,.24], TX.metal); }
      for (const [x,z] of [[-11,2],[11,-10],[-4,16],[22,4]]) { add(x, z, .6, .6, 1.7); R.cyl(x, .5, z, .06, .06, 1, 5, 1, [.3,.3,.3], TX.metal); R.box(x, 1.25, z, .44, .6, .24, goods[(x + 40) % 5 | 0], TX.cloth); R.cyl(x, 1.72, z, .14, .1, .28, 8, 1, [.95,.85,.75], TX.cloth); }
      for (const x of [-24,0,24]) for (const z of [-28,-8,12,30]) lights.push({ x, y:3.2, z, r:12, c: (x + z) % 3 ? [1,.85,.7] : [1,.4,.7] });
      locker(-37, -10, 1.5708); locker(37, -10, -1.5708); locker(-37, 14, 1.5708); locker(37, 14, -1.5708);
      blood(30);
    } },
    funfair: { name:['Taman Hiburan Senyum Wajib','Mandatory Fun Park'], start:[0,33,0], meet:[-7,23], folk:[[9,25]], build() {
      ground([.52,.6,.36], 'grass'); border('leaves', [.3,.42,.3], 6);
      R.flat(0, .012, 6, 8, 56, [.7,.62,.5], TX.dirt, 3); R.flat(0, .016, -4, 56, 8, [.7,.62,.5], TX.dirt, 3);
      for (const [x,z,a,b] of [[-20,18,[.9,.1,.15],[.95,.95,.9]],[21,17,[.15,.4,.9],[1,.85,.2]],[-24,-22,[.7,.2,.8],[.95,.95,.9]],[24,-20,[.95,.5,.1],[.2,.7,.5]]]) tent(x, z, a, b);
      // bianglala
      add(-8, -31, 1.4, 1.4, 6); add(8, -31, 1.4, 1.4, 6); for (const x of [-4,4]) { R.push(); R.translate(x, 6, -31); R.rotZ(x > 0 ? .5 : -.5); R.box(0, -3, 0, .4, 7, .4, [.8,.8,.85], TX.metal); R.pop(); }
      for (let i = 0; i < 16; i++) { const a = i*.3927; R.push(); R.translate(Math.cos(a)*8, 9.5 + Math.sin(a)*8, -31); R.rotZ(a); R.box(0, 0, 0, .2, 3.2, .2, [.9,.2,.3], TX.metal, .25); R.pop(); if (i % 2 === 0) R.box(Math.cos(a)*8, 8.9 + Math.sin(a)*8, -31, 1.1, .8, 1, i % 4 ? [1,.85,.2] : [.2,.7,1], TX.paint, .35); }
      for (let i = 0; i < 8; i++) { R.push(); R.translate(0, 9.5, -31); R.rotZ(i*.7854); R.box(4, 0, 0, 8, .1, .1, [.8,.8,.85], TX.metal); R.pop(); }
      // komidi putar
      add(0, -4, 7, 7, .5); R.cyl(0, .25, -4, 3.7, 3.7, .5, 14, 1, [.85,.3,.4], TX.paint); R.cyl(0, 4.1, -4, 4.2, .3, 1.4, 14, 1, [1,.8,.2], TX.cloth); R.cyl(0, 2, -4, .4, .4, 3.4, 8, 1, [.9,.9,.95], TX.metal);
      for (let i = 0; i < 6; i++) { const a = i*1.047, x = Math.cos(a)*2.7, z = -4 + Math.sin(a)*2.7; R.cyl(x, 2, z, .05, .05, 3.2, 5, 1, [1,.85,.4], TX.metal, .3); R.push(); R.translate(x, 1.35, z); R.rotY(-a); R.box(0, 0, 0, .35, .5, 1, [.95,.95,.95], TX.paint); R.box(0, .42, .42, .26, .5, .3, [.95,.95,.95], TX.paint); R.pop(); }
      for (const [x,z] of [[-6,14],[6,14],[-13,-10],[13,2],[-6,-18],[7,-18],[-30,4],[30,6]]) balloons(x, z);
      for (let z = -20; z <= 30; z += 10) for (const x of [-5,5]) { lights.push({ x, y:3.4, z, r:8, c: [[1,.3,.3],[.3,.7,1],[1,.85,.2]][(z + 40)/10 % 3 | 0] }); R.box(x, 3.4, z, .22, .22, .22, [1,.9,.5], 0, 1); R.box(x, 1.7, z, .1, 3.4, .1, [.3,.3,.32], TX.metal); add(x, z, .2, .2, 3); }
      for (const [x,z] of [[-11,30],[12,8],[-30,-6]]) { add(x, z, 2.4, 2, 2.4); R.box(x, .9, z, 2.4, 1.8, 2, [.9,.2,.25], TX.planks); R.box(x, 2.2, z, 2.8, .5, 2.4, [1,.95,.85], TX.cloth, 0, { tx:.7, tz:.7 }); }
      R.panel(0, 4.4, 37.9, 9, 2.25, [1,1,1], TX.fun, .6);
      blood(25);
    } },
    tv: { name:['Stasiun TV Kebenaran Resmi','Official Truth TV'], start:[0,33,0], indoor:1, meet:[6,23], folk:[[-9,24]], build() {
      ground([.36,.34,.42], 'tile', 2); border('metal', [.34,.32,.46], 3.8); ceiling([.2,.19,.26], 'metal');
      for (const at of [-19,19]) for (const [a,b] of [[-38,-22],[-12,8],[18,36]]) WALL(at, (a+b)/2, 1, b-a, 3.8, 'plaster', [.5,.45,.62]);
      add(0, -30, 14, 7, .35); R.box(0, .17, -30, 14, .35, 7, [.5,.2,.25], TX.planks);
      add(0, -30, 6, 1.6, 1.3); R.box(0, .8, -30, 6, 1, 1.6, [.2,.25,.5], TX.paint); R.box(0, 1.34, -30, 6.4, .1, 1.9, [.85,.85,.9], TX.metal); R.box(0, .8, -29.18, 2.4, .5, .02, [1,.2,.2], 0, .8);
      R.box(0, 2.2, -37.8, 12, 2.8, .1, [.15,.9,.3], 0, .55); R.panel(0, 3.35, -37.6, 4, 1, [1,1,1], TX.onair, .9);
      screens(-28, -37.8, 0, 6); screens(28, -37.8, 0, 6); screens(-37.8, 6, 1.5708, 7); screens(37.8, 6, -1.5708, 7);
      for (const [x,z] of [[-7,-20],[7,-20],[0,-16]]) { add(x, z, 1, 1, 1.8); R.box(x, .8, z, .1, 1.6, .1, [.2,.2,.22], TX.metal); R.box(x, 1.7, z, .5, .45, .9, [.16,.16,.18], TX.metal); R.cyl(x, 1.7, z - .6, .16, .2, .3, 8, 2, [.1,.1,.1], TX.metal); R.box(x, 2.02, z, .1, .1, .1, [1,.1,.1], 0, 1); }
      for (const [x,z] of [[-29,-22],[-29,-6],[29,-22],[29,-6],[-29,20],[29,20],[-8,4],[8,4]]) desk(x, z, x > 0 ? 1 : 0);
      for (const x of [-28,0,28]) for (const z of [-30,-8,14,30]) lights.push({ x, y:3.1, z, r:12, c: z < -20 ? [1.1,.9,.8] : x ? [.4,.5,1] : [.9,.4,.6] });
      locker(-37, -28, 1.5708); locker(37, -28, -1.5708); locker(-10, 30, Math.PI); locker(14, -4, 0);
      blood(25);
    } },
    office: { name:['Kementerian Berkas','Ministry of Paperwork'], start:[0,34,0], indoor:1, meet:[-7,24], folk:[[9,26]], build() {
      ground([.62,.58,.5], 'tile', 2); border('plaster', [.62,.6,.46], 3.8); ceiling([.34,.33,.26], 'plaster');
      for (const x of [-28,-16,16,28]) for (const z of [-24,-10,4,18]) { desk(x, z, 0); WALL(x, z - 1.4, 4.4, .2, 1.4, 'camo', [.55,.58,.5]); }
      for (let z = -30; z <= 24; z += 6) for (const x of [-37.4,37.4]) { add(x, z, 1.2, 2.4, 2.4); R.box(x, 1.2, z, 1.2, 2.4, 2.4, [.5,.55,.5], TX.metal); for (let k = 0; k < 4; k++) R.box(x - Math.sign(x)*.62, .35 + k*.58, z, .04, .1, .7, [.9,.8,.3], 0, .5); }
      add(0, -31, 10, 2, 1.4); R.box(0, .7, -31, 10, 1.4, 2, [.45,.3,.2], TX.wood); R.panel(0, 2.7, -37.9, 8, 2, [1,1,1], TX.form, .7);
      add(7, -20, 2.6, 2.6, 2); R.cyl(7, .25, -20, 1.4, 1.4, .5, 12, 1, [.75,.1,.1], TX.paint); R.cyl(7, .9, -20, .55, .55, .9, 10, 1, [.5,.3,.18], TX.wood); R.cyl(7, 1.7, -20, .9, .7, .7, 10, 1, [.5,.3,.18], TX.wood);
      for (let z = 0; z <= 18; z += 4.5) for (const x of [-3.2,3.2]) { add(x, z, .2, .2, 1); R.cyl(x, .5, z, .07, .07, 1, 6, 1, [1,.8,.3], TX.metal); R.box(x, .92, z + 2.2, .06, .1, 4.4, [.8,.1,.12], TX.cloth, .2); }
      for (let i = 0; i < 60; i++) R.flat((rnd()-.5)*72, .02 + i*.0001, (rnd()-.5)*72, .6, .8, [.95,.93,.85], TX.white);
      for (const x of [-22,0,22]) for (const z of [-28,-8,12,30]) lights.push({ x, y:3.2, z, r:12, c: (x*z) % 5 ? [.9,1,.75] : [.7,.8,.6] });
      locker(-22, -34, 0); locker(22, -34, 0); locker(-22, 30, Math.PI); locker(22, 30, Math.PI);
      blood(20);
    } },
    ruang: { name:['Di Dalam','Inside'], start:[0,5,0], indoor:1, door:{ x:0, z:8.36, a:Math.PI }, build() {
      ground([.66,.52,.38], 'planks', 2); ceiling([.3,.25,.2], 'planks');
      for (const [x,z,w,d] of [[0,-9,19,1],[0,9,19,1],[-9,0,1,17],[9,0,1,17]]) WALL(x, z, w, d, 3.8, 'plaster', [.7,.64,.5]);
      for (const x of [-7.6,7.6]) for (const z of [-6,-1,4]) { add(x, z, 1.2, 3, 2.4); R.box(x, 1.2, z, 1.2, 2.4, 3, [.5,.34,.2], TX.wood); for (let k = 0; k < 9; k++) R.box(x - Math.sign(x)*.62, .5 + (k/3|0)*.75, z - 1 + (k % 3), .1, .4, .3, [[.8,.2,.1],[.2,.6,.7],[.9,.8,.4]][k % 3], TX.paint, .2); }
      add(3.5, -5, 2.4, 1.3, 1); R.box(3.5, .9, -5, 2.4, .12, 1.3, [.6,.42,.25], TX.wood); for (const x of [-1.1,1.1]) for (const z of [-.55,.55]) R.box(3.5 + x, .45, -5 + z, .1, .9, .1, [.4,.3,.2], TX.wood);
      R.box(3.1, 1.15, -5, .5, .36, .4, [.2,.25,.2], TX.metal); R.box(3.1, 1.2, -4.79, .3, .14, .01, [.3,1,.4], 0, .9); R.cyl(4.2, 1.1, -4.8, .1, .1, .22, 8, 1, [.9,.9,.85], 0, .5);
      add(-4, -6.6, 2.4, 3, .7); R.box(-4, .45, -6.6, 2.4, .3, 3, [.6,.6,.55], TX.cloth); R.box(-4, .7, -7.7, 1.6, .2, .6, [.9,.9,.85], TX.cloth);
      R.panel(-3, 2, -8.45, 1.2, 1.4, [1,1,1], TX.poster); R.panel(2, 2.1, -8.45, 1.6, 1.1, [1,1,1], TX.winDark);
      lights.push({ x:0, y:3, z:-2, r:12, c:[1.2,.85,.5] }, { x:4, y:2, z:-4, r:5, c:[1.4,.9,.4] }); R.box(0, 3.7, -2, .8, .1, .8, [1,.85,.55], 0, 1);
      doorway(info.door);
      blood(8);
    } },
    kabin: { name:['Kabin Helikopter','Helicopter Cabin'], start:[0,2,0], indoor:1, build() {
      ground([.3,.34,.32], 'metal', 1);
      for (const x of [-2.4,2.4]) { WALL(x, 0, .3, 12, 1.1, 'camo', [.36,.44,.3]); R.box(x, 2.9, 0, .3, .8, 12, [.36,.44,.3], TX.camo); for (let z = -6; z <= 6; z += 2) R.box(x, 1.9, z, .34, 1.6, .24, [.3,.36,.26], TX.metal); R.box(x*.8, .42, 0, .7, .12, 9, [.3,.24,.18], TX.cloth); }
      WALL(0, -6, 5, .4, 3.2, 'camo', [.3,.36,.26]); R.panel(0, 2, -5.75, 3, 1.2, [.5,.6,.7], TX.winDark); R.box(0, 3.35, 0, 5.1, .2, 12, [.25,.3,.22], TX.metal);
      for (const z of [-3,1]) { R.box(0, 3.2, z, .3, .06, .3, [1,.2,.1], 0, 1); lights.push({ x:0, y:2.6, z, r:6, c:[1,.3,.2] }); }
    } },
    kota: { name:['Distrik Kalamaya','Kalamaya District'], start:[0,8,0], door:{ x:-12, z:-4.34, a:0 }, folk:[[-3,16],[8,22]], build() {
      ground([.62,.62,.64], 'asphalt');
      const B = [[-24,-24,12,10,9,'brick',[.8,.7,.66]],[0,-28,14,7,7,'concrete',[.6,.68,.72]],[25,-23,10,12,11,'plaster',[.7,.66,.54]],[-29,2,8,14,6,'plaster',[.5,.68,.52]],
        [29,4,8,12,8,'brick',[.66,.58,.68]],[-22,25,14,9,7,'concrete',[.74,.7,.62]],[22,26,12,10,10,'plaster',[.56,.58,.72]],[-12,-7,6,5,4,'planks',[.8,.72,.6]],[13,-9,5,7,5,'brick',[.7,.76,.78]]];
      for (const [x,z,w,d] of B) R.flat(x, .012, z, w+3, d+3, [.66,.64,.6], TX.paving, 1.5);
      for (let k = -36; k < 38; k += 5) R.flat(0, .02, k, .22, 2.2, [.75,.62,.16]);
      for (const b of B) building(...b);
      doorway(info.door, 'pharmacy'); R.box(-9.6, 3, -4.4, .9, .28, .08, [.2,1,.4], 0, .9); R.box(-9.6, 3, -4.4, .28, .9, .08, [.2,1,.4], 0, .9); lights.push({ x:-12, y:3, z:-3, r:8, c:[.5,1.1,.7] });
      for (const c of [[-6,12,0,[.6,.12,.08]],[9,10,1,[.2,.32,.5]],[17,-1,0,[.62,.6,.55]],[-18,-13,1,[.6,.5,.1]],[5,-17,0,[.2,.42,.28]],[-10,31,1,[.5,.14,.1]],[33,-10,0,[.34,.36,.4]],[-33,-15,1,[.55,.55,.5]]]) car(...c);
      border();
      for (const [x,z] of [[-4,-12],[4,-12],[-16,8],[16,14],[0,20]]) bags(x, z);
      for (const [x,z] of [[-8,-19],[9,-19],[-19,-3],[21,-6],[-12,18],[11,19],[-4,34],[36,18],[-36,18]]) lamp(x, z);
      for (const [x,z] of [[-9,5],[11,3],[-21,12],[20,16],[2,-20],[-30,-8],[30,-32]]) fire(x, z);
      for (const [x,z] of [[-36,-36],[36,35],[-36,8],[-14,36]]) tree(x, z);
      blood(70);
      R.flat(0, .035, 0, 7.6, 7.6, [.95,.95,.95], TX.hazard, 1.9); R.flat(0, .045, 0, 6.6, 6.6, [.34,.34,.37], TX.concrete, 2.2);
    } },
    hutan: { name:['Hutan Lindung Varuna','Varuna Forest'], start:[0,32,0], door:{ x:-20, z:-3.34, a:0 }, build() {
      ground([.5,.55,.4], 'grass'); border('leaves', [.3,.42,.3], 7);
      for (let z = -36; z <= 36; z += 2.5) R.flat(Math.sin(z*.09)*9, .02 + z*.00005, z, 4.5, 2.7, [.6,.5,.38], TX.dirt);
      for (let i = 0; i < 150; i++) { const x = (rnd()-.5)*76, z = (rnd()-.5)*76; if (Math.abs(x - Math.sin(z*.09)*9) < 4.5 || Math.hypot(x, z) < 8 || Math.hypot(x + 20, z + 3) < 7 || blocked(x, z, 1.2)) continue; tree(x, z, rnd() < .65); }
      for (const [x,z,w,d] of [[-20,-6,7,5],[22,12,6,6]]) { WALL(x, z, w, d, 3, 'planks', [.6,.45,.3]); R.box(x, 3.7, z, w+1, 1.4, d+1, [.45,.3,.2], TX.thatch, 0, { tz:.1 }); if (x > 0) R.panel(x, 1.1, z + d/2 + .05, 1.2, 2.2, [.8,.7,.6], TX.door); }
      doorway(info.door, 'ranger', 2.3, 1.9, 1.9); lamp(-23.2, -2.6, [1.2,.85,.45], 9);
      for (let i = 0; i < 40; i++) { const x = (rnd()-.5)*72, z = (rnd()-.5)*72; R.push(); R.translate(x, .2, z); R.rotY(rnd()*6); R.box(0, 0, 0, .5+rnd(), .4+rnd()*.3, .5+rnd(), [.55,.56,.54], TX.concrete, 0, { tx:.5, tz:.6 }); R.pop(); }
      for (const [x,z] of [[-8,8],[10,-12],[-14,-26],[14,28]]) fire(x, z);
      blood(30);
    } },
    rs: { name:['Rumah Sakit Harapan','Hope Hospital'], start:[-30,30,0], indoor:1, door:{ x:-.62, z:-3.5, a:-Math.PI/2 }, exit:{ x:30, z:-39.86, a:0 }, build() {
      ground([.8,.86,.84], 'tile', 2); border('plaster', [.7,.8,.76], 3.8); ceiling([.45,.48,.47], 'tile');
      for (const at of [-20,0,20]) for (let s = -40; s < 40; s += 20) {
        for (const [a, b] of [[s, s+7],[s+13, s+20]]) { WALL(at, (a+b)/2, 1, b-a, 3.8, 'plaster', [.72,.84,.8]); WALL((a+b)/2, at, b-a, 1, 3.8, 'plaster', [.72,.84,.8]); }
      }
      for (let i = -30; i <= 30; i += 20) for (let j = -30; j <= 30; j += 20) {
        lights.push({ x:i, y:3.4, z:j, r:12, c: rnd() < .25 ? [.9,.15,.1] : [.55,.75,.7] }); R.box(i, 3.74, j, 1.6, .06, .5, [.8,1,.95], 0, rnd() < .6 ? 1 : .15);
        for (const s of [-1,1]) if (rnd() < .65) { const x = i + s*6, z = j - 5 + rnd()*3; add(x, z, 1.2, 2.4, .9); R.box(x, .55, z, 1.2, .2, 2.4, [.85,.9,.95], TX.cloth); R.box(x, .3, z, 1, .3, 2.1, [.5,.55,.6], TX.metal); R.box(x, .72, z - .9, .8, .16, .4, [1,1,1], TX.cloth); R.flat(x, .67, z + .2, .8, .8, [.8,.7,.7], TX.blood); }
        if ((i + j) % 40 === 0) locker(i + 8, j + 8, Math.PI);
      }
      doorway(info.door, 'records'); doorway(info.exit, 'exit');
      for (let k = 0; k < 5; k++) R.box(32.2 + k*.45, .12 + k*.22, -39.4, .45, .24 + k*.44, 1.1, [.6,.62,.64], TX.concrete);
      lights.push({ x:30, y:3, z:-38, r:8, c:[.3,1.2,.5] });
      blood(60);
    } },
    pelabuhan: { name:['Pelabuhan Utara','North Harbor'], start:[0,30,0], folk:[[-5,23],[5,26]], build() {
      ground([.62,.63,.66], 'concrete'); border('container', [.3,.35,.4], 4);
      R.flat(-36, .03, 0, 8, 80, [.35,.55,.65], TX.water, 3); for (let z = -36; z < 40; z += 6) WALL(-31.5, z, .6, .6, 1, 'rust', [.5,.45,.4]);
      const cols = [[.7,.2,.15],[.15,.35,.6],[.2,.5,.3],[.75,.55,.15],[.5,.5,.55]];
      for (const x of [-22,-10,10,22]) for (let z = -30; z <= 18; z += 12) { if (rnd() < .2) continue;
        const c = cols[rnd()*5|0]; WALL(x, z, 3, 8, 2.8, 'container', c); if (rnd() < .4) R.box(x + .2, 4.2, z, 3, 2.8, 8, cols[rnd()*5|0], TX.container, 0, { rep:2.8 }); }
      for (const [x,z] of [[-3,-20],[3,-4],[-16,24],[16,6],[30,20],[-27,-2]]) crate(x, z, 1.4);
      for (const x of [-18,18]) { WALL(x, -36, 1, 1, 12, 'hazard', [.9,.8,.3]); } R.box(0, 12.4, -36, 40, 1, 1.4, [.9,.65,.15], TX.rust, 0, { rep:3 }); R.cyl(5, 9.5, -36, .08, .08, 5, 5, 1, [.3,.3,.3], TX.metal); R.box(5, 6.6, -36, 3, 1.4, 1.4, [.2,.4,.6], TX.container);
      for (const [x,z] of [[-16,30],[16,30],[-16,-14],[16,-14],[0,6],[30,-28]]) lamp(x, z, [.9,.95,1.1], 12);
      for (const [x,z] of [[6,22],[-5,-30],[31,4]]) fire(x, z);
      blood(35);
    } },
    sewer: { name:['Gorong-gorong Bawah Kota','Undercity Sewers'], start:[-36,36,0], indoor:1, exit:{ x:28, z:-39.86, a:0 }, build() {
      ground([.42,.5,.38], 'brick', 2); border('brick', [.45,.52,.4], 3.8); ceiling([.25,.28,.22], 'brick');
      // labirin: pohon rentang acak + beberapa jalan pintas, selalu tersambung
      const n = 10, seen = new Set([90]), stack = [90], open = new Set(), k = (a,b) => Math.min(a,b) + ':' + Math.max(a,b);
      const nb = c => [c%n ? c-1 : -1, c%n < n-1 ? c+1 : -1, c-n, c+n < n*n ? c+n : -1].filter(v => v >= 0);
      while (stack.length) { const c = stack[stack.length-1], free = nb(c).filter(v => !seen.has(v));
        if (!free.length) { stack.pop(); continue; } const v = free[rnd()*free.length|0]; seen.add(v); open.add(k(c,v)); stack.push(v); }
      for (let c = 0; c < n*n; c++) for (const [v, vertical] of [[c%n < n-1 ? c+1 : -1, 1],[c+n < n*n ? c+n : -1, 0]]) {
        if (v < 0 || open.has(k(c,v)) || rnd() < .38) continue;
        const x = -36 + (c%n)*8, z = -36 + (c/n|0)*8;
        if (vertical) WALL(x+4, z, 1, 9, 3.8, 'brick', [.52,.58,.45]); else WALL(x, z+4, 9, 1, 3.8, 'brick', [.52,.58,.45]);
      }
      for (let i = -28; i <= 28; i += 16) for (let j = -28; j <= 28; j += 16) { lights.push({ x:i, y:3, z:j, r:11, c: rnd() < .4 ? [.9,.5,.15] : [.25,.7,.35] }); R.box(i, 3.72, j, .5, .1, .5, [.6,1,.5], 0, 1); }
      for (let i = 0; i < 46; i++) R.flat((rnd()-.5)*74, .02 + i*.0001, (rnd()-.5)*74, 2+rnd()*4, 2+rnd()*4, [.3,.55,.35], TX.water, 2);
      for (let z = -36; z <= 36; z += 24) locker(-36 + 3, z + 3);
      for (const x of [27.55, 28.45]) R.box(x, 1.9, -39.82, .09, 3.8, .09, [.8,.75,.3], TX.rust);
      for (let y = .3; y < 3.7; y += .38) R.box(28, y, -39.82, .9, .07, .07, [.8,.75,.3], TX.rust);
      R.box(28, 3.76, -39.3, 1.3, .06, 1.2, [.85,.95,1], 0, 1); R.panel(29.8, 2.2, -39.95, 1.8, .45, [1,1,1], TX.exit, .7); lights.push({ x:28, y:3, z:-38.6, r:9, c:[.9,1,1.2] });
      blood(30);
    } },
    desa: { name:['Desa Sagara','Sagara Village'], start:[0,30,0], meet:[-5,20], folk:[[-11,19],[8,18]], build() {
      ground([.62,.56,.4], 'dirt'); border('leaves', [.35,.5,.3], 6);
      for (const [x,z] of [[-28,16],[28,16],[-28,-4],[28,-4]]) { R.flat(x, .03, z, 14, 14, [.55,.75,.4], TX.grass, 2); }
      for (const [x,z,w,d] of [[-16,14,7,6],[16,14,6,6],[-18,-8,8,6],[18,-10,7,7],[-6,-24,7,6],[11,-28,8,5],[-30,-28,6,6],[30,-27,6,7]]) {
        WALL(x, z, w, d, 2.8, 'planks', [.75,.56,.36]); R.box(x, 3.6, z, w+1.4, 1.7, d+1.4, [.8,.66,.4], TX.thatch, 0, { tx:.35, tz:.08 });
        R.panel(x - 1, 1.1, z + d/2 + .05, 1.1, 2.1, [.8,.7,.6], TX.door); R.panel(x + 1.6, 1.6, z + d/2 + .05, 1, 1, [1,1,1], TX.winDark);
      }
      add(0, -6, 2.4, 2.4, 1); R.cyl(0, .5, -6, 1.3, 1.3, 1, 12, 1, [.6,.6,.58], TX.brick); for (const x of [-1.1,1.1]) R.cyl(x, 1.8, -6, .08, .08, 2, 6, 1, [.5,.36,.2], TX.wood); R.box(0, 2.9, -6, 3, .6, 2, [.6,.45,.25], TX.thatch, 0, { tz:.1 });
      for (let i = -36; i <= 36; i += 3) if (Math.abs(i) > 5) R.cyl(i, .5, 24, .08, .08, 1, 5, 1, [.55,.4,.24], TX.wood);
      for (const [x,z] of [[-36,30],[36,30],[-34,6],[34,-14],[-12,-34],[2,-36],[-10,28],[12,27]]) tree(x, z, true);
      for (const [x,z] of [[-8,4],[9,-4],[-4,-18],[22,4]]) fire(x, z);
      for (const [x,z] of [[-9,14],[8,16],[-10,-12],[13,-18]]) crate(x, z, 1);
      blood(25);
    } },
    pangkalan: { name:['Pangkalan Militer Varuna','Varuna Military Base'], start:[0,32,0], meet:[4,15], door:{ x:22, z:-27.86, a:0 }, build() {
      ground([.56,.54,.46], 'concrete'); border('concrete', [.45,.46,.38], 5);
      for (let i = -36; i <= 36; i += 8) for (const [x,z,a] of [[i,-37.5,0],[-37.5,i,1.5708],[37.5,i,1.5708]]) { R.push(); R.translate(x, 0, z); R.rotY(a); R.panel(0, 2, 0, 8, 4, [1,1,1], TX.fence); R.pop(); }
      for (const [x,z] of [[-24,-18],[24,-18],[-24,10],[24,10]]) { WALL(x, z, 12, 7, 3.6, 'container', [.42,.5,.3]); R.box(x, 3.9, z, 12.6, .6, 7.6, [.3,.36,.22], TX.roof); for (const dx of [-3.5,0,3.5]) R.panel(x+dx, 1.9, z + 3.56, 1.6, 1.2, [1,1,1], dx ? TX.winDark : TX.door); }
      for (const [x,z] of [[-32,30],[32,30],[-32,-32],[32,-32]]) { WALL(x, z, 2, 2, 5, 'planks', [.55,.5,.35]); R.box(x, 6, z, 3.4, 1.8, 3.4, [.45,.5,.32], TX.camo); R.box(x, 7.2, z, 4, .3, 4, [.3,.3,.25], TX.roof); R.box(x, 6.2, z + 1.75, .8, .5, .1, [1,.95,.7], 0, 1); lights.push({ x, y:5, z:z+2, r:14, c:[.9,.9,.7] }); }
      for (const [x,z] of [[-8,-20],[9,6]]) { add(x, z, 3.6, 5.6, 2.2); R.box(x, .6, z, 3.6, 1, 5.6, [.3,.36,.22], TX.camo); R.box(x, 1.5, z, 3, .9, 3.8, [.4,.46,.28], TX.camo, 0, { tz:.85 }); R.box(x, 2.3, z - .2, 2, .7, 2.2, [.36,.42,.26], TX.camo, 0, { tx:.8, tz:.8 }); R.cyl(x, 2.3, z - 3, .18, .18, 3.6, 8, 2, [.25,.28,.2], TX.metal); for (const s of [-1.9,1.9]) R.box(x+s, .45, z, .5, .9, 5.8, [.15,.15,.14], TX.roof, 0, { tz:.9 }); }
      for (const [x,z,t] of [[-6,20],[6,20],[-14,-4,1],[15,-8,1],[0,-10],[-2,-30]]) bags(x, z, t);
      for (const [x,z] of [[-12,24],[13,24],[-13,-28],[13,-28],[34,2],[-34,-4]]) barrel(x, z);
      for (const [x,z] of [[-4,12],[5,-24]]) crate(x, z, 1.6);
      WALL(22, -31, 8, 6, 4, 'concrete', [.5,.52,.46]); R.box(22, 4.2, -31, 8.6, .4, 6.6, [.32,.34,.3], TX.roof); doorway(info.door, 'labsign'); for (const x of [19.4, 24.6]) R.box(x, 2.6, -27.94, .3, .3, .06, [1,.2,.1], 0, 1); lights.push({ x:22, y:3, z:-26.5, r:9, c:[1.2,.35,.25] });
      for (const [x,z] of [[-16,20],[17,20],[0,-34]]) lamp(x, z, [1,1,.9], 12);
      locker(-16.5, -18, 1.5708); locker(16.5, 10, -1.5708); locker(-16.5, 10, 1.5708); locker(16.5, -18, -1.5708);
      R.flat(0, .035, 0, 7.6, 7.6, [.95,.95,.95], TX.hazard, 1.9); R.flat(0, .045, 0, 6.6, 6.6, [.34,.34,.37], TX.concrete, 2.2);
    } },
    lab: { name:['Laboratorium Nol','Laboratory Zero'], start:[0,34,0], indoor:1, meet:[0,20], build() {
      ground([.56,.62,.66], 'tile', 2); border('metal', [.45,.55,.6], 3.8); ceiling([.3,.34,.36], 'metal');
      for (const at of [-24,24]) for (const [a,b] of [[-40,-12],[-4,4],[12,40]]) WALL(at, (a+b)/2, 1.2, b-a, 3.8, 'metal', [.5,.62,.68]);
      for (const at of [-18,18]) for (const [a,b] of [[-24,-6],[6,24]]) WALL((a+b)/2, at, b-a, 1.2, 3.8, 'metal', [.5,.62,.68]);
      for (const x of [-32,32]) for (let z = -32; z <= 32; z += 10.5) { add(x, z, 2, 2, 3.6); R.cyl(x, .2, z, 1.1, 1.1, .4, 10, 1, [.4,.4,.45], TX.metal); R.cyl(x, 1.8, z, .85, .85, 2.8, 10, 1, [.25,.9,.45], TX.energy, .55); R.box(x, 1.7, z, .5, 1.5, .5, [.1,.3,.15], TX.flesh, .2); R.cyl(x, 3.4, z, 1.1, 1.1, .4, 10, 1, [.4,.4,.45], TX.metal); }
      for (const [x,z] of [[-12,-6],[12,-6],[-12,8],[12,8],[0,-30],[-8,28],[8,28]]) { add(x, z, 3, 1.4, 1); R.box(x, .5, z, 3, 1, 1.4, [.7,.75,.8], TX.metal); R.box(x - .6, 1.25, z, .7, .5, .1, [.2,.7,1], TX.energy, .8); R.cyl(x + .8, 1.2, z, .12, .12, .4, 6, 1, [.6,1,.4], TX.energy, .9); }
      for (const x of [-32,-12,12,32]) for (const z of [-30,0,30]) lights.push({ x, y:3, z, r:11, c: Math.abs(x) > 20 ? [.25,.85,.4] : [.4,.65,.95] });
      for (const [x,z] of [[-20,-36],[20,-36],[-20,36],[20,36]]) locker(x, z, z > 0 ? Math.PI : 0);
      blood(40);
    } },
  };

  MAPS.jatuh = { ...MAPS.hutan, name:['Lokasi Jatuh','Crash Site'], start:[0,2,0], story:1, build() {
    MAPS.hutan.build();
    R.push(); R.translate(-.5, -.5, -9.5); R.rotY(.7); R.rotZ(.5); Game.drawHeli(0, 0, 0, 0); R.pop();
    add(-.5, -9.5, 3.2, 4, 2.2);
    for (const [x,z] of [[1.8,-10.5],[-2.4,-11]]) { fires.push({ x, z }); lights.push({ x, y:1.8, z, r:10, c:[1.8,.75,.2], fire:1 }); }
  } };
  // adegan kendaraan punya lokasi sendiri supaya tidak menembus bangunan
  MAPS.jalan = { name:['Jalan Raya','Highway'], start:[0,20,0], cine:1, build() {
    ground([.42,.46,.34], 'grass'); border('leaves', [.3,.4,.3], 7);
    R.flat(0, .012, 0, 9, 84, [.56,.56,.58], TX.asphalt, 3);
    for (let z = -40; z < 42; z += 5) R.flat(0, .025, z, .22, 2.2, [.85,.72,.2]);
    for (let z = -38; z <= 38; z += 4.6) for (const k of [-1,1]) { tree(k*(9.5 + rnd()*4), z + rnd()*2, rnd() < .6); if (rnd() < .7) tree(k*(17 + rnd()*14), z, true); }
    for (let z = -32; z <= 32; z += 16) for (const k of [-1,1]) lamp(k*6.6, z + (k > 0 ? 0 : 8));
    burncar(-6.4, -9, 1); car(6.6, -24, 1, [.2,.32,.5]); barrel(-5.6, 13);
  } };
  MAPS.lz = { name:['Titik Jemput','Landing Zone'], start:[0,14,0], cine:1, build() {
    ground([.52,.54,.48], 'concrete'); border('leaves', [.3,.4,.3], 7);
    R.flat(0, .02, -6, 11, 11, [.95,.95,.95], TX.hazard, 1.9); R.flat(0, .03, -6, 9.6, 9.6, [.36,.37,.4], TX.concrete, 2.2);
    for (const x of [-1.4,1.4]) R.box(x, .045, -6, .5, .02, 4, [.95,.95,.9], 0, .3); R.box(0, .045, -6, 2.3, .02, .5, [.95,.95,.9], 0, .3);
    for (let i = -16; i <= 16; i += 8) for (const [x,z,a] of [[i,-20,0],[-20,i,1.5708],[20,i,1.5708]]) { R.push(); R.translate(x, 0, z); R.rotY(a); R.panel(0, 1.2, 0, 8, 2.4, [1,1,1], TX.fence); R.pop(); }
    for (const [x,z] of [[-10,-14],[10,-14],[-10,6],[10,6]]) lamp(x, z, [1,1,.9], 14);
    crate(-8, -5, 1.2); crate(-8.4, -3.6, 1); barrel(8, -9); barrel(8.9, -8.2);
    for (let x = -36; x <= 36; x += 6) tree(x, -26 - rnd()*8, true);
  } };

  // lapangan rata untuk membangun apa saja
  MAPS.datar = { name:['Lapangan Kosong','Empty Field'], start:[0,12,0], flat:1, build() {
    ground([.5,.62,.36], 'grass'); border('planks', [.5,.4,.28], 3);
    for (const [x,z] of [[-30,-30],[30,-30],[-30,30],[30,30]]) lamp(x, z, [1,1,.9], 18);
  } };

  // low = tinggi rintangan yang boleh dilewati (saat melompat)
  function blocked(x, z, r, low = 0) {
    for (let i = cellOf(x - r), i1 = cellOf(x + r); i <= i1; i++) for (let j = cellOf(z - r), j1 = cellOf(z + r); j <= j1; j++)
      for (const s of grid[j*GN + i]) if (s.h > low && s.y0 < low + 1.35 && Math.abs(x - s.x) < s.w/2 + r && Math.abs(z - s.z) < s.d/2 + r) return true;
    return false;
  }
  function move(e, dx, dz, r, low = 0) {
    if (!blocked(e.x + dx, e.z, r, low)) e.x += dx;
    if (!blocked(e.x, e.z + dz, r, low)) e.z += dz;
  }
  function ray(ox, oy, oz, dx, dy, dz, max = 80) {
    let best = dy < 0 ? Math.min(max, -oy / dy) : max;
    const ex = ox + dx*best, ez = oz + dz*best, lx = Math.min(ox, ex), hx = Math.max(ox, ex), lz = Math.min(oz, ez), hz = Math.max(oz, ez);
    // hanya periksa petak yang dilewati sinar
    for (let i = cellOf(lx), i1 = cellOf(hx); i <= i1; i++) for (let j = cellOf(lz), j1 = cellOf(hz); j <= j1; j++) for (const s of grid[j*GN + i]) {
      if (s.x + s.w/2 < lx || s.x - s.w/2 > hx || s.z + s.d/2 < lz || s.z - s.d/2 > hz) continue;
      let t0 = 0, t1 = best, a, b;
      a = (s.x - s.w/2 - ox)/(dx || 1e-9); b = (s.x + s.w/2 - ox)/(dx || 1e-9); t0 = Math.max(t0, a < b ? a : b); t1 = Math.min(t1, a < b ? b : a); if (t0 > t1) continue;
      a = (s.z - s.d/2 - oz)/(dz || 1e-9); b = (s.z + s.d/2 - oz)/(dz || 1e-9); t0 = Math.max(t0, a < b ? a : b); t1 = Math.min(t1, a < b ? b : a); if (t0 > t1) continue;
      a = (s.y0 - oy)/(dy || 1e-9); b = (s.h - oy)/(dy || 1e-9); t0 = Math.max(t0, a < b ? a : b); t1 = Math.min(t1, a < b ? b : a); if (t0 <= t1) best = t0;
    }
    return best;
  }
  // lantai tertinggi di bawah kaki (untuk naik ke atas balok)
  function floorAt(x, z, r, max) {
    let best = 0;
    for (let i = cellOf(x - r), i1 = cellOf(x + r); i <= i1; i++) for (let j = cellOf(z - r), j1 = cellOf(z + r); j <= j1; j++)
      for (const s of grid[j*GN + i]) if (s.h > best && s.h <= max && Math.abs(x - s.x) < s.w/2 + r && Math.abs(z - s.z) < s.d/2 + r) best = s.h;
    return best;
  }
  const solidAt = (x, y, z) => grid[cellOf(z)*GN + cellOf(x)].find(s => y >= s.y0 && y <= s.h && Math.abs(x - s.x) < s.w/2 && Math.abs(z - s.z) < s.d/2);
  function reopen() { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) open[j*N+i] = blocked(i - HALF + .5, j - HALF + .5, .45) ? 0 : 1; }
  // bangun ulang semua benda buatan pemain; fn = null berarti bersihkan
  function build(fn) {
    if (!base && !fn) return;
    if (base) { solids = solids.filter(s => !s.dyn); grid = grid.map(c => c.filter(s => !s.dyn)); lights.length = base.lights; fires.length = base.fires; }
    base = fn ? { lights:lights.length, fires:fires.length } : null;
    R.bakeBuild(() => { if (!fn) return; making = 1; try { fn(); } finally { making = 0; } });
    reopen();
  }
  const addLight = l => lights.push(l);
  const mark = () => solids.length;
  const tag = (from, prop) => { for (let i = from; i < solids.length; i++) solids[i].prop = prop; };
  const reseed = v => { seed = 1 + Math.abs(v|0) % 2147483000; };
  const visible = (a, b) => { const dx = b.x-a.x, dz = b.z-a.z, d = Math.hypot(dx,dz) || 1; return ray(a.x, 1.3, a.z, dx/d, 0, dz/d, d) >= d - .1; };

  const N = 80, open = new Uint8Array(N*N), dist = new Int16Array(N*N), queue = new Int32Array(N*N), reach = new Uint8Array(N*N);
  const idx = (x, z) => Math.max(0, Math.min(N-1, (z + HALF) | 0)) * N + Math.max(0, Math.min(N-1, (x + HALF) | 0));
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
  // titik terdekat yang bisa dicapai dari awal peta
  function free(x, z) {
    let best = null, bd = 1e9;
    for (let k = 0; k < N*N; k++) if (reach[k]) { const px = k % N - HALF + .5, pz = (k / N | 0) - HALF + .5, d = (px-x)**2 + (pz-z)**2; if (d < bd) { bd = d; best = { x:px, z:pz }; } }
    return best || { x, z };
  }
  function randomSpot(px, pz, minD, maxD = 999) {
    for (let k = 0; k < 300; k++) {
      const x = (Math.random()-.5)*76, z = (Math.random()-.5)*76, d = Math.hypot(x-px, z-pz);
      if (reach[idx(x, z)] && !blocked(x, z, .6) && d > minD && (d < maxD || k > 200)) return { x, z };
    }
    return free(-px, -pz);
  }
  function load(name) {
    if (name === key) return;
    build(null); key = name; solids = []; grid = Array.from({ length:GN*GN }, () => []); lights = []; fires = []; flickers = []; seed = 99 + name.length*13;
    info = { ...MAPS[name], key:name, lockers:[] };
    R.bake(() => {
      info.build();
      if (!info.cine && !info.flat) decorate(name);
      // setiap peta punya cukup loker untuk bersembunyi
      for (let k = 0; k < 400 && name !== 'ruang' && name !== 'kabin' && !info.cine && !info.flat && info.lockers.length < 9; k++) {
        const x = (rnd()-.5)*66, z = (rnd()-.5)*66;
        if (!blocked(x, z, 1.4) && clear(x, z, 5) && Math.hypot(x - info.start[0], z - info.start[1]) > 7 && Math.hypot(x - HELI.x, z - HELI.z) > 7 && !info.lockers.some(l => Math.hypot(l.x - x, l.z - z) < 14)) locker(x, z, (rnd()*4|0)*1.5708);
      }
    });
    reopen();
    let s = { x:info.start[0], z:info.start[1] };
    if (!open[idx(s.x, s.z)]) for (let r = 1; r < 20 && !open[idx(s.x, s.z)]; r++) s = { x:info.start[0] + r, z:info.start[1] - r };
    flow(s.x, s.z); for (let k = 0; k < N*N; k++) reach[k] = dist[k] >= 0 ? 1 : 0;
  }

  function drawDynamic(time, cam) {
    const skip = (x, z) => cam && (x-cam.x)**2 + (z-cam.z)**2 > 1600;
    for (const l of info.lockers) if (!skip(l.x, l.z)) drawLocker(l, time);
    for (const f of fires) if (!skip(f.x, f.z)) for (let i = 0; i < 3; i++) {
      R.push(); R.translate(f.x, 1.35 + Math.sin(time*11 + i*2 + f.x)*.07, f.z); R.rotY(i*1.05 + time*.7);
      R.panel(0, 0, 0, .7, .75 + Math.sin(time*17 + i)*.14, [1,1,1], TX.fire, 1); R.pop();
    }
    for (const m of flickers) {
      if (skip(m.x, m.z)) continue;
      R.push(); R.translate(m.x, 0, m.z); R.rotY(m.a);
      const on = Math.sin(time*13 + m.wx*7 + m.y) + Math.sin(time*5.3 + m.off) > -.4;
      R.panel(m.wx, m.y, m.off + .04, 1.1, 1.3, on ? [.95,.9,.8] : [.3,.3,.34], on ? TX.winLit : TX.winDark, on ? .75 : 0); R.pop();
    }
  }
  function sky(cam, env) {
    if (info.indoor) return;
    for (let i = 0; i < 16; i++) { R.push(); R.translate(cam.x, 0, cam.z); R.rotY(i/16*6.2832); R.panel(0, 9 + (i % 3), -92, 37, 24 + (i % 3)*2, env.city, TX.skyline, 2); R.pop(); }
    R.push(); R.translate(cam.x, 0, cam.z); R.rotY(.6); R.panel(0, 38, -88, 11, 11, env.moon, TX.moon, 2); R.pop();
  }
  function nearLights(cam, time, n) {
    return lights.map(l => ({ l, d: (l.x-cam.x)**2 + (l.z-cam.z)**2 })).sort((a, b) => a.d - b.d).slice(0, n)
      .map(({ l }) => l.fire ? { ...l, r: l.r + Math.sin(time*14 + l.x)*.7 } : l);
  }
  load('kota');
  return { HALF, HELI, MAPS, add, build, mark, tag, addLight, reseed, floorAt, solidAt, props:{ barrel, crate, bags, car, tree, lamp, fire, tent, balloons, shelf, desk, burncar }, breakLocker, resetLockers, load, blocked, move, ray, visible, flow, steer, free, randomSpot, drawDynamic, sky, nearLights, get info() { return info; }, get key() { return key; } };
})();
