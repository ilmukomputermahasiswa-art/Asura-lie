'use strict';
/* Semua musik dan suara disintesis dengan WebAudio, tanpa file. */
const SFX = (() => {
  let ac, noise, sfxBus, musBus, verb, timer, mood = 'menu', step = 0, nextAt = 0;
  function init() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C();
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    sfxBus = ac.createGain(); musBus = ac.createGain(); sfxBus.connect(comp); musBus.connect(comp); volumes();
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1;
    // gema ruang konser
    verb = ac.createConvolver(); const len = ac.sampleRate*2.6 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const v = ir.getChannelData(ch); for (let i = 0; i < len; i++) v[i] = (Math.random()*2-1)*Math.pow(1 - i/len, 3); }
    verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = .5; verb.connect(vg); vg.connect(musBus);
    nextAt = ac.currentTime + .1; timer = setInterval(schedule, 60);
  }
  function volumes() { if (!ac) return; sfxBus.gain.value = Store.data.sfx === false ? 0 : 1; musBus.gain.value = Store.data.music === false ? 0 : .55; }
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
  // suara zombie: pita suara serak melewati filter "mulut" + napas
  function voice(vol, pan, base, dur, formant) {
    const r = .85 + Math.random()*.35;
    tone('sawtooth', base*r, base*r*.6, vol, dur, { pan, ftype:'bandpass', hz:formant*r, q:4, vib:11 + Math.random()*9, attack:.06 });
    tone('square', base*r*.5, base*r*.35, vol*.5, dur, { pan, hz:300, attack:.08 });
    hiss(vol*.35, dur*.8, formant*2, { pan, ftype:'bandpass', q:2, attack:.1 });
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
    victory: { bpm:88,  chords:[M_(3), M_(-2), M_(-4), M_(3)], ost:[0,1,2,3,2,1,2,1], lead:[39,0,0,43,0,0,46,0, 45,0,0,41,0,0,38,0, 39,0,0,0,43,0,41,0, 46,0,0,0,0,0,0,0], horn:1, drum:'swell' },
  };
  function strings(t, n, dur, vol) { for (const d of [.996, 1, 1.005]) tone('sawtooth', N(n)*d, N(n)*d, vol, dur, { t, bus:musBus, hz:1100, attack:dur*.35, wet:.7 }); }
  function piano(t, n, vol) { tone('triangle', N(n), N(n), vol, 1.7, { t, bus:musBus, hz:2600, attack:.008, wet:.6 }); tone('sine', N(n+12), N(n+12), vol*.3, .9, { t, bus:musBus, hz:4000, wet:.6 }); }
  function horn(t, n, dur, vol) { tone('sawtooth', N(n), N(n)*1.002, vol, dur, { t, bus:musBus, hz:900, attack:dur*.18, wet:.8, vib:4.5, depth:.008 }); tone('triangle', N(n-12), N(n-12), vol, dur, { t, bus:musBus, hz:700, attack:dur*.18, wet:.8 }); }
  function braam(t, n, vol) { for (const d of [.5, 1, 1.008, 1.5]) tone('sawtooth', N(n)*d, N(n)*d*.985, vol, 2.6, { t, bus:musBus, hz:520, attack:.12, wet:.9 }); }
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
      const note = k => (k < ch.length ? ch[k] : ch[k % ch.length] + 12) + 12;
      if (s.ost && bars > 1) tone('sawtooth', N(note(s.ost[i])), N(note(s.ost[i])), (s.drum === 'war' ? .05 : .022)*build, e*.8, { t, bus:musBus, hz:s.drum === 'war' ? 900 : 1400, wet:.45 });
      if (s.piano && s.piano[i] !== undefined && (i % 2 === 0 || bars > 2)) piano(t, note(s.piano[i]) + 12, .05);
      const l = s.lead[step % s.lead.length];
      if (l) { if (mood === 'horror') tone('sine', N(l), N(l)*.93, .045, e*7, { t, bus:musBus, attack:.8, wet:1 });
        else { piano(t, l, .07); if (s.horn && bars > s.chords.length) horn(t, l - 12, e*3.6, .04*build); } }
      if (s.drum === 'war') { if (i === 0 || i === 3 || i === 6 || (mood === 'boss' && i === 7)) taiko(t, .34*build); if (i % 2 && bars > 4) hiss(.035, .07, 3000, { t, bus:musBus, ftype:'bandpass' }); }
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
    groan: (v, pan) => voice(.2*v, pan, 85, .9 + Math.random()*.7, 520),
    snarl: (v, pan) => voice(.26*v, pan, 140, .35, 900),
    die: (v, pan) => { voice(.2*v, pan, 70, .6, 360); hiss(.14*v, .25, 700, { pan }); },
    scream: (v, pan) => { tone('sawtooth', 1100, 420, .14*v, .9, { pan, hz:3000, vib:22 }); tone('square', 760, 300, .08*v, .8, { pan, vib:17 }); },
    roar: (v, pan) => { voice(.45*v, pan, 55, 1.6, 300); tone('sawtooth', 160, 40, .3*v, 1.5, { pan, vib:7 }); },
    step: (v, pan) => hiss(.07*v, .07, 500, { pan }),
    boom: v => { hiss(.65*v, .8, 700); tone('sine', 90, 30, .55*v, .55); },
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
    jackpot: r => { for (let i = 0; i <= r + 1; i++) setTimeout(() => tone('square', 440*(1 + i*.26), 450*(1 + i*.26), .08, .14), i*110); },
  };
})();
addEventListener('blur', () => SFX.suspend());
addEventListener('focus', () => SFX.resume());
document.addEventListener('visibilitychange', () => document.hidden ? SFX.suspend() : SFX.resume());
