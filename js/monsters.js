'use strict';
/* Makhluk pengejar: darahnya tebal, bisa dibunuh, tapi bangkit lagi kurang dari satu menit. */
const MON = {
  jagal:    { name:['Si Penjagal','The Butcher'], hp:1700,     spd:3.5, dmg:38, see:22, eye:2.6, sound:'roar' },
  jangkung: { name:['Si Jangkung','The Tall One'], hp:1400,    spd:3.1, dmg:32, see:34, eye:3.1, sound:'moan' },
  merayap:  { name:['Si Perayap','The Skitterer'], hp:1000,    spd:3.9, dmg:24, see:17, eye:.9,  sound:'clicks', burst:1 },
  pengantin:{ name:['Si Pengantin','The Bride'], hp:1200,      spd:4.3, dmg:30, see:24, eye:1.9, sound:'sob', shy:1, eternal:1 },
  mekar:    { name:['Kepala Mekar','The Bloom'], hp:1550,      spd:3.3, dmg:36, see:13, eye:2,   sound:'gurgle', ears:1 },
};
function drawMonster(m, t) {
  const sw = m.frozen ? 0 : Math.sin(m.walk)*.6, hunt = m.chase && !m.frozen, tw = m.frozen ? 0 : (Math.sin(t*23 + m.walk) > .8 ? 1 : 0);
  if (m.type === 'jagal') return drawZombie({ type:'stalker', id:2, x:m.x, z:m.z, yaw:m.yaw, walk:m.walk, cool:m.cool > .8 ? 1 : 0, flash:m.hurt || 0, slow:0, fall:m.fall, sink:m.sink || 0 }, t);
  R.push(); R.translate(m.x, 0, m.z); R.rotY(m.yaw);
  if (m.fall !== undefined) { R.translate(0, .2*m.fall - (m.sink || 0), 0); R.rotX(-1.5*m.fall*m.fall); }
  if (m.type === 'jangkung') {
    const skin = [.72,.72,.68], dark = [.1,.09,.09];
    for (const s of [-1,1]) limb(s*.17, 1.6, 0, -sw*s*.6, () => { R.box(0, -.45, 0, .11, .9, .11, dark, TX.torn); limb(0, -.88, 0, Math.max(0, -sw*s), () => R.box(0, -.38, .03, .08, .8, .08, skin, TX.flesh)); });
    limb(0, 1.6, 0, .22 + (hunt ? .25 : 0), () => {
      R.box(0, .55, 0, .34, 1.1, .2, dark, TX.torn, 0, { tx:1.3 }); for (let i = 0; i < 5; i++) R.box(0, .25 + i*.17, .11, .28, .03, .02, skin, TX.flesh);
      R.push(); R.translate(0, 1.3, .06); R.rotZ(Math.sin(t*1.7)*.5 + tw*.6);
      R.box(0, .17, 0, .24, .44, .25, skin, TX.flesh); R.box(0, .02 - (hunt ? .1 : 0), .12, .1, hunt ? .28 : .1, .03, [.03,0,0]); for (const s of [-1,1]) R.box(s*.06, .25, .13, .05, .08, .01, [.02,.02,.02], 0, 1);
      R.pop();
      for (const s of [-1,1]) limb(s*.28, 1.05, 0, hunt ? -1.3 + Math.sin(t*9 + s)*.2 : sw*s*.3, () => { R.rotZ(s*.08); R.box(0, -.45, 0, .09, .95, .09, skin, TX.flesh); limb(0, -.9, 0, -.25, () => { R.box(0, -.45, 0, .07, .95, .07, skin, TX.flesh); for (let i = -2; i <= 2; i++) R.box(i*.035, -1.05, 0, .016, .3, .016, [.3,.25,.2]); }); });
    });
  } else if (m.type === 'merayap') {
    const skin = [.8,.62,.6], cl = [.35,.3,.3];
    R.translate(0, .62 + Math.abs(Math.sin(m.walk*1.5))*.07, 0);
    R.box(0, 0, -.05, .46, .24, .9, cl, TX.torn); for (let i = 0; i < 6; i++) R.box(0, .15, -.4 + i*.15, .09, .1, .06, [.95,.9,.75]);
    R.push(); R.translate(0, .02, .55); R.rotZ(Math.PI + Math.sin(t*6)*.3 + tw*.8);
    R.box(0, 0, 0, .34, .36, .32, skin, TX.flesh, 0, { front:TX.zface2 }); for (const s of [-1,1]) R.box(s*.08, .04, .17, .06, .05, .01, [1,1,1], 0, 1);
    for (let i = 0; i < 7; i++) R.box(-.15 + i*.05, -.3, -.05, .02, .45 + (i % 3)*.1, .02, [.05,.04,.04]);
    R.pop();
    for (const s of [-1,1]) for (const [k, z] of [.38,-.05,-.45].entries()) limb(s*.24, .05, z, 0, () => { const a = hunt || !m.frozen ? Math.sin(m.walk*2 + k*2 + s)*.35 : 0; R.rotY(a*s); R.rotZ(s*.75); R.box(s*.28, 0, 0, .56, .08, .08, skin, TX.flesh); R.translate(s*.55, 0, 0); R.rotZ(-s*2.1); R.box(s*.38, 0, 0, .8, .06, .06, skin, TX.flesh); });
  } else if (m.type === 'pengantin') {
    const gown = [.92,.9,.86], skin = [.78,.82,.86], hair = [.04,.03,.03];
    R.translate(tw*.07, 0, 0);
    R.box(0, .6, 0, .8, 1.2, .62, gown, TX.cloth, 0, { tx:.45, tz:.45 }); R.box(.08, .25, .3, .3, .45, .03, [.55,.04,.03], TX.blood);
    limb(0, 1.2, 0, hunt ? .5 : .06, () => {
      R.box(0, .26, 0, .34, .52, .2, gown, TX.cloth, 0, { tx:1.15 });
      R.push(); R.translate(0, .66, .02); R.rotZ((m.frozen ? .55 : Math.sin(t*14)*.18) + tw*.5);
      R.box(0, .03, 0, .25, .3, .25, skin, TX.flesh); R.box(0, .07, -.03, .33, .38, .28, hair, TX.cloth);
      for (const x of [-.13,-.07,.01,.09,.14]) R.box(x, -.12, .14, .035, .68 - Math.abs(x), .015, hair);
      R.box(.04, .06, .128, .05, .035, .008, [1,.95,.9], 0, 1); R.box(.04, .06, .134, .015, .015, .004, [.1,0,0], 0, 1);
      R.box(0, .26, -.02, .42, .05, .36, gown, TX.cloth); R.box(0, -.1, -.2, .5, .7, .03, [.8,.8,.82], TX.cloth, 0, { tx:.5 });
      R.pop();
      for (const s of [-1,1]) limb(s*.23, .48, 0, hunt ? -1.5 : -.05, () => { R.rotZ(s*(m.frozen ? .25 : .06)); R.box(0, -.28, 0, .08, .58, .08, gown, TX.cloth); R.box(0, -.68, 0, .06, .3, .06, skin, TX.flesh); for (let i = -1; i <= 1; i++) R.box(i*.022, -.9, 0, .012, .18, .012, hair); });
    });
  } else {
    const skin = [.66,.56,.5], meat = [.8,.14,.14], bone = [1,.95,.8];
    for (const s of [-1,1]) limb(s*.17, .95, 0, -sw*s*.7, () => R.box(0, -.48, 0, .2, .96, .22, [.3,.28,.3], TX.torn));
    limb(0, .95, 0, .3, () => {
      R.box(0, .42, 0, .52, .86, .32, skin, TX.flesh, 0, { tx:1.2, front:TX.torn }); R.box(0, .4, .17, .12, .6, .03, meat, TX.blood);
      R.push(); R.translate(0, 1.02, .08); const open = .55 + (hunt ? .5 : 0) + Math.sin(t*5)*.12;
      R.box(0, 0, 0, .2, .2, .2, meat, TX.blood);
      for (let i = 0; i < 5; i++) { R.push(); R.rotZ(i*1.2566); R.rotX(open); R.box(0, .25, 0, .18, .46, .05, skin, TX.flesh, 0, { tx:.3 }); R.box(0, .25, .035, .12, .42, .01, meat, TX.blood, 0, { tx:.3 }); for (let k = 0; k < 4; k++) R.box(.06 - (k % 2)*.12, .1 + k*.1, .06, .022, .022, .08, bone); R.pop(); }
      R.cyl(0, 0, .18 + Math.sin(t*7)*.08, .035, .01, .4, 5, 2, meat, TX.flesh); R.pop();
      for (const s of [-1,1]) limb(s*.38, .78, 0, hunt ? -1.2 : sw*s*.4, () => { R.box(0, -.3, 0, .14, .62, .14, skin, TX.flesh); R.box(0, -.75, 0, s > 0 ? .3 : .1, .36, .12, s > 0 ? meat : skin, TX.flesh); });
      for (const s of [-1,1]) limb(s*.2, .7, -.18, 0, () => { R.rotZ(-s*(1 + Math.sin(t*4 + s)*.35)); R.cyl(0, .42, -.05, .05, .012, .85, 5, 1, meat, TX.flesh); });
    });
  }
  R.pop();
}
