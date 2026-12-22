'use strict';
/* Adegan dialog bergaya novel visual dengan potret piksel tiap tokoh. */
const Dialog = (() => {
  // warna nama, kulit, rambut, penutup kepala, baju, ciri
  const CAST = {
    'Kapten Arya':    ['#ffd76a','#c98e66','#1c130e','#49552f','#3f4a2c','beard'],
    'Raka':           ['#8fd6a0','#d29a72','#241a12','#5b7040','#4a5c34',''],
    'Dewi':           ['#8fc4ff','#d9a47e','#3b1d10','#43546a','#384658','long'],
    'Bima':           ['#e0b36a','#a8704c','#0f0c0a',null,'#6a5a34','big'],
    'Sari':           ['#ffffff','#dcae8a','#14100e','#d8d8d0','#c4c4ba','long cross'],
    'Jaka':           ['#ff9d76','#d7a17a','#2a1c10','#6a4630','#7a4c34','young'],
    'Dr. Laras':      ['#9ff0e0','#e0b292','#4a3426',null,'#e8eef0','long glasses'],
    'Jenderal Surya': ['#ff5a4a','#b9876c','#b8b8b0','#26331f','#2c3a22','old general'],
    'Pilot Garuda-2': ['#7fd8ff','#c99a74','#222','#2d6f8a','#2b4a56','pilot'],
    'Komando':        ['#ff7b6b','#222','#111','#181818','#141414','shadow'],
  };
  const faces = {};
  function portrait(who) {
    if (faces[who]) return faces[who];
    const cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const g = cv.getContext('2d'), r = (x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h); };
    const c = CAST[who];
    r(0,0,32,32,'#15161b');
    if (!c) {   // narator, rekaman, berkas
      if (who === 'Narator') { r(7,7,18,18,'#5a1612'); r(10,10,12,9,'#d8cfae'); r(12,19,8,4,'#d8cfae'); r(12,13,3,3,'#e02010'); r(17,13,3,3,'#e02010'); }
      else { r(8,5,16,22,'#d8cfae'); for (let y = 9; y < 24; y += 3) r(10,y,12,1,'#4a443c'); r(10,6,8,2,'#8e1a12'); }
      return faces[who] = cv.toDataURL();
    }
    const [, skin, hair, cap, cloth, tags = ''] = c, has = t => tags.includes(t);
    for (let y = 0; y < 32; y += 2) r(0,y,32,1,'#1c1e25');
    if (has('long')) { r(7,9,18,19,hair); }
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
  let lines = [], at = 0, shown = 0, timer = null, done = null;
  function line() {
    const [who, text] = lines[at];
    $('img').src = portrait(who); const name = $('b'); name.textContent = who; name.style.color = color(who);
    $('small').textContent = `${at+1}/${lines.length} · ketuk untuk lanjut`;
    const out = $('p'), voice = 300 + [...who].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 500;
    shown = 0; out.textContent = ''; clearInterval(timer);
    timer = setInterval(() => {
      out.textContent = text.slice(0, ++shown);
      if (shown % 3 === 0) SFX.blip(voice);
      if (shown >= text.length) { clearInterval(timer); timer = null; }
    }, 24);
  }
  function next() {
    if (!done) return;
    if (timer) { clearInterval(timer); timer = null; $('p').textContent = lines[at][1]; return; }
    if (++at < lines.length) line(); else finish();
  }
  function finish() {
    if (!done) return;
    clearInterval(timer); timer = null; root.classList.add('hidden');
    const fn = done; done = null; fn();
  }
  function play(title, script, onDone) {
    lines = script; at = 0; done = onDone; root.classList.remove('hidden'); $('h3').textContent = title; line();
  }
  root.addEventListener('click', e => { SFX.init(); if (e.target.closest('button')) finish(); else next(); });
  addEventListener('keydown', e => {
    if (!done) return;
    if (e.code === 'Escape') finish(); else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); next(); }
  });
  return { play, portrait, color, get open() { return !!done; } };
})();
