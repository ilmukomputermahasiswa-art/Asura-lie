'use strict';
/* Semua suara disintesis, tanpa file audio. */
const SFX = (() => {
  let ac, noise;
  function init() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C();
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1;
  }
  function env(src, vol, dur, filterHz) {
    const g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = filterHz;
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur);
    src.connect(f); f.connect(g); g.connect(ac.destination);
    src.start(); src.stop(ac.currentTime + dur);
  }
  const hiss = (v, d, hz) => { if (!ac || v < .005) return; const s = ac.createBufferSource(); s.buffer = noise; env(s, v, d, hz); };
  const tone = (type, a, b, v, d) => { if (!ac || v < .005) return; const o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(a, ac.currentTime); o.frequency.exponentialRampToValueAtTime(b, ac.currentTime + d); env(o, v, d, 1800); };
  return {
    init,
    shot: (v = 1, cls) => {
      if (cls === 'tesla' || cls === 'asura' || cls === 'freeze') { tone('sawtooth', cls === 'freeze' ? 1500 : 900, 120, .13*v, .14); hiss(.08*v, .1, 4000); return; }
      const big = cls === 'shotgun' || cls === 'sniper' || cls === 'rocket' || cls === 'launcher';
      hiss((big ? .45 : .25)*v, big ? .32 : .12, big ? 1500 : 2600); tone('square', big ? 110 : 170, 35, (big ? .2 : .11)*v, big ? .18 : .08);
    },
    blip: hz => tone('square', hz, hz*.92, .025, .035),
    tick: () => tone('square', 1100, 900, .05, .04),
    jackpot: r => { for (let i = 0; i <= r + 1; i++) setTimeout(() => tone('square', 440*(1 + i*.26), 450*(1 + i*.26), .08, .14), i*110); },
    reload: () => { tone('square', 500, 300, .06, .06); setTimeout(() => tone('square', 700, 500, .06, .06), 250); },
    growl: v => tone('sawtooth', 70 + Math.random()*60, 45, .14*v, .7),
    scream: v => tone('sawtooth', 900, 300, .12*v, .8),
    boom: v => { hiss(.6*v, .7, 700); tone('sine', 90, 30, .5*v, .5); },
    hurt: () => tone('triangle', 220, 80, .2, .2),
    buy: () => { tone('sine', 600, 900, .12, .15); },
    heli: v => hiss(.12*v, .09, 300),
  };
})();
