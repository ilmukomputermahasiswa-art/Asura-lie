'use strict';
/* Semua musik dan suara disintesis dengan WebAudio, tanpa file. */
const SFX = (() => {
  let ac, noise, sfxBus, musBus, verb, gore, timer, mood = 'menu', step = 0, nextAt = 0, wx = null, wxNodes = [];
  function init() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C();
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    sfxBus = ac.createGain(); musBus = ac.createGain(); sfxBus.connect(comp); musBus.connect(comp); volumes();
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1;
    // gema ruang konser
    // gema dibuat pendek dan mono (konvolusi panjang berat di HP); grafik Rendah mematikannya
    const echo = Game.level() !== 'low', len = ac.sampleRate*1.2 | 0, ir = ac.createBuffer(1, len, ac.sampleRate);
    { const v = ir.getChannelData(0); for (let i = 0; i < len; i++) v[i] = (Math.random()*2-1)*Math.pow(1 - i/len, 3); }
    verb = echo ? ac.createConvolver() : ac.createGain(); if (echo) verb.buffer = ir;
    const vg = ac.createGain(); vg.gain.value = echo ? .5 : 0; verb.connect(vg); vg.connect(musBus);
    // jalur suara monster: distorsi kasar + gema lorong
    gore = ac.createWaveShaper(); const curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i/512 - 1; curve[i] = Math.tanh(x*3.2); }
    gore.curve = curve; const gg = ac.createGain(); gg.gain.value = .9; gore.connect(gg); gg.connect(sfxBus);
    if (echo) { const sv = ac.createGain(); sv.gain.value = .5; gg.connect(sv); const sverb = ac.createConvolver(); sverb.buffer = ir; sv.connect(sverb); sverb.connect(sfxBus); }
    nextAt = ac.currentTime + .1; timer = setInterval(schedule, 60); if (wx) weather(...wx);
  }
  function volumes() { if (!ac) return; sfxBus.gain.value = Store.data.sfx === false ? 0 : 1; musBus.gain.value = Store.data.music === false ? 0 : .42; }
  const out = (pan, bus) => { if (!pan || !ac.createStereoPanner) return bus; const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(bus); return p; };
  function gainEnv(t, vol, attack, dur, dest) {
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(dest); return g;
  }
  function tone(type, a, b, vol, dur, o = {}) {
    if (!ac || vol < .004) return;
    const t = o.t || ac.currentTime, osc = ac.createOscillator(), f = ac.createBiquadFilter();
    osc.type = type; osc.frequency.setValueAtTime(a, t); osc.frequency.exponentialRampToValueAtTime(b, t + dur);
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib; lg.gain.value = a*(o.depth || .12); l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur); }
    f.type = o.ftype || 'lowpass'; f.frequency.value = o.hz || 1800; f.Q.value = o.q || .8;
    const g = gainEnv(t, vol, o.attack || .005, dur, out(o.pan, o.bus || sfxBus));
    if (o.wet) { const w = ac.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(verb); }
    osc.connect(f); f.connect(g); osc.start(t); osc.stop(t + dur + .02);
  }
  function hiss(vol, dur, hz, o = {}) {
    if (!ac || vol < .004) return;
    const t = o.t || ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = noise; s.loop = true; f.type = o.ftype || 'lowpass'; f.frequency.value = hz; f.Q.value = o.q || .8;
    const g = gainEnv(t, vol, o.attack || .003, dur, out(o.pan, o.bus || sfxBus));
    if (o.wet) { const w = ac.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(verb); }
    s.connect(f); f.connect(g); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  // suara zombie: geraman serak berlapis + sub-bass + desis basah, lewat distorsi
  function voice(vol, pan, base, dur, formant) {
    if (!ac) return;
    const r = .8 + Math.random()*.4, bus = gore;
    for (const [type, mul, v, f, q] of [['sawtooth',1,1,formant,3], ['sawtooth',1.02,.8,formant*2.3,5], ['square',.5,.7,260,1], ['sine',.25,1,200,1]])
      tone(type, base*mul*r, base*mul*r*.55, vol*v, dur, { pan, bus, ftype: q > 1 ? 'bandpass' : 'lowpass', hz:f*r, q, vib:14 + Math.random()*18, depth:.2, attack:.05 });
    hiss(vol*.7, dur*.9, formant*2.6, { pan, bus, ftype:'bandpass', q:1.5, attack:.08 });
  }
  // cuaca: derau hujan berkelanjutan + angin yang naik turun
  function weather(kind, indoor) {
    wx = [kind, indoor];
    if (!ac) return;
    for (const n of wxNodes) try { n.stop(); } catch {} wxNodes = [];
    if (!kind) return;
    const loop = (type, hz, q, vol, lfo, depth) => {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.value = vol;
      s.connect(f); f.connect(g); g.connect(sfxBus); s.start(); wxNodes.push(s);
      if (lfo) { const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = lfo; og.gain.value = depth; o.connect(og); og.connect(f.frequency); o.start(); wxNodes.push(o); }
    };
    const k = indoor ? .35 : 1, cut = indoor ? .3 : 1;
    if (kind === 'malam') { loop('bandpass', 320*cut, 3, .05*k, .09, 140); return; }
    const storm = kind === 'badai';
    loop('highpass', 2600*cut, .5, (storm ? .085 : .06)*k); loop('lowpass', 1100*cut, .5, (storm ? .14 : .08)*k);
    loop('bandpass', 420, 2.5, (storm ? .22 : .07)*k, storm ? .17 : .07, storm ? 260 : 120);
  }

  // ---------- musik orkestra sinematik (komposisi asli) ----------
  const N = n => 55 * Math.pow(2, n/12);
  // akor: nada dasar (semiton dari A1) + jenis; melodi per ketukan 1/8, 0 = diam
  const m_ = r => [r, r+3, r+7], M_ = r => [r, r+4, r+7];
  const SONGS = {
    menu:    { bpm:72,  chords:[m_(0), M_(-4), M_(3), M_(-2)], ost:[0,2,1,2,0,2,1,2], lead:[31,0,0,0,34,0,36,0, 39,0,0,0,36,0,34,0, 31,0,0,0,27,0,31,0, 34,0,0,0,0,0,0,0], horn:1, drum:'pulse' },
    sad:     { bpm:58,  chords:[m_(0), M_(-4), m_(5), m_(-5)], piano:[0,1,2,1,3,1,2,1], lead:[36,0,0,34,31,0,0,0, 0,0,32,0,31,0,27,0, 29,0,0,0,32,0,31,29, 31,0,0,0,0,0,0,0] },
    farewell:{ bpm:66,  chords:[M_(-4), M_(-2), m_(0), m_(0), M_(-4), M_(-2), M_(3), M_(-5)], ost:[0,1,2,3,2,1,2,1], piano:[0,0,2,0,1,0,2,0], lead:[39,0,0,0,38,0,36,0, 38,0,0,0,34,0,0,0, 36,0,39,0,43,0,0,0, 41,0,39,0,38,0,0,0], horn:1, brass:1, drum:'swell' },
    combat:  { bpm:128, chords:[m_(0), m_(0), M_(-4), M_(-2)], ost:[0,0,3,0,0,3,0,2], lead:[24,0,0,0,0,0,27,0, 26,0,0,0,0,0,22,0], horn:1, drum:'war' },
    boss:    { bpm:142, chords:[m_(0), M_(1), m_(0), m_(-1)], ost:[0,3,0,3,1,3,0,2], lead:[36,0,0,37,0,0,36,0, 43,0,42,0,39,0,37,0], horn:1, brass:1, drum:'war' },
    silent:  { bpm:30,  chords:[[0,6,13], [-1,6,12]], lead:[0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0] },
    horror:  { bpm:46,  chords:[[0,1,6], [0,1,7], [-1,5,6], [0,6,13]], lead:[0,0,0,49,0,0,0,0, 0,48,0,0,0,0,54,0], drum:'heart' },
    // lagu epik: genderang perang, paduan suara, tiup logam, dan tema kepahlawanan
    epic:    { bpm:136, chords:[m_(0), M_(-4), M_(3), M_(-2), m_(0), M_(-4), m_(5), M_(-5)], ost:[0,0,2,0,1,0,3,1], lead:[36,0,0,36,39,0,43,0, 41,0,0,39,36,0,0,0, 39,0,0,39,43,0,46,0, 45,0,43,0,41,0,38,0, 48,0,0,0,46,0,43,0, 44,0,0,0,43,0,39,0, 41,0,43,0,44,0,46,0, 47,0,0,0,47,0,0,0], horn:1, brass:1, choir:1, drum:'epic' },
    victory: { bpm:88,  chords:[M_(3), M_(-2), M_(-4), M_(3)], ost:[0,1,2,3,2,1,2,1], lead:[39,0,0,43,0,0,46,0, 45,0,0,41,0,0,38,0, 39,0,0,0,43,0,41,0, 46,0,0,0,0,0,0,0], horn:1, drum:'swell' },
  };
  function strings(t, n, dur, vol) { for (const d of [.996, 1, 1.005]) tone('sawtooth', N(n)*d, N(n)*d, vol, dur, { t, bus:musBus, hz:1100, attack:dur*.35, wet:.7 }); }
  function piano(t, n, vol) { tone('triangle', N(n), N(n), vol, 1.7, { t, bus:musBus, hz:2600, attack:.008, wet:.6 }); tone('sine', N(n+12), N(n+12), vol*.3, .9, { t, bus:musBus, hz:4000, wet:.6 }); }
  function horn(t, n, dur, vol) { tone('sawtooth', N(n), N(n)*1.002, vol, dur, { t, bus:musBus, hz:900, attack:dur*.18, wet:.8, vib:4.5, depth:.008 }); tone('triangle', N(n-12), N(n-12), vol, dur, { t, bus:musBus, hz:700, attack:dur*.18, wet:.8 }); }
  function braam(t, n, vol) { for (const d of [.5, 1, 1.008, 1.5]) tone('sawtooth', N(n)*d, N(n)*d*.985, vol, 2.6, { t, bus:musBus, hz:520, attack:.12, wet:.9 }); }
  function choir(t, n, dur, vol) { for (const d of [.994, 1.006]) tone('sawtooth', N(n)*d, N(n)*d, vol, dur, { t, bus:musBus, ftype:'bandpass', hz:850, q:1.6, attack:dur*.3, wet:1, vib:5.5, depth:.012 }); }
  function taiko(t, vol) { tone('sine', 105, 36, vol, .45, { t, bus:musBus, wet:.5 }); hiss(vol*.35, .18, 420, { t, bus:musBus, wet:.5 }); }
  let bars = 0;
  function schedule() {
    if (!ac || ac.state !== 'running' || Store.data.music === false) { if (ac) nextAt = ac.currentTime + .1; return; }
    const s = SONGS[mood]; if (!s) return;
    const e = 60/s.bpm/2;                       // satu ketukan 1/8
    while (nextAt < ac.currentTime + .25) {
      const t = nextAt, i = step % 8, bar = step/8 | 0, ch = s.chords[bar % s.chords.length], build = Math.min(1, .45 + bars/12);
      if (i === 0) { bars++; strings(t, ch[0], e*8.6, .03*build); for (const n of ch) strings(t, n + 24, e*8.6, .011*build);
        if (s.brass && bar % 4 === 0) braam(t, ch[0] + 12, .035*build); if (s.drum === 'swell' && bar % 2 === 1) hiss(.05*build, e*8, 5000, { t, bus:musBus, ftype:'highpass', attack:e*7, wet:.8 }); }
      if (s.choir && i === 0 && bars > 2) for (const n of ch) choir(t, n + 36, e*8.4, .03*build);
      const note = k => (k < ch.length ? ch[k] : ch[k % ch.length] + 12) + 12;
      if (s.ost && bars > 1) tone('sawtooth', N(note(s.ost[i])), N(note(s.ost[i])), (s.drum === 'war' ? .05 : .022)*build, e*.8, { t, bus:musBus, hz:s.drum === 'war' ? 900 : 1400, wet:.45 });
      if (s.piano && s.piano[i] !== undefined && (i % 2 === 0 || bars > 2)) piano(t, note(s.piano[i]) + 12, .05);
      const l = s.lead[step % s.lead.length];
      if (l) { if (mood === 'horror') tone('sine', N(l), N(l)*.93, .045, e*7, { t, bus:musBus, attack:.8, wet:1 });
        else { piano(t, l, .07); if (s.horn && bars > s.chords.length) horn(t, l - 12, e*3.6, .04*build); } }
      if (s.drum === 'war') { if (i === 0 || i === 3 || i === 6 || (mood === 'boss' && i === 7)) taiko(t, .34*build); if (i % 2 && bars > 4) hiss(.035, .07, 3000, { t, bus:musBus, ftype:'bandpass' }); }
      if (s.drum === 'epic') {
        if (i === 0 || i === 2 || i === 3 || i === 5 || i === 6) taiko(t, (i ? .26 : .42)*build);
        if (i === 4) hiss(.16*build, .2, 2200, { t, bus:musBus, ftype:'bandpass', q:.7, wet:.7 });
        if (i % 2 && bars > 2) hiss(.04, .06, 6000, { t, bus:musBus, ftype:'highpass' });
        if (i === 0 && bar % 8 === 0) hiss(.14*build, 1.8, 6000, { t, bus:musBus, ftype:'highpass', wet:.9 });
        if (bar % 8 === 7 && i > 3) taiko(t + e/2, .2*build);
      }
      if (s.drum === 'pulse' && (i === 0 || i === 3) && bars > 4) taiko(t, .16);
      if (s.drum === 'swell' && i === 0 && bars > s.chords.length) taiko(t, .26*build);
      if (s.drum === 'heart' && (i === 0 || i === 1)) tone('sine', 66, 36, i ? .2 : .32, .2, { t, bus:musBus });
      step++; nextAt += e;
    }
  }
  return {
    init, volumes,
    music(m) { if (m !== mood) { mood = m; step = 0; bars = 0; } },
    suspend() { ac && ac.suspend(); }, resume() { ac && ac.resume(); },
    shot(v = 1, cls, pan) {
      if (cls === 'tesla' || cls === 'asura' || cls === 'freeze') { tone('sawtooth', cls === 'freeze' ? 1500 : 900, 120, .13*v, .14, { pan }); hiss(.08*v, .1, 4000, { pan }); return; }
      const big = cls === 'shotgun' || cls === 'sniper' || cls === 'rocket' || cls === 'launcher';
      hiss((big ? .5 : .28)*v, big ? .34 : .12, big ? 1500 : 2800, { pan }); tone('square', big ? 110 : 170, 35, (big ? .22 : .12)*v, big ? .2 : .08, { pan });
    },
    reload: () => { tone('square', 500, 300, .06, .06); setTimeout(() => tone('square', 700, 500, .06, .06), 250); },
    weather,
    thunder: v => { hiss(.9*v, .25, 5000); hiss(1*v, 2.8, 260, { attack:.05, wet:1 }); tone('sine', 60, 24, .8*v, 2.2); },
    groan: (v, pan) => voice(.55*v, pan, 80, 1 + Math.random()*.8, 520),
    snarl: (v, pan) => voice(.7*v, pan, 135, .45, 950),
    die: (v, pan) => { voice(.55*v, pan, 65, .8, 360); hiss(.3*v, .3, 700, { pan }); },
    scream: (v, pan) => { for (const [a, b] of [[1150,420],[1220,380],[760,300]]) tone('sawtooth', a, b, .2*v, 1.1, { pan, bus:gore, hz:3200, vib:24 }); hiss(.25*v, .9, 3000, { pan, ftype:'bandpass' }); },
    roar: (v, pan) => { voice(.95*v, pan, 52, 1.9, 300); tone('sawtooth', 170, 38, .55*v, 1.7, { pan, bus:gore, vib:8 }); },
    moan: (v, pan) => { tone('sine', 190, 95, .5*v, 2.6, { pan, bus:gore, vib:3.5, depth:.18, attack:.6 }); voice(.3*v, pan, 45, 2.2, 240); },
    clicks: (v, pan) => { for (let i = 0; i < 11; i++) setTimeout(() => { hiss(.55*v, .03, 2200 + Math.random()*2500, { pan, ftype:'bandpass', q:9 }); tone('square', 700 + Math.random()*500, 200, .12*v, .04, { pan, bus:gore }); }, i*55 + Math.random()*30); },
    sob: (v, pan) => { for (let i = 0; i < 4; i++) setTimeout(() => tone('triangle', 660 - i*40, 430, .3*v, .42, { pan, bus:gore, vib:7, depth:.05, attack:.08 }), i*430); },
    gurgle: (v, pan) => { for (let i = 0; i < 8; i++) setTimeout(() => { tone('sawtooth', 90 + Math.random()*130, 45, .4*v, .14, { pan, bus:gore, ftype:'bandpass', hz:380, q:6 }); hiss(.2*v, .08, 900, { pan }); }, i*90); },
    step: (v, pan) => hiss(.07*v, .07, 500, { pan }),
    boom: v => { hiss(.65*v, .8, 700); tone('sine', 90, 30, .55*v, .55); },
    engine: () => { tone('sawtooth', 62, 55, .22, .16, { hz:320 }); hiss(.08, .12, 400); },
    punch: () => hiss(.16, .12, 1400, { ftype:'bandpass', q:.8, attack:.05 }),
    thud: () => { tone('sine', 130, 50, .5, .16); hiss(.25, .08, 800); },
    hurt: () => tone('triangle', 220, 80, .22, .2),
    stinger: () => { for (const f of [233, 247, 466, 494]) tone('sawtooth', f*2, f, .1, 1.1, { hz:4000, attack:.01 }); hiss(.3, .5, 3000); },
    door: () => { tone('sawtooth', 90, 60, .14, .7, { hz:500, vib:14 }); hiss(.12, .5, 900); },
    buy: () => tone('sine', 600, 900, .12, .15),
    power: () => { [0,1,2].forEach(i => setTimeout(() => tone('square', 440*(1+i*.5), 450*(1+i*.5), .08, .2), i*90)); },
    heli: v => { hiss(.2*v, .09, 300); tone('sine', 60, 45, .2*v, .09); },
    heart: v => { tone('sine', 68, 38, .4*v, .18); setTimeout(() => tone('sine', 60, 34, .28*v, .16), 170); },
    breath: (v, out) => hiss(.09*v, out ? .8 : .6, out ? 900 : 1500, { ftype:'bandpass', q:1.4, attack:.3 }),
    drip: pan => tone('sine', 1500 + Math.random()*700, 500, .05, .12, { pan }),
    creak: pan => tone('sawtooth', 160 + Math.random()*120, 90, .05, 1.1, { pan, ftype:'bandpass', hz:700, q:8, vib:9, attack:.3 }),
    whisper: pan => { for (let i = 0; i < 6; i++) setTimeout(() => hiss(.07, .22, 2400 + Math.random()*2000, { pan, ftype:'bandpass', q:5, attack:.08 }), i*190); },
    musicbox: () => [27,31,34,39,38,34,31,32,29,27].forEach((n, i) => setTimeout(() => { tone('sine', 110*Math.pow(2, n/12), 110*Math.pow(2, n/12), .09, 1.6, { attack:.006 }); tone('triangle', 220*Math.pow(2, n/12), 220*Math.pow(2, n/12), .02, .8); }, i*430)),
    wrap: () => { hiss(.16, .3, 2600, { ftype:'bandpass', q:1.2, attack:.06 }); },
    pills: () => { for (let i = 0; i < 5; i++) setTimeout(() => hiss(.14, .03, 3500 + Math.random()*2500, { ftype:'bandpass', q:6 }), i*55); },
    blip: hz => tone('square', hz, hz*.92, .025, .035),
    tick: () => tone('square', 1100, 900, .05, .04),
    // senjata baru dan bumbu komedi
    slash: (v = 1) => { hiss(.2*v, .14, 3800, { ftype:'bandpass', q:1.4, attack:.04 }); tone('sine', 2400, 900, .05*v, .1); },
    chop: (v = 1) => { hiss(.22*v, .16, 1100, { ftype:'bandpass', q:.9, attack:.07 }); tone('triangle', 260, 90, .14*v, .14); },
    saw: (v = 1) => { tone('sawtooth', 118, 104, .2*v, .13, { bus:gore, hz:1500, vib:38, depth:.14 }); hiss(.09*v, .1, 2400, { ftype:'bandpass', q:1.2 }); },
    flame: (v = 1) => { hiss(.17*v, .16, 800, { attack:.03 }); hiss(.07*v, .1, 3200, { ftype:'bandpass', attack:.02 }); },
    glass: () => { for (let i = 0; i < 6; i++) tone('square', 2400 + Math.random()*2800, 1800, .05, .08 + Math.random()*.1); hiss(.3, .2, 5000, { ftype:'highpass' }); },
    chew: () => { hiss(.3, .09, 900, { ftype:'bandpass', q:3 }); tone('sawtooth', 130, 60, .16, .12, { bus:gore }); },
    wahwah: () => [[233,0],[220,.42],[208,.84],[196,1.26]].forEach(([f, d]) => setTimeout(() => tone('sawtooth', f, d > 1 ? f*.8 : f, .16, d > 1 ? 1.1 : .4, { hz:900, vib:d > 1 ? 6 : 0, depth:.05, attack:.04 }), d*1000)),
    rimshot: () => { tone('sine', 190, 120, .25, .1); setTimeout(() => tone('sine', 150, 90, .25, .1), 130); setTimeout(() => hiss(.22, .45, 6000, { ftype:'highpass' }), 300); },
    jackpot: r => { for (let i = 0; i <= r + 1; i++) setTimeout(() => tone('square', 440*(1 + i*.26), 450*(1 + i*.26), .08, .14), i*110); },
  };
})();
addEventListener('blur', () => SFX.suspend());
addEventListener('focus', () => SFX.resume());
document.addEventListener('visibilitychange', () => document.hidden ? SFX.suspend() : SFX.resume());
