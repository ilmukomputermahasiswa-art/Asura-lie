'use strict';
/* Jenis zombie, regu bot, dan model 3D bersendi. */
const ZTYPES = {
  walker:  { name:'Mayat Berjalan', hp:100, spd:1.7, dmg:12, s:1,    skin:[.62,.74,.48], cloth:[.34,.4,.5],  eye:[1,.2,.08], pts:60 },
  runner:  { name:'Pelari',         hp:70,  spd:4.3, dmg:10, s:.95,  skin:[.86,.76,.64], cloth:[.62,.16,.12], eye:[1,.9,.15], pts:80 },
  crawler: { name:'Perayap',        hp:65,  spd:2.8, dmg:9,  s:.95,  skin:[.76,.56,.56], cloth:[.3,.26,.22], eye:[1,1,1],    pts:80 },
  spitter: { name:'Peludah Asam',   hp:120, spd:1.6, dmg:9,  s:1.05, skin:[.52,.86,.3],  cloth:[.28,.36,.2], eye:[.7,1,.2],  pts:100 },
  bomber:  { name:'Peledak',        hp:110, spd:2.3, dmg:45, s:1.12, skin:[.9,.5,.36],   cloth:[.42,.3,.22], eye:[1,.55,0],  pts:100 },
  screamer:{ name:'Penjerit',       hp:90,  spd:2,   dmg:8,  s:1.08, skin:[.95,.95,1],   cloth:[.8,.8,.82],  eye:[.3,.8,1],  pts:120 },
  brute:   { name:'Algojo',         hp:900, spd:1.5, dmg:30, s:1.6,  skin:[.66,.52,.44], cloth:[.3,.32,.2],  eye:[1,0,0],    pts:400 },
  boss:    { name:'Jenderal Surya', hp:16000,spd:2.2,dmg:34, s:2.3,  skin:[.76,.36,.42], cloth:[.24,.36,.2], eye:[1,.8,0],   pts:3000 },
  raka:    { name:'Raka',           hp:7000, spd:3.6,dmg:26, s:1.45, skin:[.6,.8,.66],   cloth:[.4,.55,.3],  eye:[1,.2,.1],  pts:2000, boss:1 },
  stalker: { name:'Si Penjagal',    hp:1e9,  spd:3.5,dmg:45, s:1.9,  skin:[.5,.34,.34],  cloth:[.16,.08,.08],eye:[1,.05,.02],pts:0 },
  soldier: { name:'Tentara Varuna', hp:110,  spd:2.8,dmg:6,  s:1,    skin:[1,.92,.86],   cloth:[.3,.3,.34],  eye:[1,0,0],    pts:100, human:1, gun:'ar7',   range:15, burst:3, rest:1.9 },
  heavy:   { name:'Pasukan Berat',  hp:380,  spd:1.9,dmg:5,  s:1.14, skin:[1,.9,.82],    cloth:[.2,.2,.22],  eye:[1,0,0],    pts:250, human:1, gun:'badak', range:13, burst:8, rest:2.6 },
  marksman:{ name:'Penembak Jitu',  hp:80,   spd:2.3,dmg:24, s:1,    skin:[1,.9,.84],    cloth:[.36,.3,.22], eye:[1,0,0],    pts:200, human:1, gun:'elang', range:28, burst:1, rest:3.4 },
};
const SQUAD = [
  { name:'Raka', role:'Penyerbu',  gun:'g9',     dmg:30, rate:.22, range:24, hp:150, col:[.46,.62,.34], face:'face1' },
  { name:'Dewi', role:'Runduk',    gun:'elang',  dmg:130,rate:1.3, range:40, hp:120, col:[.4,.5,.62],   face:'face3' },
  { name:'Bima', role:'Berat',     gun:'badak',  dmg:24, rate:.13, range:20, hp:240, col:[.66,.58,.36], face:'face2' },
  { name:'Sari', role:'Medis',     gun:'mpkilat',dmg:22, rate:.32, range:18, hp:140, col:[.86,.86,.82], face:'face3' },
  { name:'Jaka', role:'Pendobrak', gun:'gempur', dmg:95, rate:.9,  range:11, hp:180, col:[.6,.4,.28],   face:'face1' },
];

const FACEZ = ['zface1','zface2','zface3'];
const limb = (x, y, z, a, fn) => { R.push(); R.translate(x, y, z); R.rotX(a); fn(); R.pop(); };

function zombieHead(z, T, skin, t) {
  R.cyl(0, 0, 0, .09, .08, .14, 6, 1, skin, TX.flesh);
  R.box(0, .2, .01, .32, .32, .3, skin, TX.flesh, 0, { front: TX[FACEZ[z.id % 3]], tx:.86, tz:.86 });
  R.box(0, .02 - Math.abs(Math.sin(t*4 + z.id))*.04, .06, .24, .09, .2, skin, TX.flesh, 0, { tx:1.1 });
  for (const x of [-1,1]) R.box(x*.075, .23, .16, .055, .04, .012, T.eye, 0, 1);
  if (z.id % 3) R.box(0, .37, -.03, .3, .06, .28, [.16,.11,.08], TX.cloth, 0, { tx:.7, tz:.7 });
}

function drawZombie(z, t) {
  const T = ZTYPES[z.type], s = T.s, sw = Math.sin(z.walk)*.55;
  if (T.human) return drawSoldier({ x:z.x, z:z.z, yaw:z.yaw, walk:z.walk, fx:z.fx || 0, col: z.flash > 0 ? [1,.5,.45] : T.cloth, face:'face2', gun:T.gun, enemy:1,
    scale:T.s, fall: z.fall, sink: z.sink, firing: z.seen }, t);
  const hot = z.flash > 0, frozen = z.slow > 0;
  const skin = hot ? [1.3,.7,.6] : frozen ? [.5,.8,1.3] : T.skin, cloth = hot ? [1,.5,.45] : frozen ? [.4,.65,1.1] : T.cloth, bone = [.95,.9,.74];
  R.push(); R.translate(z.x, 0, z.z); R.rotY(z.yaw);
  if (z.fall !== undefined) { R.translate(0, .16*z.fall - z.sink, 0); R.rotX(-1.5*z.fall*z.fall); }
  if (z.rise > 0) R.translate(0, -1.7*z.rise, 0);
  R.scale(s);
  if (z.type === 'crawler') {
    limb(0, .34, -.1, .08, () => { R.box(0, 0, 0, .42, .24, .7, cloth, TX.torn); R.box(0, .14, -.05, .07, .07, .6, bone); });
    limb(0, .46, .34, -.1, () => zombieHead(z, T, skin, t));
    for (const x of [-1,1]) {
      limb(x*.26, .36, .24, 0, () => { R.rotY(x*(.5 + sw*x*.5)); R.box(x*.04, -.02, .2, .12, .12, .42, skin, TX.flesh); R.box(x*.05, -.2, .46, .1, .34, .11, skin, TX.flesh); R.box(x*.05, -.35, .53, .14, .05, .18, skin, TX.flesh); });
      limb(x*.13, .28, -.45, 0, () => { R.rotY(-x*.18); R.box(0, -.12, -.28, .15, .14, .6, cloth, TX.cloth); });
    }
    R.pop(); return;
  }
  // kaki
  for (const x of [-1,1]) limb(x*.13, .9, 0, -sw*x, () => {
    R.box(0, -.21, 0, .19, .46, .21, cloth, TX.cloth, 0, { tx:1.12 });
    limb(0, -.43, 0, Math.max(0, Math.sin(z.walk + x*1.6))*.7, () => {
      R.box(0, -.2, 0, .14, .42, .16, cloth, TX.cloth, 0, { tx:1.15 }); R.box(0, -.43, .05, .17, .1, .28, [.22,.17,.13], TX.cloth);
    });
  });
  // badan bungkuk
  R.push(); R.translate(0, .9, 0); R.rotX(z.type === 'runner' ? .45 : .24); R.rotZ(Math.sin(z.walk*.5 + z.id)*.09);
  const wide = z.type === 'brute' || z.type === 'boss' ? 1.35 : 1;
  R.box(0, .06, 0, .36*wide, .18, .22, cloth, TX.cloth);
  R.box(0, .39, 0, .35*wide, .52, .24*wide, cloth, TX.cloth, 0, { front: TX.torn, tx:1.45, tz:1.15 });
  for (let i = 0; i < 4; i++) R.box(0, .18 + i*.13, -.15*wide, .07, .06, .07, bone, TX.flesh);
  if (z.type === 'bomber') { const p = 1 + Math.sin(t*10)*.12; R.cyl(0, .33, .15, .2*p, .2*p, .14, 9, 2, [1,.5,.08], TX.energy, 1); for (const x of [-.2,.16]) R.box(x, .52, .14, .12, .12, .1, [1,.75,.2], TX.energy, 1); }
  if (z.type === 'spitter') for (const [x,y,r] of [[-.14,.56,.14],[.13,.46,.11],[0,.3,.09]]) R.cyl(x, y, -.19, r, r*.4, .16, 8, 2, [.6,1,.2], TX.energy, 1);
  if (z.type === 'brute') for (const x of [-1,1]) { R.box(x*.4, .66, 0, .34, .2, .42, [.6,.6,.64], TX.rust, 0, { tx:.6 }); R.box(x*.4, .82, 0, .07, .18, .07, bone, 0, 0, { tx:.2, tz:.2 }); }
  limb(0, .66, .03, -.18, () => {
    R.rotZ(Math.sin(t*3.1 + z.id*2)*.14 + (Math.sin(t*9 + z.id) > .93 ? .3 : 0));
    zombieHead(z, T, skin, t);
    if (z.type === 'screamer') for (const x of [-1,1]) R.box(x*.19, .1, -.08, .1, .42, .1, [.1,.08,.08], TX.cloth, 0, { tx:.5 });
    if (z.type === 'boss') { R.cyl(0, .4, 0, .2, .17, .1, 10, 1, [.3,.45,.24], TX.cloth); R.box(0, .37, .17, .3, .04, .14, [.1,.1,.1]); R.box(0, .42, .17, .08, .08, .02, [1,.8,.2], 0, .8);
      for (const x of [-1,1]) R.cyl(x*.17, .46, -.02, .045, .004, .3, 6, 1, bone, TX.flesh); }
  });
  // lengan menjulur
  for (const x of [-1,1]) limb(x*.33*wide, .58, 0, (z.type === 'runner' ? -.7 + sw*x*1.2 : -1.35 + sw*x*.3) + (z.cool > .8 ? -.6 : 0), () => {
    R.rotZ(x*.12);
    R.box(0, -.16, 0, .13*wide, .36, .14*wide, cloth, TX.cloth);
    limb(0, -.33, 0, -.25, () => {
      R.box(0, -.15, 0, .1*wide, .32, .1*wide, skin, TX.flesh); R.box(0, -.34, 0, .13*wide, .12, .08, skin, TX.flesh);
      for (let i = -1; i <= 1; i++) R.box(i*.04, -.44, .01, .022, .1, .022, bone);
    });
  });
  if (z.type === 'raka') { R.box(0, .42, .02, .5, .34, .33, [.55,.56,.42], TX.vest); for (let i = 0; i < 4; i++) R.box(.32, .4 + i*.12, -.1, .06, .3, .06, bone, TX.flesh); }
  if (z.type === 'stalker') { R.box(0, .25, .17, .5, .8, .05, [.5,.08,.06], TX.torn); limb(.42, .1, .5, 0, () => { R.box(0, -.3, .1, .09, .9, .09, [.5,.4,.3], TX.wood); R.box(0, -.75, .25, .08, .3, .42, [.7,.6,.6], TX.rust); }); }
  if (z.type === 'boss') { for (const x of [-1,1]) R.box(x*.38, .68, 0, .28, .07, .3, [1,.8,.25], TX.metal); for (let i = 0; i < 4; i++) R.box(-.17 + i*.05, .48, .17, .035, .09, .012, i % 2 ? [1,.2,.1] : [1,.85,.3]);
    for (const x of [-1,1]) limb(x*.2, .45, -.18, 0, () => { R.rotZ(-x*1 + Math.sin(t*3 + x)*.25); R.cyl(0, .45, -.05, .07, .02, .9, 6, 1, [.8,.2,.26], TX.flesh); }); }
  R.pop();
  R.pop();
}

// prajurit: tim Asura, tentara musuh, dan NPC cutscene
function drawSoldier(b, time) {
  const col = b.col, dark = [.24,.25,.24], skin = [1,.95,.9], npc = b.npc;
  R.push(); R.translate(b.x, 0, b.z); R.rotY(b.yaw);
  if (b.scale) R.scale(b.scale);
  const fall = b.fall !== undefined ? b.fall : b.down ? 1 : 0;
  if (fall) { R.translate(0, .18*fall - (b.sink || 0), .4*fall); R.rotX(-1.52*fall*fall); }
  const still = fall > 0 || b.kneel, sw = still ? 0 : Math.sin(b.walk || 0)*.5;
  if (b.kneel) R.translate(0, -.38, 0);
  if (b.sit) R.translate(0, -.34, 0);
  const breathe = Math.sin(time*2 + (b.x || 0))*.012;
  for (const x of [-1,1]) limb(x*.13, .9, 0, b.kneel ? (x < 0 ? -1.5 : .15) : b.sit ? -1.5 : -sw*x, () => {
    R.box(0, -.21, 0, .2, .46, .23, col, TX.camo, 0, { tx:1.1 });
    limb(0, -.43, 0, b.kneel || b.sit ? 1.5 : fall ? 0 : Math.max(0, Math.sin((b.walk || 0) + x*1.6))*.65, () => { R.box(0, -.19, 0, .16, .4, .18, col, TX.camo, 0, { tx:1.12 }); R.box(0, -.42, .05, .19, .13, .3, dark, TX.cloth); });
  });
  R.push(); R.translate(0, .9 + breathe, 0); R.rotX(b.kneel ? .2 : .06);
  R.box(0, .05, 0, .38, .16, .25, dark, TX.cloth);
  R.box(0, .38, 0, .4, .52, .26, col, npc === 'coat' ? TX.cloth : TX.camo, 0, { tx:1.3 });
  if (npc !== 'coat') {
    R.box(0, .36, .015, .45, .4, .29, b.enemy ? [.3,.3,.32] : [.55,.56,.42], TX.vest, 0, { tx:1.06 });
    R.box(0, .38, -.21, .36, .42, .18, b.enemy ? [.25,.25,.27] : [.5,.5,.36], TX.sandbag, 0, { tx:.9 });
  } else R.box(0, .1, .02, .42, .5, .3, col, TX.cloth, 0, { tx:.9 });
  if (b.name === 'Sari') { R.box(0, .42, -.305, .17, .06, .01, [1,.1,.1], 0, .5); R.box(0, .42, -.306, .06, .17, .01, [1,.1,.1], 0, .5); }
  limb(0, .68, 0, fall ? 0 : b.talk ? Math.sin(time*9)*.07 : b.kneel ? .35 : b.phone ? .08 : Math.sin(time*.9 + (b.x || 0)*3)*.05, () => {
    if (!fall) R.rotY((b.head || 0) + (b.talk ? Math.sin(time*2.3)*.15 : Math.sin(time*.6 + (b.z || 0)*2)*.12));
    if (b.phone) R.rotZ(-.14);
    R.cyl(0, 0, 0, .085, .08, .14, 6, 1, [.95,.72,.56], TX.cloth);
    R.box(0, .17, .005, .27, .3, .27, skin, TX.cloth, 0, { front: TX[b.face], tx:.9, tz:.9 });
    if (npc === 'coat') { R.box(0, .3, -.04, .3, .13, .28, [.3,.2,.14], TX.cloth, 0, { tx:.8 }); R.box(0, .12, -.15, .26, .3, .08, [.3,.2,.14], TX.cloth); }
    else if (npc === 'general') { R.cyl(0, .34, 0, .19, .16, .1, 10, 1, [.3,.45,.24], TX.cloth); R.box(0, .31, .17, .28, .03, .14, [.1,.1,.1]); R.box(0, .37, .16, .07, .07, .02, [1,.8,.2], 0, .6); }
    else { R.cyl(0, .32, -.005, .19, .1, .13, 10, 1, b.enemy ? [.2,.2,.22] : col, TX.camo); R.cyl(0, .265, -.005, .2, .2, .025, 10, 1, dark, TX.cloth); }
    if (b.enemy) R.box(0, .13, .145, .24, .1, .03, [.14,.14,.15], TX.metal), R.box(.06, .19, .15, .05, .025, .01, [1,.15,.1], 0, 1), R.box(-.06, .19, .15, .05, .025, .01, [1,.15,.1], 0, 1);
  });
  const hasGun = b.gun && !fall && !b.phone;
  const g = b.talk && !b.phone ? b.gesture | 0 : -1, wave = Math.sin(time*4);
  for (const x of [-1,1]) {
    const ear = b.phone && x > 0, both = g === 2, one = (g === 0 || g === 1 || g === 3) && x > 0;
    const sh = ear ? -1.05 : hasGun ? -.55 : fall ? -.2 : both ? -.45 - wave*.2 : one ? (g === 1 ? -1.35 : -.5 - wave*.3) : b.sit ? -.3 : -sw*-x*.6;
    const el = ear ? -2.2 : hasGun ? -.95 : both ? -.9 : one ? (g === 1 ? -.15 : g === 3 ? -1.6 : -.7) : b.sit ? -.9 : -.12;
    limb(x*.3, .56, 0, sh, () => {
    R.rotZ(-x*(ear ? -.12 : hasGun ? .18 : both ? -.22 : -.06));
    R.box(0, -.15, 0, .14, .34, .15, col, TX.camo);
    limb(0, -.3, 0, el, () => { R.box(0, -.13, 0, .11, .28, .11, col, TX.camo); R.box(0, -.3, 0, .1, .11, .09, dark, TX.cloth);
      if (ear) { R.box(0, -.36, .05, .09, .2, .07, [.12,.14,.12], TX.metal); R.box(0, -.52, .05, .035, .18, .035, [.1,.1,.1]); R.box(0, -.33, .09, .05, .04, .008, [.3,1,.4], 0, 1); }
    });
    if (b.enemy) R.box(0, -.08, 0, .155, .1, .165, [.8,.1,.08], TX.cloth);
    });
  }
  if (hasGun) { R.push(); R.translate(.12, .32, .32 - (b.fx > 0 ? .06 : 0)); R.rotY(Math.PI); R.scale(1.15); drawWeapon(b.gun);
    if (b.fx > 0) { const m = weaponModel(b.gun).muzzle; R.panel(0, .01, m - .05, .3, .3, [1,1,1], TX.fire, 1); R.rotY(Math.PI/2); R.panel(-m + .05, .01, 0, .34, .2, [1,1,1], TX.fire, 1); }
    R.pop(); }
  R.pop(); R.pop();
}
