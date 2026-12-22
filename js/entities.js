'use strict';
/* Jenis zombie, senjata, regu bot, dan model 3D-nya. */
const ZTYPES = {
  walker:  { name:'Mayat Berjalan', hp:100, spd:1.7, dmg:12, s:1,    skin:[.36,.45,.28], cloth:[.18,.2,.24], eye:[1,.15,.05], pts:60 },
  runner:  { name:'Pelari',         hp:70,  spd:4.3, dmg:10, s:.95,  skin:[.55,.5,.42],  cloth:[.35,.07,.06], eye:[1,.9,.1],  pts:80 },
  crawler: { name:'Perayap',        hp:65,  spd:2.8, dmg:9,  s:.9,   skin:[.45,.34,.34], cloth:[.12,.1,.09], eye:[1,1,1],    pts:80 },
  spitter: { name:'Peludah Asam',   hp:120, spd:1.6, dmg:9,  s:1.05, skin:[.3,.55,.15],  cloth:[.14,.18,.1], eye:[.6,1,.1],  pts:100 },
  bomber:  { name:'Peledak',        hp:110, spd:2.3, dmg:45, s:1.15, skin:[.55,.28,.2],  cloth:[.2,.14,.1],  eye:[1,.5,0],   pts:100 },
  screamer:{ name:'Penjerit',       hp:90,  spd:2,   dmg:8,  s:1.1,  skin:[.72,.72,.76], cloth:[.5,.5,.52],  eye:[.3,.8,1],  pts:120 },
  brute:   { name:'Algojo',         hp:800, spd:1.5, dmg:30, s:1.75, skin:[.38,.3,.26],  cloth:[.14,.15,.1], eye:[1,0,0],    pts:400 },
  boss:    { name:'Jenderal Surya', hp:16000,spd:2.2, dmg:34, s:2.5,  skin:[.42,.2,.24],  cloth:[.1,.16,.09], eye:[1,.8,0],   pts:3000 },
};
const WEAPONS = {
  pistol: { name:'Pistol G9',       dmg:38, rate:.24, mag:15,  res:Infinity, spread:.008, pellets:1, reload:1.1 },
  smg:    { name:'SMG Kilat',       dmg:27, rate:.07, mag:35,  res:210, spread:.035, pellets:1, reload:1.6, auto:1 },
  rifle:  { name:'Senapan AR-7',    dmg:46, rate:.11, mag:30,  res:180, spread:.018, pellets:1, reload:1.8, auto:1 },
  shotgun:{ name:'Shotgun Gempur',  dmg:30, rate:.75, mag:8,   res:48,  spread:.085, pellets:9, reload:2.2 },
  lmg:    { name:'Mitraliur Badak', dmg:44, rate:.085,mag:100, res:300, spread:.04,  pellets:1, reload:3.4, auto:1 },
  sniper: { name:'Penembak Runduk', dmg:450,rate:1.1, mag:5,   res:30,  spread:.001, pellets:1, reload:2.5, pierce:1 },
  asura:  { name:'Meriam ASURA',    dmg:220,rate:.22, mag:24,  res:96,  spread:.012, pellets:1, reload:2,   auto:1, pierce:1 },
};
const SQUAD = [
  { name:'Raka', role:'Penyerbu',  dmg:30, rate:.22, range:24, hp:150, col:[.2,.32,.2] },
  { name:'Dewi', role:'Runduk',    dmg:130,rate:1.3, range:40, hp:120, col:[.16,.24,.34] },
  { name:'Bima', role:'Berat',     dmg:24, rate:.13, range:20, hp:240, col:[.3,.26,.16] },
  { name:'Sari', role:'Medis',     dmg:22, rate:.32, range:18, hp:140, col:[.42,.42,.4] },
  { name:'Jaka', role:'Pendobrak', dmg:95, rate:.9,  range:11, hp:180, col:[.34,.16,.12] },
];

// balok relatif terhadap badan yang menghadap arah yaw (depan = +z lokal)
function part(e, ox, oy, oz, w, h, d, c, glow, pitch) {
  const cy = Math.cos(e.yaw), sy = Math.sin(e.yaw);
  R.box(e.x + ox*cy + oz*sy, oy, e.z - ox*sy + oz*cy, w, h, d, c, e.yaw, glow, pitch);
}

function drawZombie(z, t) {
  const T = ZTYPES[z.type], s = T.s, sw = Math.sin(z.walk)*.35;
  const skin = z.flash > 0 ? [1,.5,.4] : T.skin, blood = [.4,.02,.02], bone = [.8,.76,.62];
  if (z.type === 'crawler') {
    part(z, 0, .35, 0, .55, .3, .9, T.cloth);
    part(z, 0, .5, .6, .4, .36, .4, skin);
    for (const x of [-1,1]) { part(z, x*.11, .56, .81, .07, .06, .02, T.eye, 1);
      part(z, x*.45, .2 + Math.max(0, sw*x)*.3, .4 + sw*x*.5, .16, .16, .8, skin); }
    part(z, 0, .52, -.1, .12, .12, .7, bone);
    return;
  }
  for (const x of [-1,1]) part(z, x*.17*s, .42*s, sw*x*s, .22*s, .84*s, .24*s, T.cloth, 0, -sw*x);
  part(z, 0, 1.15*s, .05*s, .62*s, .68*s, .36*s, T.cloth, 0, .22);
  part(z, .1*s, 1.2*s, .25*s, .25*s, .36*s, .03, blood);
  for (let i = 0; i < 3; i++) part(z, -.14*s, (1.06 + i*.1)*s, .25*s, .2*s, .035*s, .03, bone);
  const jerk = Math.sin(t*9 + z.id)*.04;
  part(z, jerk*s, 1.67*s, .17*s, .4*s, .42*s, .38*s, skin);
  part(z, jerk*s, 1.49*s, .37*s, .24*s, .1*s + Math.abs(Math.sin(t*4 + z.id))*.08*s, .03, [.07,0,0]);
  part(z, jerk*s, 1.54*s, .385*s, .2*s, .03*s, .02, bone);
  for (const x of [-1,1]) {
    part(z, (x*.1 + jerk)*s, 1.73*s, .37*s, .08*s, .06*s, .03, T.eye, 1);
    part(z, x*.42*s, (1.3 + sw*x*.25)*s, .38*s, .15*s, .15*s, .8*s, skin, 0, x > 0 ? .15 : -.1);
    part(z, x*.42*s, (1.25 + sw*x*.25)*s, .8*s, .2*s, .08*s, .14*s, blood);
  }
  if (z.type === 'bomber') { const p = 1 + Math.sin(t*10)*.12; part(z, 0, 1.05*s, .22*s, .5*p, .46*p, .42*p, [1,.45,.05], 1); }
  if (z.type === 'spitter') for (let i = 0; i < 3; i++) part(z, (i-1)*.2, 1.45*s, -.22, .2, .2, .2, [.5,1,.1], 1);
  if (z.type === 'screamer') part(z, 0, 1.9*s, .1*s, .48*s, .1*s, .48*s, [.05,.04,.04]);
  if (z.type === 'brute') for (const x of [-1,1]) part(z, x*.45*s, 1.55*s, 0, .35*s, .25*s, .45*s, [.25,.25,.27]);
  if (z.type === 'boss') { for (const x of [-1,1]) { part(z, x*.45*s, 1.52*s, 0, .3*s, .12*s, .4*s, [.8,.65,.2]);
      part(z, x*.2*s, 2*s, .12*s, .08*s, .3*s, .08*s, bone); }
    for (let i = 0; i < 4; i++) part(z, 0, (.95+i*.2)*s, -.25*s, .1*s, .08*s, .35*s, [.6,.08,.1]); }
}

function drawSoldier(b) {
  if (b.down) { part(b, 0, .25, 0, .55, .35, 1.3, b.col); part(b, 0, .3, .8, .3, .3, .3, [.7,.52,.4]);
    R.box(b.x, 1.3, b.z, .18, .5, .18, [1,.1,.1], 0, 1); R.box(b.x, 1.3, b.z, .5, .18, .18, [1,.1,.1], 0, 1); return; }
  const sw = Math.sin(b.walk)*.3, dark = [.07,.08,.08];
  for (const x of [-1,1]) part(b, x*.15, .42, sw*x, .22, .84, .24, dark, 0, -sw*x);
  part(b, 0, 1.15, 0, .58, .66, .34, b.col);
  part(b, 0, 1.15, .02, .44, .48, .4, dark);
  part(b, 0, 1.66, 0, .32, .34, .32, [.7,.52,.4]);
  part(b, 0, 1.85, 0, .4, .16, .4, b.col);
  part(b, 0, 1.69, .17, .28, .07, .02, dark);
  for (const x of [-1,1]) part(b, x*.34, 1.2, .2, .14, .14, .55, b.col);
  part(b, .14, 1.2, .6, .1, .16, .9, dark);
  if (b.fx > 0) part(b, .14, 1.22, 1.15, .18, .18, .18, [1,.85,.3], 1);
  R.box(b.x, 2.25, b.z, .12, .12, .12, [.2,1,.4], 0, 1);
}
