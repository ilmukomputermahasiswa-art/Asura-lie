'use strict';
/* Data senjata, model 3D, ikon, gacha, dan penyimpanan. Gacha hanya memakai koin dari bermain. */
const RARITY = [
  { name:'Biasa',      en:'Common',      col:'#aab0b6', rate:55, box:35, refund:30 },
  { name:'Langka',     en:'Rare',     col:'#4aa3ff', rate:30, box:35, refund:60 },
  { name:'Epik',       en:'Epic',       col:'#c077ff', rate:12, box:22, refund:150 },
  { name:'Legendaris', en:'Legendary', col:'#ffb42e', rate:3,  box:8,  refund:400 },
];
const STEEL=[.55,.57,.62], DARK=[.3,.31,.34], BLACK=[.17,.17,.19], WOOD=[.75,.46,.24], OLIVE=[.42,.48,.28], TAN=[.72,.62,.42],
      WHITE=[.85,.9,.95], GOLD=[1,.76,.25], RED=[.7,.14,.1], PURPLE=[.62,.2,.95], CYAN=[.3,.85,1], ORANGE=[1,.5,.08], GREEN=[.4,1,.3];
const W = (name, r, cls, dmg, rate, mag, res, spread, reload, more) => ({ name, r, cls, dmg, rate, mag, res, spread, reload, pellets:1, ...more });
const WEAPONS = {
  g9:       W('Pistol G9',        0,'pistol',  40, .24, 15, Infinity, .008, 1.1, { skin:[DARK,BLACK] }),
  revolver: W('Sheriff Revolver', 0,'revolver',110,.5,   6,  60, .006, 1.8, { skin:[STEEL,WOOD] }),
  mpkilat:  W('Flash SMG',        0,'smg',     27, .075, 32, 224, .034, 1.6, { auto:1, skin:[DARK,BLACK] }),
  ar7:      W('AR-7 Kalamaya',    0,'rifle',   46, .115, 30, 210, .018, 1.8, { auto:1, skin:[DARK,BLACK] }),
  pompa:    W('Old Shotgun',      0,'shotgun', 30, .85,  6,  48, .08,  2.2, { pellets:8, skin:[DARK,WOOD] }),
  dual:     W('Twin Pistols',    1,'pistol',  40, .15,  30, 240, .02,  1.7, { pellets:2, dual:1, skin:[STEEL,BLACK] }),
  tawon:    W('Wasp SMG',        1,'smg',     30, .052, 50, 350, .036, 1.7, { auto:1, skin:[TAN,BLACK] }),
  rimba:    W('KR-47 Jungle',      1,'rifle',   62, .12,  30, 210, .024, 2,   { auto:1, skin:[DARK,WOOD] }),
  gempur:   W('Breacher Shotgun',   1,'shotgun', 30, .34,  10, 80,  .09,  2.4, { pellets:9, auto:1, skin:[OLIVE,BLACK] }),
  elang:    W('Dusk Eagle',      1,'sniper',  420,1.05, 6,  42,  .001, 2.4, { pierce:1, scope:1, skin:[TAN,WOOD] }),
  badak:    W('Rhino LMG',  2,'lmg',     52, .085, 100,400, .038, 3.4, { auto:1, skin:[OLIVE,BLACK] }),
  hantu:    W('Night Ghost',      2,'sniper',  900,.9,   6,  48,  .001, 2.2, { pierce:1, scope:1, skin:[BLACK,PURPLE] }),
  trisula:  W('Trident Burst',    2,'rifle',   74, .34,  36, 216, .012, 1.7, { auto:1, burst:3, skin:[STEEL,RED] }),
  mortir:   W('Pocket Mortar',      2,'launcher',320,.75,  6,  36,  .01,  2.8, { boom:4.2, speed:24, skin:[OLIVE,TAN] }),
  panah:    W('Blast Crossbow',    2,'crossbow',420,.9,   1,  40,  .002, 1.1, { boom:3.6, speed:42, skin:[BLACK,RED] }),
  naga:     W('Dragonfire Minigun', 3,'minigun', 40, .045, 200,600, .045, 4,   { auto:1, fx:'burn', skin:[BLACK,ORANGE] }),
  halilintar:W('Thunderbolt',      3,'tesla',   130,.2,   40, 200, .01,  2.2, { auto:1, fx:'chain', skin:[WHITE,CYAN] }),
  asura:    W('ASURA Cannon',     3,'asura',   260,.17,  30, 180, .01,  2,   { auto:1, pierce:1, skin:[BLACK,PURPLE] }),
  beku:     W('Frost Emerald',      3,'freeze',  90, .09,  80, 400, .02,  2.4, { auto:1, pierce:1, fx:'slow', skin:[WHITE,CYAN] }),
  gunung:   W('Landslide',     3,'rocket',  1400,1.2, 3,  18,  .004, 3,   { boom:6.5, speed:30, skin:[OLIVE,RED] }),
  kapak:    W('Fire Axe',        0,'axe',     170, .62, 1,  Infinity, 0, 1,   { auto:1, melee:1, skin:[RED,WOOD] }),
  molotov:  W('Molotov Cocktail',1,'molotov', 90,  .8,  1,  9,   0,    .9,  { skin:[GREEN,WHITE] }),
  gergaji:  W('Chainsaw',        2,'chainsaw',34,  .09, 120,360, 0,    2.6, { auto:1, melee:1, skin:[ORANGE,BLACK] }),
  katana:   W('Katana',            2,'katana',  260, .36, 1,  Infinity, 0, 1,   { auto:1, melee:1, skin:[[.82,.86,.92],RED] }),
  semprot:  W('Flamethrower',    2,'flame',   13,  .06, 120,360, 0,    3,   { auto:1, skin:[RED,DARK] }),
};

/* Model: daftar bagian [jenis, x,y,z, lebar/radius, tinggi, panjang, warna, tekstur, glow]. Moncong ke arah -z. */
const MODELS = {};
function weaponModel(id) {
  if (MODELS[id]) return MODELS[id];
  const w = WEAPONS[id], [a, b] = w.skin, parts = [];
  const B = (x,y,z,sx,sy,sz,col,tex = TX.metal,glow = 0) => parts.push(['b',x,y,z,sx,sy,sz,col,tex,glow]);
  const C = (x,y,z,r,len,col,tex = TX.metal,glow = 0) => parts.push(['c',x,y,z,r,r,len,col,tex,glow]);
  const grip = col => B(0,-.075,.02,.038,.1,.055,col || b, TX.wood);
  let muzzle = -.5;
  switch (w.cls) {
    case 'pistol': B(0,.01,-.09,.048,.052,.25,a); B(0,-.028,-.07,.04,.03,.17,b); grip(); B(0,.045,.02,.012,.02,.02,BLACK); B(0,.045,-.2,.012,.02,.012,BLACK); muzzle = -.23; break;
    case 'revolver': C(0,.02,-.19,.02,.24,a); B(0,0,-.19,.018,.022,.22,a); C(0,.0,-.04,.042,.085,a); B(0,.01,.03,.044,.07,.07,a); grip(b); muzzle = -.32; break;
    case 'smg': B(0,0,-.1,.058,.085,.3,a); C(0,.012,-.3,.018,.14,BLACK); B(0,-.13,-.13,.036,.18,.055,b); grip(); B(0,0,.14,.02,.02,.2,BLACK); B(0,-.03,.24,.03,.09,.03,BLACK); B(0,.06,-.06,.02,.03,.09,BLACK); muzzle = -.38; break;
    case 'rifle': B(0,0,-.08,.06,.09,.3,a); B(0,-.005,-.31,.062,.065,.18,b === BLACK ? DARK : b, b === WOOD ? TX.wood : TX.metal);
      C(0,.012,-.5,.014,.22,BLACK); B(0,.06,-.56,.012,.05,.012,BLACK); B(0,.064,-.05,.016,.03,.14,BLACK); B(0,-.1,-.13,.04,.11,.075,BLACK); B(0,-.19,-.155,.04,.08,.07,BLACK);
      grip(BLACK); B(0,-.015,.17,.045,.08,.22,b, b === WOOD ? TX.wood : TX.metal); B(0,-.03,.29,.05,.12,.03,BLACK); muzzle = -.62; break;
    case 'shotgun': C(0,.025,-.33,.022,.48,a); C(0,-.028,-.29,.019,.38,a); B(0,-.028,-.3,.058,.052,.15,b,TX.wood); B(0,0,-.02,.058,.092,.18,a);
      grip(b); B(0,-.035,.17,.045,.085,.2,b,TX.wood); B(0,.052,-.55,.008,.012,.012,GOLD,0,1); muzzle = -.59; break;
    case 'sniper': B(0,-.01,-.05,.056,.08,.34,a); C(0,.01,-.46,.015,.5,BLACK); C(0,.01,-.72,.024,.07,BLACK); C(0,.092,-.07,.031,.24,BLACK); C(0,.092,-.2,.038,.04,BLACK);
      C(0,.092,-.224,.03,.006,CYAN,0,1); B(0,.052,-.12,.016,.04,.02,BLACK); B(0,.052,0,.016,.04,.02,BLACK); B(0,-.09,-.06,.036,.08,.06,BLACK); grip(BLACK);
      B(0,-.03,.2,.05,.09,.26,b,TX.wood); if (b === PURPLE) B(.03,0,-.1,.004,.014,.28,PURPLE,TX.energy,1); muzzle = -.76; break;
    case 'lmg': B(0,0,-.07,.085,.12,.34,a); C(0,.015,-.4,.03,.3,DARK); C(0,.015,-.6,.015,.12,BLACK); for (let i = 0; i < 4; i++) C(0,.015,-.3-i*.065,.038,.012,BLACK);
      B(-.02,-.14,-.09,.1,.13,.13,OLIVE); B(0,.09,-.12,.02,.02,.16,BLACK); grip(BLACK); B(0,-.02,.19,.055,.1,.18,b); muzzle = -.67; break;
    case 'launcher': C(0,.02,-.32,.058,.34,a,TX.paint); C(0,.02,-.495,.066,.03,BLACK); C(0,-.005,-.07,.085,.14,b,TX.rust); B(0,.01,.06,.07,.09,.12,a); grip(BLACK); B(0,-.02,.18,.04,.08,.14,BLACK); B(0,.1,-.25,.012,.05,.02,BLACK); muzzle = -.52; break;
    case 'crossbow': B(0,0,-.14,.048,.06,.42,a); B(0,.01,-.34,.46,.022,.03,b); B(-.2,.01,-.31,.1,.018,.03,BLACK); B(.2,.01,-.31,.1,.018,.03,BLACK); C(0,.048,-.22,.009,.34,TAN,TX.wood); B(0,.048,-.4,.032,.032,.05,RED,TX.energy,1); grip(BLACK); B(0,-.02,.14,.045,.08,.16,a); muzzle = -.42; break;
    case 'minigun': B(0,-.02,.02,.14,.14,.24,a); C(0,-.01,-.18,.072,.06,DARK); for (let i = 0; i < 6; i++) C(Math.cos(i*1.047)*.043, -.01+Math.sin(i*1.047)*.043, -.42, .014,.46,STEEL);
      C(0,-.01,-.62,.068,.028,DARK); B(0,.1,-.02,.022,.022,.2,BLACK); B(0,-.14,.06,.11,.09,.14,OLIVE,TX.hazard); grip(BLACK); B(.075,-.02,.02,.008,.05,.18,ORANGE,TX.energy,1); muzzle = -.67; break;
    case 'tesla': B(0,0,-.05,.085,.1,.3,a); C(0,.01,-.34,.022,.3,DARK); for (let i = 0; i < 4; i++) C(0,.01,-.24-i*.07,.058-i*.006,.02,b,TX.energy,1); C(0,.01,-.52,.03,.03,WHITE,0,1); C(0,.08,-.02,.03,.16,b,TX.energy,1); grip(BLACK); B(0,-.02,.17,.05,.08,.15,a); muzzle = -.55; break;
    case 'asura': B(0,0,-.08,.095,.115,.34,a); B(0,.0,-.1,.102,.035,.18,b,TX.energy,1); C(0,.01,-.36,.04,.2,DARK); for (const [x,y] of [[0,.07],[-.06,-.03],[.06,-.03]]) { B(x,y,-.48,.022,.022,.22,a); B(x,y,-.6,.014,.014,.04,b,0,1); }
      C(0,.01,-.48,.02,.05,[1,.6,1],TX.energy,1); B(0,.085,-.02,.02,.04,.16,GOLD); grip(BLACK); B(0,-.02,.18,.06,.1,.16,a); muzzle = -.63; break;
    case 'freeze': B(0,0,-.08,.08,.1,.32,a); C(0,-.085,-.1,.045,.22,b,TX.energy,1); C(0,.01,-.36,.035,.24,STEEL); C(0,.01,-.49,.055,.04,a); C(0,.01,-.52,.028,.02,b,0,1); for (const x of [-.05,.05]) B(x,.02,-.3,.008,.05,.18,b,TX.energy,1); grip(BLACK); B(0,-.02,.17,.05,.08,.16,a); muzzle = -.54; break;
    case 'katana': B(0,.008,-.5,.011,.05,.74,a,TX.metal,.35); B(0,.012,-.9,.01,.032,.07,a,TX.metal,.35); B(0,0,-.11,.07,.075,.022,GOLD); B(0,0,.02,.032,.042,.24,b,TX.cloth); B(0,0,.155,.038,.048,.03,GOLD);
      for (let i = 0; i < 4; i++) B(0,0,-.06+i*.055,.036,.046,.014,BLACK); muzzle = -.94; break;
    case 'axe': B(0,0,-.12,.034,.034,.46,b,TX.wood); B(0,0,.12,.044,.044,.05,BLACK); B(0,.055,-.32,.036,.14,.1,a,TX.paint); B(0,.14,-.32,.014,.035,.12,STEEL); B(0,-.045,-.32,.03,.05,.05,a,TX.paint); muzzle = -.4; break;
    case 'molotov': B(0,0,-.08,.085,.15,.085,a,TX.energy,.25); B(0,.1,-.08,.035,.06,.035,a); B(0,.15,-.08,.028,.05,.028,b,TX.cloth); B(0,.19,-.08,.035,.05,.035,ORANGE,TX.fire,1); B(0,-.01,-.035,.06,.06,.004,WHITE); muzzle = -.14; break;
    case 'chainsaw': B(0,0,.02,.11,.13,.22,a,TX.paint); B(.02,.1,0,.025,.025,.18,BLACK); B(.02,.07,-.08,.025,.07,.025,BLACK); B(0,-.01,-.34,.022,.08,.48,STEEL); B(0,-.01,-.59,.022,.05,.04,STEEL);
      for (let i = 0; i < 9; i++) { B(0,.038,-.14-i*.052,.028,.02,.022,DARK); B(0,-.058,-.14-i*.052,.028,.02,.022,DARK); } grip(BLACK); B(0,0,.16,.05,.06,.08,b); muzzle = -.6; break;
    case 'flame': C(0,.01,-.27,.028,.46,b); C(0,.01,-.52,.046,.07,BLACK); C(0,-.085,-.05,.066,.27,a,TX.paint); C(.095,-.055,.02,.045,.22,a,TX.paint); B(0,-.02,-.56,.018,.026,.02,[.3,.7,1],TX.fire,1); B(0,.05,-.2,.02,.04,.1,GOLD); grip(BLACK); B(0,-.02,.18,.045,.09,.14,BLACK); muzzle = -.57; break;
    case 'rocket': C(0,.04,-.16,.072,.72,a,TX.paint); C(0,.04,-.55,.088,.07,DARK); C(0,.04,.22,.088,.06,DARK); C(0,.04,-.62,.052,.08,b,TX.hazard); C(0,.04,-.68,.026,.05,b); B(0,.13,-.18,.028,.06,.09,BLACK); grip(BLACK); B(0,-.07,-.24,.032,.09,.04,BLACK); muzzle = -.72; break;
  }
  return MODELS[id] = { parts, muzzle };
}
function drawWeapon(id, spin = 0) {
  for (const [k,x,y,z,sx,sy,sz,col,tex,glow] of weaponModel(id).parts) {
    if (k === 'b') R.box(x,y,z,sx,sy,sz,col,tex,glow);
    else if (spin && WEAPONS[id].cls === 'minigun') { R.push(); R.translate(0,-.01,0); R.rotZ(spin); R.cyl(x,y+.01,z,sx,sy,sz,7,2,col,tex,glow); R.pop(); }
    else R.cyl(x,y,z,sx,sy,sz,8,2,col,tex,glow);
  }
}
const ICONS = {};
function weaponIcon(id) {
  if (ICONS[id]) return ICONS[id];
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 72;
  const g = cv.getContext('2d'), m = weaponModel(id);
  const boxes = m.parts.map(([k,x,y,z,sx,sy,sz,col,,glow]) => ({ x, y, z, h: k === 'b' ? sy : sx*2, l: sz, col, glow }));
  const min = a => Math.min(...boxes.map(a)), max = a => Math.max(...boxes.map(a));
  const x0 = min(p => -p.z - p.l/2), x1 = max(p => -p.z + p.l/2), y0 = min(p => p.y - p.h/2), y1 = max(p => p.y + p.h/2);
  const s = Math.min(148/(x1-x0), 62/(y1-y0));
  for (const p of boxes.sort((a, b) => a.x - b.x)) {
    g.fillStyle = `rgb(${p.col.map(v => Math.min(255, v*(p.glow ? 270 : 230) + 25) | 0)})`; g.strokeStyle = '#000a';
    const X = 80 + (-p.z - p.l/2 - (x0+x1)/2)*s, Y = 36 - (p.y + p.h/2 - (y0+y1)/2)*s;
    g.fillRect(X, Y, p.l*s, p.h*s); g.strokeRect(X, Y, p.l*s, p.h*s);
  }
  return ICONS[id] = cv.toDataURL();
}

const Store = (() => {
  const fresh = () => ({ diff:1, docs5:{}, unlocked5:0, endings5:{}, coins:1000, owned:{ g9:1, ar7:1, kapak:1, molotov:1, gergaji:1, semprot:1, katana:1 }, zunlocked:0, load:['g9','ar7'], pity:0, ver:60, gfx:'auto', autoLevel:null, lang:'en', music:true, sfx:true, unlocked:0, docs:{}, flags:{}, endings:{}, run:null });
  let data = fresh();
  try { const old = JSON.parse(localStorage.getItem('asura_save') || '{}'); if (!old.ver) delete old.lang; data = { ...data, ...old, ver:60 };
    // 6.0: empat senjata baru dibagikan gratis; bab terakhir bergeser dari nomor 8 ke 12
    for (const k of ['kapak','molotov','gergaji','semprot','katana']) data.owned[k] = data.owned[k] || 1;
    if (old.ver && old.ver < 60) { if (data.docs5?.[7]) { data.docs5[11] = true; delete data.docs5[7]; } if (Object.keys(data.endings5 || {}).length) data.unlocked5 = 11; }
  } catch {}
  const save = () => { try { localStorage.setItem('asura_save', JSON.stringify(data)); } catch {} };
  const ofRarity = r => Object.keys(WEAPONS).filter(k => WEAPONS[k].r === r);
  function roll(key) {
    let x = Math.random() * RARITY.reduce((s, r) => s + r[key], 0);
    for (let i = 0; i < 4; i++) if ((x -= RARITY[i][key]) < 0) return i;
    return 0;
  }
  const PRICE = { 1:100, 10:900 };
  function pull(n) {
    if (data.coins < PRICE[n]) return null;
    data.coins -= PRICE[n];
    const out = []; let high = false;
    for (let i = 0; i < n; i++) {
      let r = roll('rate');
      if (n === 10 && i === 9 && !high) r = Math.max(r, 2);          // 10x pasti dapat Epik+
      if (data.pity >= 39) r = 3;                                     // jaminan Legendaris
      data.pity = r === 3 ? 0 : data.pity + 1; high = high || r >= 2;
      const list = ofRarity(r), id = list[Math.random()*list.length | 0];
      const res = { id, isNew: !data.owned[id], refund: 0 };
      if (res.isNew) data.owned[id] = 1;
      else if (data.owned[id] < 5) data.owned[id]++;
      else { res.refund = RARITY[r].refund; data.coins += res.refund; }
      res.level = data.owned[id]; out.push(res);
    }
    save(); return out;
  }
  return { get data() { return data; }, save, pull, PRICE, roll, ofRarity };
})();
