'use strict';
/* Atlas tekstur 512x512 dilukis lewat kode (8x8 petak @64px). */
const TX = (() => {
  const T = { white:0, brick:1, concrete:2, plaster:3, asphalt:4, paving:5, rust:6, planks:7, crate:8, sandbag:9, winLit:10, winDark:11,
    door:12, roof:13, camo:14, cloth:15, torn:16, flesh:17, zface1:18, zface2:19, zface3:20, face1:21, face2:22, face3:23, vest:24,
    leaves:38, tile:39, water:40, container:41, grass:42, thatch:43, fence:44,
    pharmacy:45, ranger:46, exit:47, records:48, labsign:49, sale:50, onair:51, form:52, fun:53,
    metal:25, wood:26, blood:27, poster:28, sign:29, fire:30, energy:31, paint:32, hazard:33, skyline:34, moon:35, dirt:36, shutter:37 };
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const c = cv.getContext('2d');
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let ox = 0, oy = 0;
  const rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(ox+x, oy+y, w, h); };
  const gray = (v, a = 1) => `rgba(${v|0},${v|0},${v|0},${a})`;
  const rgb = (r, g, b) => `rgb(${r|0},${g|0},${b|0})`;
  const noise = (base, amp, tint = [1,1,1], s = 2) => {
    for (let y = 0; y < 64; y += s) for (let x = 0; x < 64; x += s) { const v = base + (rnd()-.5)*amp; rect(x, y, s, s, rgb(v*tint[0], v*tint[1], v*tint[2])); }
  };
  const blots = (n, col, max = 9) => { for (let i = 0; i < n; i++) { const w = 2 + rnd()*max, h = 2 + rnd()*max; rect(rnd()*(64-w), rnd()*(64-h), w, h, col); } };
  const crack = (col = 'rgba(0,0,0,.55)') => { let x = rnd()*64, y = 0; while (y < 64) { rect(Math.max(0, Math.min(62, x)), y, 2, 4, col); x += (rnd()-.5)*8; y += 3; } };
  function tile(id, fn) { ox = (id % 8)*64; oy = (id/8 | 0)*64; c.save(); c.beginPath(); c.rect(ox, oy, 64, 64); c.clip(); fn(); c.restore(); }

  tile(T.white, () => rect(0,0,64,64,'#fff'));
  tile(T.brick, () => { rect(0,0,64,64,'#8d867c');
    for (let r = 0; r < 8; r++) for (let x = (r%2)*-8; x < 64; x += 16) { const v = 120 + rnd()*70; rect(x+1, r*8+1, 14, 6, rgb(v, v*.55, v*.45)); }
    blots(14, 'rgba(0,0,0,.25)'); });
  tile(T.concrete, () => { noise(170, 46); blots(10, 'rgba(40,40,30,.2)', 14); crack(); rect(0,31,64,1,'rgba(0,0,0,.3)'); });
  tile(T.plaster, () => { noise(188, 26, [1,.96,.88]); blots(8, 'rgba(70,45,30,.3)', 16); crack(); blots(3, '#8a5a48', 12); });
  tile(T.asphalt, () => { noise(96, 56); blots(6, 'rgba(0,0,0,.3)', 16); crack('rgba(0,0,0,.4)'); });
  tile(T.paving, () => { noise(140, 30); for (let i = 0; i < 64; i += 16) { rect(i,0,1,64,'#4a4a48'); rect(0,i,64,1,'#4a4a48'); } blots(8,'rgba(0,0,0,.2)'); });
  tile(T.rust, () => { noise(130, 40, [1,.8,.68]); blots(16, 'rgba(120,48,10,.55)', 12); blots(6, 'rgba(0,0,0,.35)'); });
  tile(T.planks, () => { for (let x = 0; x < 64; x += 16) { const v = 120 + rnd()*40; rect(x,0,16,64,rgb(v, v*.7, v*.45)); rect(x,0,1,64,'#2a1a0c');
    for (let i = 0; i < 9; i++) rect(x+2+rnd()*11, rnd()*60, 1, 4+rnd()*10, 'rgba(50,28,8,.5)'); rect(x+7, 3, 2, 2, '#222'); rect(x+7, 58, 2, 2, '#222'); } });
  tile(T.crate, () => { noise(150, 30, [1,.74,.46]); c.strokeStyle = '#4b2f14'; c.lineWidth = 8; c.strokeRect(ox+4,oy+4,56,56);
    c.beginPath(); c.moveTo(ox+6,oy+6); c.lineTo(ox+58,oy+58); c.stroke(); for (const [x,y] of [[3,3],[57,3],[3,57],[57,57]]) rect(x,y,4,4,'#999'); });
  tile(T.sandbag, () => { noise(160, 50, [1,.9,.66]); for (let y = 0; y < 64; y += 16) { rect(0,y,64,2,'rgba(50,35,10,.7)'); rect((y%32)+14,y,2,16,'rgba(50,35,10,.6)'); } });
  tile(T.winLit, () => { rect(0,0,64,64,'#2b2118'); rect(5,5,54,54,'#f2c766'); rect(5,5,54,14,'#c9903c'); blots(5,'rgba(120,70,20,.5)',14);
    rect(30,4,4,56,'#2b2118'); rect(4,30,56,4,'#2b2118'); });
  tile(T.winDark, () => { rect(0,0,64,64,'#6b645a'); rect(5,5,54,54,'#141c24'); rect(30,4,4,56,'#565048'); rect(4,30,56,4,'#565048');
    for (let i = 0; i < 12; i++) rect(8+i*1.6, 26-i*1.6, 2, 3, '#7d93a8'); if (rnd() < 2) { crack('#9ab'); } rect(4,44,56,6,'#54381f'); });
  tile(T.door, () => { rect(0,0,64,64,'#3a2a1e'); rect(5,4,54,60,'#6d4a30'); rect(11,10,42,20,'#553822'); rect(11,36,42,22,'#553822'); rect(46,32,6,4,'#c9b06a'); blots(9,'rgba(0,0,0,.3)'); });
  tile(T.roof, () => { noise(70, 30); for (let y = 0; y < 64; y += 10) rect(0,y,64,2,'rgba(0,0,0,.4)'); });
  tile(T.camo, () => { noise(196, 22); for (const [col, n] of [['rgba(70,70,40,.75)', 12], ['rgba(40,30,20,.7)', 8], ['rgba(230,225,190,.55)', 7]]) blots(n, col, 14); });
  tile(T.cloth, () => { noise(200, 34); for (let y = 0; y < 64; y += 4) rect(0,y,64,1,'rgba(0,0,0,.14)'); blots(7,'rgba(0,0,0,.18)',12); });
  tile(T.torn, () => { noise(190, 40); rect(30,0,3,64,'rgba(0,0,0,.45)'); for (let y = 8; y < 60; y += 12) rect(28,y,3,3,'#222');
    rect(36,20,20,28,'#6a1a14'); for (let y = 24; y < 46; y += 7) rect(38,y,16,3,'#e8ddc0'); blots(10,'rgba(120,8,5,.8)',12); rect(8,10,16,12,'rgba(0,0,0,.25)'); });
  tile(T.flesh, () => { noise(205, 44, [1,.98,.95]); blots(9,'rgba(90,30,40,.45)',11); blots(5,'rgba(50,60,20,.4)',10); crack('rgba(80,0,0,.6)'); });
  const zface = (id, v) => tile(id, () => { noise(200, 40); blots(8,'rgba(90,30,40,.4)');
    rect(7,17,19,13,'#2a0f0f'); rect(38,17,19,13,'#2a0f0f'); rect(8,13,18,5,'#555'); rect(38,13,18,5,'#555'); rect(29,26,6,14,'rgba(60,20,20,.6)');
    rect(29,38,3,4,'#200'); rect(34,38,3,4,'#200');
    const h = v === 1 ? 17 : 11; rect(14,45,36,h,'#1c0000'); for (let x = 16; x < 48; x += 6) { rect(x,45,4,4+rnd()*3,'#e6ddb8'); rect(x+2,45+h-4,3,4,'#d8cf9f'); }
    rect(18,56,5,8,'#8a0a05'); rect(40,54,4,10,'#8a0a05');
    if (v === 2) { rect(40,2,18,16,'#701008'); rect(44,6,9,7,'#d9d0b6'); } if (v === 3) { rect(4,36,16,14,'#701008'); for (let x = 5; x < 19; x += 4) rect(x,40,3,6,'#e6ddb8'); } });
  zface(T.zface1, 1); zface(T.zface2, 2); zface(T.zface3, 3);
  const face = (id, hair, extra) => tile(id, () => { noise(215, 14, [1,.77,.6]); rect(0,0,64,10,hair); rect(0,8,7,30,hair); rect(57,8,7,30,hair);
    rect(12,20,15,4,'#2a1a10'); rect(37,20,15,4,'#2a1a10'); rect(14,27,11,6,'#eee'); rect(39,27,11,6,'#eee'); rect(18,27,5,6,'#1d2a33'); rect(41,27,5,6,'#1d2a33');
    rect(29,32,6,11,'rgba(120,60,40,.45)'); rect(22,49,20,4,'#7a3b32'); extra(); });
  face(T.face1, '#241a12', () => { blots(0, '#000'); rect(10,44,44,3,'rgba(30,20,10,.35)'); rect(14,54,36,10,'rgba(30,20,10,.45)'); });
  face(T.face2, '#111', () => { rect(8,36,16,3,'#3a4a2a'); rect(40,36,16,3,'#3a4a2a'); rect(44,16,3,24,'rgba(140,40,30,.7)'); });
  face(T.face3, '#3b1d10', () => { rect(0,8,10,56,'#3b1d10'); rect(54,8,10,56,'#3b1d10'); rect(22,49,20,5,'#b0453f'); });
  tile(T.vest, () => { noise(150, 30); rect(0,0,64,3,'#333'); for (const x of [5,25,45]) { rect(x,32,15,22,'#6c6c5c'); rect(x,32,15,7,'#88886f'); rect(x+6,38,3,3,'#222'); }
    rect(10,0,8,30,'#555'); rect(46,0,8,30,'#555'); rect(22,10,20,12,'#777765'); });
  tile(T.metal, () => { noise(178, 30); for (let y = 6; y < 64; y += 14) rect(0,y,64,2,'rgba(0,0,0,.35)'); for (let y = 0; y < 64; y += 14) rect(0,y,64,1,'rgba(255,255,255,.4)'); blots(6,'rgba(0,0,0,.25)',6); });
  tile(T.wood, () => { noise(190, 26, [1,.82,.6]); for (let i = 0; i < 26; i++) rect(rnd()*50, rnd()*64, 6+rnd()*26, 2, 'rgba(70,30,8,.5)'); });
  tile(T.blood, () => { c.clearRect(ox,oy,64,64); for (let i = 0; i < 80; i++) { const a = rnd()*6.28, r = rnd()*rnd()*30, s = 2 + rnd()*9*(1-r/32); rect(32+Math.cos(a)*r-s/2, 32+Math.sin(a)*r-s/2, s, s, rnd()<.5 ? '#9a0c06' : '#6c0503'); } });
  const text = (s, x, y, size, col) => { c.fillStyle = col; c.font = `bold ${size}px sans-serif`; c.textAlign = 'center'; c.fillText(s, ox+x, oy+y); };
  tile(T.poster, () => { noise(214, 24, [1,.95,.8]); text('MISSING', 32, 14, 12, '#8a0f0a'); rect(18,18,28,28,'#59524a'); rect(25,22,14,14,'#b9a793'); rect(22,37,20,9,'#35302b'); for (let y = 50; y < 62; y += 4) rect(10,y,44,2,'#4a443c'); });
  tile(T.sign, () => { rect(0,0,64,64,'#8e1a12'); rect(3,3,58,58,'#d8cfae'); text('QUARANTINE', 32, 24, 9.2, '#8e1a12'); text('ZONE', 32, 42, 16, '#111'); text('KEEP OUT', 32, 55, 10, '#111'); });
  tile(T.fire, () => { c.clearRect(ox,oy,64,64); for (let i = 0; i < 46; i++) { const y = rnd()*52, w = 4 + y/4; rect(32 - w/2 + (rnd()-.5)*(y*.7), 8+y, w, w, y > 36 ? '#ffe27a' : y > 18 ? '#ff9a1f' : '#e2440f'); } });
  tile(T.energy, () => { noise(220, 60); for (let i = 0; i < 5; i++) crack('#fff'); });
  tile(T.paint, () => { noise(200, 16); rect(0,0,64,4,'rgba(255,255,255,.5)'); rect(31,6,2,58,'rgba(0,0,0,.45)'); rect(22,28,8,3,'#222'); blots(10,'rgba(90,40,10,.55)',10); });
  tile(T.hazard, () => { rect(0,0,64,64,'#d3a617'); c.fillStyle = '#17150f'; for (let x = -64; x < 64; x += 24) { c.beginPath(); c.moveTo(ox+x,oy+64); c.lineTo(ox+x+12,oy+64); c.lineTo(ox+x+76,oy); c.lineTo(ox+x+64,oy); c.fill(); } });
  tile(T.skyline, () => { c.clearRect(ox,oy,64,64); for (let x = 0; x < 64;) { const w = 5 + rnd()*9, h = 14 + rnd()*40; rect(x, 64-h, w, h, '#fff');
    for (let y = 68-h; y < 60; y += 6) if (rnd() < .18) rect(x+2, y, 2, 2, '#ffe9a0'); x += w; } });
  tile(T.moon, () => { c.clearRect(ox,oy,64,64); c.fillStyle = '#eee8d2'; c.beginPath(); c.arc(ox+32,oy+32,28,0,7); c.fill(); c.fillStyle = 'rgba(120,115,95,.45)'; for (const [x,y,r] of [[22,24,7],[40,38,9],[36,18,4],[24,44,5]]) { c.beginPath(); c.arc(ox+x,oy+y,r,0,7); c.fill(); } });
  tile(T.dirt, () => { noise(120, 60, [1,.84,.6]); blots(12,'rgba(0,0,0,.3)'); });
  tile(T.shutter, () => { noise(150, 24); for (let y = 0; y < 64; y += 6) { rect(0,y,64,2,'rgba(0,0,0,.45)'); rect(0,y+2,64,1,'rgba(255,255,255,.3)'); } blots(8,'rgba(110,40,8,.45)',12); });

  tile(T.leaves, () => { c.clearRect(ox,oy,64,64); for (let i = 0; i < 190; i++) { const v = 90 + rnd()*130; const a = rnd()*6.3, q = Math.sqrt(rnd())*28; rect(30+Math.cos(a)*q, 30+Math.sin(a)*q, 4, 3, rgb(v*.55, v, v*.45)); } });
  tile(T.tile, () => { noise(196, 14); for (let i = 0; i < 64; i += 16) { rect(i,0,1,64,'#6d7270'); rect(0,i,64,1,'#6d7270'); } blots(5,'rgba(90,70,30,.3)',10); blots(2,'rgba(120,10,5,.55)',8); });
  tile(T.water, () => { noise(110, 26, [.7,.95,1]); for (let i = 0; i < 30; i++) rect(rnd()*56, rnd()*62, 4+rnd()*10, 1, 'rgba(255,255,255,.3)'); });
  tile(T.container, () => { noise(180, 20); for (let x = 0; x < 64; x += 8) { rect(x,0,3,64,'rgba(0,0,0,.35)'); rect(x+3,0,1,64,'rgba(255,255,255,.3)'); } rect(0,0,64,4,'#555'); rect(0,60,64,4,'#555'); blots(8,'rgba(100,40,5,.4)',10); });
  tile(T.grass, () => { noise(110, 55, [.8,1,.6]); for (let i = 0; i < 80; i++) rect(rnd()*63, rnd()*59, 1, 3+rnd()*3, 'rgba(160,200,90,.6)'); blots(6,'rgba(60,40,20,.35)',12); });
  tile(T.thatch, () => { noise(140, 30, [1,.8,.45]); for (let i = 0; i < 130; i++) rect(rnd()*63, rnd()*56, 1, 4+rnd()*8, rnd()<.5 ? 'rgba(60,35,8,.6)' : 'rgba(255,220,130,.4)'); for (let y = 15; y < 64; y += 16) rect(0,y,64,2,'rgba(30,15,0,.55)'); });
  tile(T.fence, () => { c.clearRect(ox,oy,64,64); for (let k = -64; k < 64; k += 12) for (let i = 0; i < 64; i++) { const x = k + i; if (x >= 0 && x < 64) { rect(x, i, 2, 1, '#c9ccd0'); rect(x, 63-i, 2, 1, '#9a9ea4'); } } rect(0,0,64,3,'#ddd'); });

  // papan nama: tile diregangkan 4x mendatar, jadi hurufnya digambar ramping
  const plate = (id, label, bg, fg) => tile(id, () => {
    rect(0,0,64,64,bg); rect(1,4,62,3,fg); rect(1,57,62,3,fg);
    c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillStyle = fg;
    c.save(); c.translate(ox+32, oy+46); c.scale(Math.min(.3, 58/c.measureText(label).width), 1); c.fillText(label, 0, 0); c.restore();
  });
  plate(T.pharmacy, 'PHARMACY', '#e8f2e8', '#14803a'); plate(T.ranger, 'RANGER POST', '#d9c79a', '#4a2c10'); plate(T.exit, 'EXIT STAIRS', '#14803a', '#ffffff');
  plate(T.records, 'RECORDS', '#dfe6e8', '#20343c'); plate(T.labsign, 'LAB ZERO', '#d3a617', '#17150f');
  plate(T.sale, 'SALE 100% OFF', '#d81b4a', '#fff3a0'); plate(T.onair, 'ON AIR', '#9c0d0d', '#ffffff'); plate(T.form, 'FORM 27-B HERE', '#e9e2c4', '#3a2c14'); plate(T.fun, 'FUN IS MANDATORY', '#f2c200', '#7a0f50');

  R.texture(cv);
  return T;
})();
