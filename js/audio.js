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
    shot: (v = 1) => { hiss(.25*v, .12, 2600); tone('square', 160, 40, .12*v, .08); },
    reload: () => { tone('square', 500, 300, .06, .06); setTimeout(() => tone('square', 700, 500, .06, .06), 250); },
    growl: v => tone('sawtooth', 70 + Math.random()*60, 45, .14*v, .7),
    scream: v => tone('sawtooth', 900, 300, .12*v, .8),
    boom: v => { hiss(.6*v, .7, 700); tone('sine', 90, 30, .5*v, .5); },
    hurt: () => tone('triangle', 220, 80, .2, .2),
    buy: () => { tone('sine', 600, 900, .12, .15); },
    heli: v => hiss(.12*v, .09, 300),
  };
})();
