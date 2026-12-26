'use strict';
/* Ikon pixel buatan sendiri (tanpa emoji). Tiap ikon digambar di kisi 16x16:
   r x y w h warna | c cx cy jari warna | o cx cy jari warna (cincin) | l x0 y0 x1 y1 warna [tebal] | p x,y x,y ... warna */
const Icons = (() => {
  const PAL = { w:'#f4f0e6', k:'#171113', r:'#e0342b', R:'#8f1d18', o:'#f08a1e', y:'#ffd23f', g:'#5fd44a', G:'#2b7d32', b:'#4aa3ff', B:'#1f4f9c', s:'#c9d1dc', d:'#6d7480', n:'#9a6a3a', N:'#5f3d1f', p:'#c06cf0', t:'#f0bf96', c:'#7ff0ee' };
  const ART = {
    // tombol gerak & tempur
    run:    'c 10 2.6 1.8 w; l 9 5 7 9 w 2; l 9 6 12 8 w; l 8 6 4 6 w; l 7 9 10 11 w 2; l 10 11 9 15 w; l 7 9 5 12 w 2; l 5 12 2 12 w; r 1 8 3 1 y; r 0 10 3 1 y',
    jump:   'p 8,0 13,6 10,6 10,10 6,10 6,6 3,6 g; r 3 13 10 2 d; r 5 11 2 1 s; r 9 11 2 1 s',
    swap:   'r 2 4 9 2 s; p 10,1 15,5 10,9 s; r 5 11 9 2 y; p 6,8 1,12 6,16 y',
    fire:   'p 6,6 8,1 10,6 o; r 6 6 4 6 y; r 5 12 6 2 n; r 6 2 1 3 y; l 2 3 4 5 r; l 14 3 12 5 r; l 1 8 3 8 r; l 13 8 15 8 r',
    aim:    'o 8 8 5.5 r; r 7 0 2 5 w; r 7 11 2 5 w; r 0 7 5 2 w; r 11 7 5 2 w; c 8 8 1.2 r',
    reload: 'o 8 8 5.5 c; r 9 0 8 8 -; p 8,0 14,3 8,7 c; r 6 6 4 5 y; r 6 11 4 1 n',
    use:    'r 6 1 2 9 t; r 8 6 2 5 t; r 10 7 2 5 t; r 12 8 2 4 t; r 3 8 3 3 t; r 4 10 10 4 t; r 5 14 8 2 B',
    nade:   'c 7 10 5 G; r 5 4 5 2 d; r 6 2 3 2 s; l 9 3 13 1 s; o 13 3 2 y; r 4 8 2 2 g; r 3 10 9 1 k; r 7 6 1 9 k',
    crouch: 'c 6 4 2 w; l 7 6 9 9 w 2; l 9 9 5 11 w 2; l 5 11 6 15 w; l 9 10 12 12 w 2; l 12 12 11 15 w; l 8 7 12 8 w; r 1 15 14 1 d',
    nv:     'r 2 5 9 7 d; p 11,7 15,5 15,12 11,10 s; c 6 8.5 2.5 g; c 6 8.5 1 w; r 3 3 4 2 s; r 12 2 2 2 r',
    bandage:'p 2,10 10,2 14,6 6,14 t; r 6 6 4 4 w; r 7 7 1 1 d; r 9 8 1 1 d; r 8 9 1 1 d; r 3 9 2 2 n; r 11 4 2 2 n',
    pill:   'l 4 12 8 8 r 5; l 8 8 12 4 w 5; r 4 9 1 2 w',
    pause:  'r 3 2 4 12 w; r 9 2 4 12 w',
    up:     'p 8,1 15,11 1,11 w; r 1 13 14 2 d',
    down:   'p 1,5 15,5 8,15 w; r 1 1 14 2 d',
    mutate: 'c 8 8 4 g; l 8 8 2 2 g 2; l 8 8 14 2 g 2; l 8 8 8 15 g 2; l 8 8 1 11 g 2; l 8 8 15 11 g 2; r 6 6 2 2 r; r 9 7 2 2 r; r 7 10 3 1 k',
    claw:   'l 3 2 6 13 w 2; l 7 1 10 14 w 2; l 11 2 14 12 w 2; r 2 12 2 2 r; r 7 14 2 2 r',
    smash:  'r 4 6 9 6 t; r 4 4 2 3 t; r 7 3 2 4 t; r 10 4 2 3 t; r 3 8 2 3 t; l 1 14 4 12 y; l 15 14 12 12 y; r 6 14 5 2 y; r 4 11 9 1 n',
    leap:   'l 2 14 9 5 w 2; p 6,2 14,2 14,10 g; r 1 15 8 1 d',
    // sandbox & mode dewa
    bag:    'r 3 5 10 10 n; r 4 2 8 3 N; r 6 3 4 2 -; r 3 8 10 2 N; r 7 8 2 3 y',
    cube:   'p 8,1 15,4 8,7 1,4 g; p 1,4 8,7 8,15 1,12 n; p 15,4 8,7 8,15 15,12 N',
    place:  'r 1 7 8 8 n; r 1 7 8 2 g; r 11 1 2 8 w; r 8 4 8 2 w',
    break:  'l 3 14 10 6 n 2; p 4,3 9,1 15,7 13,12 12,8 8,4 s; r 1 2 2 2 y; r 2 7 1 1 y',
    ghost:  'c 8 7 6 w; r 2 7 12 7 w; r 4 13 2 3 -; r 10 13 2 3 -; r 7 14 2 2 -; r 5 5 2 3 k; r 10 5 2 3 k; r 7 10 3 2 B',
    body:   'c 8 4 3 t; r 4 8 8 6 G; r 2 9 2 4 G; r 12 9 2 4 G; r 6 14 2 2 d; r 9 14 2 2 d; r 6 3 1 1 k; r 9 3 1 1 k',
    order:  'r 3 1 2 15 s; p 5,2 15,5 5,9 r; r 1 14 6 2 d',
    follow: 'c 4 4 2 y; r 2 7 4 6 y; c 11 5 2 w; r 9 8 4 6 w; l 1 15 14 15 d',
    bolt:   'p 9,0 3,9 7,9 6,16 13,6 9,6 12,0 y',
    zap:    'r 1 1 14 3 d; c 4 2 2 d; c 11 2 2 d; p 9,4 4,10 8,10 6,16 13,8 9,8 11,4 y',
    freeze: 'l 8 0 8 15 c 2; l 1 4 14 11 c 2; l 14 4 1 11 c 2; c 8 8 2 w; r 6 1 4 1 c; r 6 14 4 1 c',
    // menu
    play:   'p 3,1 15,8 3,15 g',
    book:   'r 2 2 6 12 r; r 9 2 6 12 r; r 3 3 5 10 w; r 9 3 5 10 w; r 8 2 1 13 R; l 4 5 6 5 d; l 4 7 6 7 d; l 10 5 12 5 d; l 10 7 12 7 d',
    skull:  'c 8 7 6 w; r 5 10 6 5 w; c 5.5 7.5 1.8 k; c 10.5 7.5 1.8 k; r 7 10 2 2 k; r 6 13 1 2 k; r 9 13 1 2 k',
    hazard: 'c 8 8 7.5 y; c 8 4.5 2.6 k; c 4.5 10.5 2.6 k; c 11.5 10.5 2.6 k; c 8 8.5 2 y; c 8 8.5 1 k',
    zombie: 'r 3 2 10 12 g; r 3 2 10 2 G; r 4 6 3 3 w; r 10 7 2 2 y; r 5 7 1 1 k; r 10 7 1 1 k; r 5 11 7 2 k; r 6 11 1 1 w; r 9 12 1 1 w; r 12 3 2 3 r; r 5 14 6 2 G',
    slot:   'r 2 3 12 11 r; r 3 6 3 5 w; r 7 6 3 5 w; r 11 6 2 5 w; r 4 7 1 3 G; r 8 7 1 3 G; r 11 7 1 3 G; r 5 1 6 2 y; r 14 5 2 2 y; r 14 7 1 4 s',
    gun:    'r 1 4 13 4 s; r 13 3 2 1 d; p 2,8 7,8 5,15 1,15 n; r 7 8 3 3 d; r 8 9 1 1 -; r 3 5 8 1 d',
    gear:   'c 8 8 5 s; r 6 0 4 16 s; r 0 6 16 4 s; l 3 3 13 13 s 3; l 13 3 3 13 s 3; c 8 8 2.6 k',
    globe:  'c 8 8 7.5 b; o 8 8 3.5 w; r 0 7 16 1 w; r 7 0 1 16 w; r 2 3 4 3 g; r 9 10 4 3 g',
    lock:   'o 8 6 4 s; r 3 7 10 8 y; r 7 9 2 4 k',
    check:  'l 2 8 6 12 g 3; l 6 12 14 3 g 3',
    doc:    'p 3,1 10,1 14,5 14,15 3,15 w; p 10,1 14,5 10,5 d; l 5 6 8 6 d; l 5 9 11 9 d; l 5 12 11 12 d',
    star:   'p 8,0 10,5.6 16,6 11.4,9.8 13,16 8,12.4 3,16 4.6,9.8 0,6 6,5.6 y',
    question:'c 8 5 4.5 p; c 8 5.5 2 -; r 2 5 5 4 -; r 7 8 2 3 p; r 7 13 2 2 p',
    scale:  'r 7 1 2 13 s; r 4 14 8 2 s; l 2 4 14 4 s; p 0,9 6,9 3,12 y; p 10,9 16,9 13,12 y; l 3 4 1 9 d; l 3 4 5 9 d; l 13 4 11 9 d; l 13 4 15 9 d',
    helper: 'c 5 4 2.5 t; r 2 7 6 8 G; c 12 6 2 t; r 10 9 5 6 B; r 11 1 1 4 w; r 9 2 5 1 w',
    cloud:  'c 5 7 3.5 s; c 9 6 4.5 w; c 13 8 2.8 s; r 4 8 10 3 w; l 4 13 3 15 b; l 8 13 7 15 b; l 12 13 11 15 b',
    pin:    'c 8 6 5 r; p 3.5,8 12.5,8 8,16 r; c 8 6 2 w',
    trophy: 'r 4 1 8 7 y; c 8 7 4 y; o 3 4 2.5 y; o 13 4 2.5 y; r 7 10 2 4 o; r 4 14 8 2 n',
    coin:   'c 8 8 7 y; o 8 8 5 o; r 7 4 2 8 o',
    clock:  'c 8 8 7.5 w; c 8 8 6 k; r 7 3 2 6 w; l 8 8 12 10 y',
    skip:   'p 1,3 7,8 1,13 w; p 7,3 13,8 7,13 w; r 13 3 2 10 w',
    signal: 'r 7 7 2 8 s; c 8 6 2 r; o 8 6 4.5 c; o 8 6 7 c; r 0 9 16 7 -; r 7 8 2 7 s; r 4 14 8 2 d',
    phones: 'o 8 9 6.5 s; r 0 10 16 6 -; r 1 8 4 7 r; r 11 8 4 7 r',
    warn:   'p 8,0 16,15 0,15 y; r 7 5 2 6 k; r 7 12 2 2 k',
    // minuman & isi inventaris
    shield: 'p 2,2 14,2 14,8 8,16 2,8 r; r 7 4 2 8 w; r 4 6 8 2 w',
    shoe:   'p 3,3 8,3 9,9 15,11 15,13 3,13 g; r 3 13 13 2 w; l 6 6 9 7 w; r 0 5 2 1 y; r 0 8 2 1 y',
    fist:   'r 3 4 10 8 o; r 3 2 2 3 o; r 6 1 2 4 o; r 9 2 2 3 o; r 2 8 3 4 o; r 4 12 8 3 n; l 6 4 6 8 n; l 9 4 9 8 n',
    heart:  'c 4.8 5.5 4 p; c 11.2 5.5 4 p; p 1,7 15,7 8,15 p; r 3 4 2 2 w',
    ammo:   'r 3 6 3 8 y; p 3,6 4.5,2 6,6 o; r 7 6 3 8 y; p 7,6 8.5,2 10,6 o; r 11 6 3 8 y; p 11,6 12.5,2 14,6 o; r 2 14 13 2 n',
    wood:   'r 1 1 14 14 n; r 1 5 14 1 N; r 1 10 14 1 N; r 5 1 1 4 N; r 10 6 1 4 N; r 4 11 1 4 N',
    stone:  'r 1 1 14 14 d; r 2 2 5 4 s; r 9 3 5 5 s; r 3 9 6 5 s; r 11 10 3 3 s',
    brick:  'r 1 1 14 14 R; r 1 5 14 1 w; r 1 10 14 1 w; r 8 1 1 4 w; r 4 6 1 4 w; r 12 6 1 4 w; r 8 11 1 4 w',
    metal:  'r 1 1 14 14 s; r 2 2 12 12 d; r 3 3 2 2 s; r 11 3 2 2 s; r 3 11 2 2 s; r 11 11 2 2 s',
    grass:  'r 1 1 14 14 N; r 1 1 14 5 g; r 3 6 2 2 g; r 9 6 2 1 g; r 4 10 2 2 n; r 10 9 2 2 n',
    sand:   'r 1 1 14 14 y; r 3 3 1 1 n; r 8 5 1 1 n; r 12 4 1 1 n; r 5 9 1 1 n; r 11 11 1 1 n; r 3 13 1 1 n',
    glass:  'r 1 1 14 14 c; r 3 3 10 10 -; l 4 9 9 4 w; l 7 12 12 7 w',
    glow:   'r 1 1 14 14 o; r 4 4 8 8 y; r 6 6 4 4 w',
    barrel: 'r 4 1 8 14 G; r 3 3 10 2 d; r 3 11 10 2 d; r 6 6 2 4 g',
    crate:  'r 1 1 14 14 n; r 3 3 10 10 N; l 3 3 12 12 n 2; l 12 3 3 12 n 2',
    car:    'p 4,4 11,4 13,8 2,8 b; r 1 8 14 4 r; c 4 12.5 2.2 k; c 12 12.5 2.2 k; r 5 5 3 3 c; r 9 5 2 3 c; r 14 9 1 2 y',
    flame:  'p 8,0 12,6 11,8 14,9 12,15 4,15 2,9 5,6 6,8 o; p 8,7 11,12 9,15 6,15 5,11 y',
    lamp:   'r 7 4 2 11 d; r 4 1 8 3 s; r 5 4 6 1 y; r 4 14 8 2 d',
    tree:   'c 8 5 5 G; c 5 8 3 G; c 11 8 3 g; r 7 9 2 7 n',
    bags:   'r 1 10 7 4 n; r 9 10 6 4 n; r 4 6 8 4 y; r 2 14 12 1 N',
    fence:  'r 2 3 2 13 n; r 7 3 2 13 n; r 12 3 2 13 n; r 0 6 16 2 N; r 0 11 16 2 N',
    trash:  'r 4 5 8 10 s; r 3 3 10 2 d; r 6 1 4 2 d; l 6 7 6 13 d; l 9 7 9 13 d',
    tnt:    'r 1 1 14 14 r; r 1 6 14 4 w; r 3 7 1 2 k; r 4 7 2 1 k; r 7 7 1 2 k; r 8 8 2 1 k; r 11 7 3 1 k; r 12 8 1 1 k; r 7 0 2 2 y',
    dirt:   'r 1 1 14 14 N; r 3 3 2 2 n; r 9 4 3 2 n; r 5 9 2 2 n; r 11 11 2 2 n; r 2 12 2 1 n',
    container:'r 1 2 14 12 B; r 3 3 1 10 b; r 6 3 1 10 b; r 9 3 1 10 b; r 12 3 1 10 b',
    tent:   'p 8,1 15,8 1,8 r; p 8,1 10,8 6,8 w; r 2 8 12 7 r; r 6 8 4 7 w; r 7 10 2 5 k; r 8 0 1 2 y',
    balloon:'c 5 4 3.5 r; c 11 5 3.5 b; c 8 9 3 y; l 8 12 8 15 s',
    shelf:  'r 1 1 1 14 s; r 14 1 1 14 s; r 1 5 14 1 s; r 1 10 14 1 s; r 3 2 3 3 r; r 8 2 3 3 b; r 4 7 4 3 y; r 10 7 3 3 g; r 3 12 3 3 p; r 9 12 4 3 o',
    desk:   'r 1 7 14 2 n; r 2 9 2 6 N; r 12 9 2 6 N; r 5 1 7 5 d; r 6 2 5 3 c; r 8 6 1 1 d',
    house:  'p 8,1 16,8 0,8 r; r 2 8 12 7 n; r 6 10 4 5 N; r 3 9 2 3 c; r 11 9 2 3 c',
    tower:  'r 5 5 6 10 s; r 3 2 10 3 d; r 3 0 2 2 d; r 7 0 2 2 d; r 11 0 2 2 d; r 7 11 2 4 k; r 7 7 2 2 k',
    wall:   'r 0 6 16 9 s; r 0 3 3 3 s; r 6 3 4 3 s; r 13 3 3 3 s; r 0 10 16 1 d; r 5 6 1 4 d; r 11 11 1 4 d',
    bunker: 'p 1,9 4,4 12,4 15,9 d; r 1 9 14 6 s; r 4 10 8 2 k; r 1 14 14 1 d',
    stairs: 'r 1 12 14 3 n; r 4 9 11 3 n; r 7 6 8 3 n; r 10 3 5 3 n; r 1 12 3 1 y; r 4 9 3 1 y; r 7 6 3 1 y; r 10 3 3 1 y',
    atur:   'r 1 3 14 2 s; r 1 11 14 2 s; r 3 1 3 6 y; r 9 9 3 6 g',
    heal:   'r 1 1 14 14 w; r 6 3 4 10 r; r 3 6 10 4 r',
  };
  function paint(spec) {
    const px = Array(256).fill(null), put = (x, y, c) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) px[y*16 + x] = c === '-' ? null : PAL[c]; };
    const each = (test, c) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (test(x + .5, y + .5)) put(x, y, c); };
    for (const op of spec.split(';')) {
      const a = op.trim().split(/\s+/), k = a.shift(), n = a.map(Number);
      if (k === 'r') each((x, y) => x > n[0] && x < n[0] + n[2] && y > n[1] && y < n[1] + n[3], a[4]);
      else if (k === 'c') each((x, y) => Math.hypot(x - n[0], y - n[1]) <= n[2], a[3]);
      else if (k === 'o') each((x, y) => Math.abs(Math.hypot(x - n[0], y - n[1]) - n[2]) <= .75, a[3]);
      else if (k === 'l') {
        const [x0, y0, x1, y1] = n.map(v => v + .5), w = Number(a[5]) || 1, dx = x1 - x0, dy = y1 - y0, L = dx*dx + dy*dy || 1;
        each((x, y) => { const t = Math.max(0, Math.min(1, ((x - x0)*dx + (y - y0)*dy)/L)); return Math.hypot(x - x0 - dx*t, y - y0 - dy*t) <= w*.55; }, a[4]);
      } else if (k === 'p') {
        const c = a.pop(), P = a.map(s => s.split(',').map(Number));
        each((x, y) => { let odd = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0])*(y - P[i][1])/(P[j][1] - P[i][1]) + P[i][0]) odd = !odd; return odd; }, c);
      }
    }
    return px;
  }
  const cache = {};
  function url(name) {
    if (cache[name]) return cache[name];
    const px = paint(ART[name] || ART.question), c = document.createElement('canvas'); c.width = c.height = 18;
    const g = c.getContext('2d');
    // garis tepi gelap supaya ikon terbaca di latar apa pun
    g.fillStyle = 'rgba(8,4,5,.9)';
    px.forEach((v, i) => { if (v) g.fillRect(i % 16, i/16 | 0, 3, 3); });
    px.forEach((v, i) => { if (v) { g.fillStyle = v; g.fillRect(i % 16 + 1, (i/16 | 0) + 1, 1, 1); } });
    return cache[name] = c.toDataURL();
  }
  const html = (name, cls = '') => `<img class="ic ${cls}" src="${url(name)}" alt="">`;
  // elemen statis: <i data-ic="nama"></i> langsung diisi
  const fill = root => root.querySelectorAll('[data-ic]').forEach(e => { if (e.dataset.shown !== e.dataset.ic) { e.dataset.shown = e.dataset.ic; e.innerHTML = html(e.dataset.ic); } });
  return { ART, url, html, fill };
})();
