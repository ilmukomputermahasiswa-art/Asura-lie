'use strict';
/* Menu, HUD, kontrol PC + HP, dan loop utama. */
(() => {
  const $ = s => document.querySelector(s);
  const screen = $('#screen'), hud = $('#hud'), input = Game.input;
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (touch) document.body.classList.add('touch');
  let playing = false, radioUntil = 0, queue = [], current = null;
  R.height = Store.data.height;
  const load = () => { try { return Number(localStorage.getItem('asura_ep')) || 0; } catch { return 0; } };
  const save = n => { try { localStorage.setItem('asura_ep', Math.max(n, load())); } catch {} };

  function show(html, buttons) {
    screen.innerHTML = html; screen.classList.remove('hidden'); screen.scrollTop = 0;
    for (const [label, fn, off] of buttons) {
      const b = document.createElement('button'); b.textContent = label; b.disabled = !!off;
      b.onclick = () => { SFX.init(); fn(); }; screen.appendChild(b);
    }
  }

  // koin dari zombie yang tumbang (sekali klaim per zombie)
  function claim(bonus = 0) {
    const s = Game.state; if (!s) return 0;
    const got = Math.floor((s.kills - s.claimed)/2) + bonus; s.claimed = s.kills;
    Store.data.coins += got; Store.save(); return got;
  }
  function menu() {
    claim(); playing = false; Game.stop(); hud.classList.add('hidden');
    show(`<img class="logo" src="assets/logo.svg" alt="ASURA LIE"><p>Dijebak oleh negara sendiri. Ditinggalkan di kota yang sudah mati.</p>`, [
      ['▶ CERITA', episodes], ['☣ MODE BERTAHAN (10 MENIT)', () => brief(SURVIVAL, 4)], [`🎰 GACHA SENJATA · ${Store.data.coins} koin`, () => gacha()],
      ['🔫 GUDANG SENJATA', () => armory()], ['? KONTROL', help],
      [`GRAFIK: ${Store.data.height > 320 ? 'PS1 TAJAM' : 'PS1 KLASIK'}`, () => { R.height = Store.data.height = Store.data.height > 320 ? 300 : 480; Store.save(); menu(); }]]);
  }

  const card = (id, extra = '') => { const w = WEAPONS[id], r = RARITY[w.r];
    return `<div class="card" style="--c:${r.col}"><img src="${weaponIcon(id)}" alt=""><b>${w.name}</b><i>${r.name}</i>${extra}</div>`; };

  function gacha(results) {
    const d = Store.data;
    let body = `<h2>Gacha Senjata</h2><p>Koin: <b class="coin">${d.coins}</b></p>`;
    if (results && results.length === 1) {
      const ids = Object.keys(WEAPONS), reel = Array.from({ length:30 }, () => ids[Math.random()*ids.length|0]); reel[26] = results[0].id;
      body += `<div class="reel"><div id="strip">${reel.map(id => card(id)).join('')}</div></div>`;
    }
    if (results) body += `<div class="cards result${results.length === 1 ? ' wait' : ''}">${results.map((x, i) => `<div style="animation-delay:${i*.14}s">${card(x.id,
      `<small>${x.isNew ? '★ BARU!' : x.refund ? `Maks · +${x.refund} koin` : `Naik ke Lv ${x.level}`}</small>`)}</div>`).join('')}</div>`;
    else body += `<div class="cards">${Store.ofRarity(3).map(id => card(id)).join('')}</div>`;
    body += `<p><small>Peluang: ${RARITY.map(r => `<span style="color:${r.col}">${r.name} ${r.rate}%</span>`).join(' · ')}<br>
      10x pasti dapat Epik ke atas. Legendaris dijamin dalam ${Math.max(1, 40 - d.pity)} tarikan lagi.<br>
      Koin hanya didapat dari bermain, tidak ada pembelian uang asli. Senjata ganda menaikkan level (+10% daya).</small></p>`;
    const draw = n => () => { const res = Store.pull(n); if (res) { SFX.tick(); gacha(res); } };
    show(body, [[`Tarik 1x — ${Store.PRICE[1]} koin`, draw(1), d.coins < Store.PRICE[1]], [`Tarik 10x — ${Store.PRICE[10]} koin`, draw(10), d.coins < Store.PRICE[10]],
      ['Gudang Senjata', () => armory()], ['Kembali', menu]]);
    if (!results) return;
    const best = Math.max(...results.map(x => WEAPONS[x.id].r)), strip = $('#strip');
    if (strip) {
      const target = strip.children[26];
      let n = 0; const tick = setInterval(() => { SFX.tick(); if (++n > 14 || !strip.isConnected) clearInterval(tick); }, 160);
      requestAnimationFrame(() => requestAnimationFrame(() => { strip.style.transform = `translateX(${strip.parentNode.clientWidth/2 - target.offsetLeft - target.offsetWidth/2}px)`; }));
      setTimeout(() => { if (!strip.isConnected) return; screen.querySelector('.wait').classList.remove('wait'); SFX.jackpot(best); }, 2900);
    } else SFX.jackpot(best);
  }

  function armory(slot = 1) {
    const d = Store.data, ids = Object.keys(WEAPONS).sort((a, b) => WEAPONS[b].r - WEAPONS[a].r);
    const stat = id => { const w = WEAPONS[id], lv = d.owned[id];
      return `<small>Lv ${lv || '-'} · daya ${Math.round(w.dmg*(1 + .1*((lv||1)-1)))}${w.pellets > 1 ? '×' + w.pellets : ''} · peluru ${w.mag}</small>`; };
    show(`<h2>Gudang Senjata</h2><p>Punya ${Object.keys(d.owned).length}/${ids.length} senjata. Pilih slot, lalu ketuk senjata.</p>
      <div class="cards slots">${d.load.map((id, i) => `<div data-slot="${i}" class="${i === slot ? 'sel' : ''}"><p>Slot ${i+1}</p>${card(id, stat(id))}</div>`).join('')}</div>
      <div class="cards">${ids.map(id => `<div data-id="${id}" class="${d.owned[id] ? '' : 'locked'}">${card(id, stat(id))}</div>`).join('')}</div>`,
      [['Gacha Senjata', () => gacha()], ['Kembali', menu]]);
    screen.querySelectorAll('[data-slot]').forEach(e => e.onclick = () => armory(+e.dataset.slot));
    screen.querySelectorAll('[data-id]').forEach(e => e.onclick = () => {
      const id = e.dataset.id; if (!d.owned[id]) return;
      const other = 1 - slot; if (d.load[other] === id) d.load[other] = d.load[slot];
      d.load[slot] = id; Store.save(); SFX.init(); SFX.reload(); const y = screen.scrollTop; armory(slot); screen.scrollTop = y;
    });
  }
  function episodes() {
    const open = load();
    show('<h2>Pilih Episode</h2>', [...EPISODES.map((e, i) => [(i > open ? '🔒 ' : '') + e.title, () => brief(e, i), i > open]), ['Kembali', menu]]);
  }
  function help() {
    show(`<h2>Kontrol</h2><p><b>HP:</b> joystick kiri untuk jalan (dorong penuh ke depan = lari), geser layar kanan untuk melihat, tombol di kanan untuk aksi.</p>
    <p><b>PC:</b> WASD jalan, Shift lari, mouse melihat, klik kanan atau V membidik, klik tembak, R isi ulang, E pakai, G granat, Q ganti senjata, F perintah regu, Esc jeda.</p>
    <p>Kotak Gacha (cahaya kuning) memberi senjata acak seharga 950 poin. Peti hijau mengisi amunisi. Dekati rekan yang tumbang lalu tekan PAKAI.</p>`, [['Kembali', menu]]);
  }
  function scene(title, script, then) {
    screen.classList.add('hidden'); hud.classList.add('hidden'); Dialog.play(title, script, then);
  }
  function brief(ep, i) {
    claim(); Game.stop(); Game.backdrop = ep.env;
    const ready = () => show(`<h2>${ep.title}</h2><p>MISI: <b class="coin">${ep.mission.text}</b></p>`,
      [['MULAI', () => begin(ep, i)], ['Ulangi cerita', () => brief(ep, i)], ['Menu', menu]]);
    scene(ep.title, ep.intro, ready);
  }
  function begin(ep, i) {
    claim(); current = [ep, i]; queue = []; radioUntil = 0; $('#radio').innerHTML = '';
    Game.start(ep, i); resume();
  }
  function resume() {
    playing = true; screen.classList.add('hidden'); hud.classList.remove('hidden'); reset();
    if (!touch) lock();
  }
  const lock = () => { try { const r = R.canvas.requestPointerLock(); if (r) r.catch(() => {}); } catch {} };
  function pause() {
    if (!playing) return; playing = false; reset();
    show('<h2>Jeda</h2>', [['Lanjut', resume], ['Ulangi', () => begin(...current)], ['Menu', menu]]);
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function finish(win) {
    playing = false; reset(); if (document.pointerLockElement) document.exitPointerLock();
    const [ep, i] = current, s = Game.state, coins = claim(win ? (ep === SURVIVAL ? 600 : 200) : 0);
    const stat = `<p><small>Zombie tumbang: ${s.kills} · Waktu: ${s.t|0} detik</small></p><p class="coin">+${coins} koin gacha</p>`;
    hud.classList.add('hidden');
    if (win) Game.backdrop = ep.env;
    if (!win) return show(`<h2>KAMU GUGUR</h2><p>Kalamaya menambah satu penghuni.</p>${stat}`, [['Coba lagi', () => begin(ep, i)], ['Menu', menu]]);
    const story = ep !== SURVIVAL;
    if (story) save(Math.min(i + 1, EPISODES.length - 1));
    const next = story && i + 1 < EPISODES.length;
    scene(ep.title, ep.outro, () => show(`<h2>${next || !story ? 'MISI BERHASIL' : 'EVAKUASI BERHASIL'}</h2>${stat}`,
      next ? [['Episode berikutnya ▶', () => brief(EPISODES[i+1], i+1)], ['Menu', menu]] : [['Menu', menu]]));
  }

  Game.hooks.say = (who, text) => queue.push([who, text]);
  Game.hooks.win = () => finish(true);
  Game.hooks.lose = () => finish(false);

  // ---------- keyboard & mouse ----------
  const keys = new Set();
  const actions = { KeyV:'aim', KeyR:'reload', KeyE:'use', KeyG:'grenade', KeyQ:'swap', Digit1:'swap', KeyF:'order' };
  function axes() {
    const k = c => keys.has(c) ? 1 : 0;
    input.mx = k('KeyD') - k('KeyA'); input.mz = k('KeyW') - k('KeyS'); input.sprint = keys.has('ShiftLeft');
  }
  function reset() { keys.clear(); input.mx = input.mz = 0; input.fire = input.sprint = input.aim = false; input.pressed.clear(); stickId = lookId = null; knob(0, 0); }
  addEventListener('keydown', e => {
    if (!playing) return;
    if (e.code === 'Escape' || e.code === 'KeyP') return pause();
    if (e.code === 'KeyV') { if (!e.repeat) input.aim = !input.aim; }
    else if (actions[e.code] && !e.repeat) input.pressed.add(actions[e.code]);
    keys.add(e.code); axes();
  });
  addEventListener('keyup', e => { keys.delete(e.code); axes(); });
  addEventListener('mousedown', e => { if (!playing || touch) return; if (e.button === 2) { input.aim = true; return; } if (e.button) return; if (!document.pointerLockElement) lock(); input.fire = true; });
  addEventListener('mouseup', e => { if (!touch) { if (e.button === 2) input.aim = false; else input.fire = false; } });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => { if (playing && document.pointerLockElement) look(e.movementX, e.movementY, .0023); });
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && playing && !touch) pause(); });
  addEventListener('blur', pause);
  function look(dx, dy, k) {
    const s = Game.state; if (!s) return;
    if (input.aim) k *= s.p.guns[s.p.cur].scope ? .3 : .65;
    s.p.yaw -= dx*k; s.p.pitch = Math.max(-1.2, Math.min(1.2, s.p.pitch - dy*k));
  }

  // ---------- sentuh ----------
  let stickId = null, lookId = null, lx = 0, ly = 0;
  const stick = $('#stick');
  function knob(x, y) { stick.firstElementChild.style.transform = `translate(${x*40}px,${y*40}px)`; }
  function moveStick(t) {
    const r = stick.getBoundingClientRect();
    let x = (t.clientX - r.left - r.width/2)/45, y = (t.clientY - r.top - r.height/2)/45;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    input.mx = x; input.mz = -y; input.sprint = y < -.9; knob(x, y);
  }
  addEventListener('touchstart', e => {
    if (!playing) return; e.preventDefault(); SFX.init();
    for (const t of e.changedTouches) {
      const k = t.target.dataset.k;
      if (k === 'pause') pause();
      else if (k === 'aim') input.aim = !input.aim;
      else if (k === 'fire') { input.fire = true; lookId = t.identifier; lx = t.clientX; ly = t.clientY; }
      else if (k) input.pressed.add(k);
      else if (t.target === stick || t.target.parentNode === stick) { stickId = t.identifier; moveStick(t); }
      else { lookId = t.identifier; lx = t.clientX; ly = t.clientY; }
    }
  }, { passive:false });
  addEventListener('touchmove', e => {
    if (!playing) return; e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === stickId) moveStick(t);
      else if (t.identifier === lookId) { look(t.clientX - lx, t.clientY - ly, .006); lx = t.clientX; ly = t.clientY; }
    }
  }, { passive:false });
  const lift = e => {
    for (const t of e.changedTouches) {
      if (t.identifier === stickId) { stickId = null; input.mx = input.mz = 0; input.sprint = false; knob(0, 0); }
      if (t.target.dataset && t.target.dataset.k === 'fire') input.fire = false;
      if (t.identifier === lookId) lookId = null;
    }
  };
  addEventListener('touchend', lift); addEventListener('touchcancel', lift);

  // ---------- HUD ----------
  const radar = $('#radar').getContext('2d');
  function drawHud(now) {
    const s = Game.state, p = s.p, g = p.guns[p.cur], m = s.ep.mission;
    let obj = `${m.text}: ${Math.floor(s.progress)}/${m.goal}`;
    if (m.type === 'survive') { const left = Math.ceil(m.goal - s.t);
      obj = left > 0 ? `${m.text} — ${left/60|0}:${String(left%60).padStart(2,'0')}` : 'MASUK KE HELIPAD SEKARANG!'; }
    if (m.type === 'boss') obj = m.text;
    $('#objective').textContent = obj;
    $('#bossbar').classList.toggle('hidden', !s.boss);
    if (s.boss) $('#bossbar i').style.width = Math.max(0, s.boss.hp/s.boss.max*100) + '%';
    $('#hpbar i').style.width = p.hp + '%';
    $('#scope').classList.toggle('hidden', !(g.scope && p.ads > .8));
    $('#ammo').style.color = RARITY[g.r].col;
    $('#points').textContent = `${s.points|0} poin`;
    $('#ammo').textContent = `${g.name}${g.lv > 1 ? ' Lv' + g.lv : ''} ${p.reloading > 0 ? '…' : g.ammo}/${g.reserve === Infinity ? '∞' : g.reserve} · 💣${p.nades}`;
    $('#squad').innerHTML = s.bots.map(b => `<div style="color:${b.down ? '#f66' : '#cec'}">${b.name} · ${b.down ? 'TUMBANG' : Math.ceil(b.hp/b.max*100) + '%'}</div>`).join('');
    const ctx = Game.context();
    $('#prompt').textContent = ctx ? `${touch ? '[PAKAI]' : '[E]'} ${ctx.text}` : '';
    $('#vignette').style.opacity = Math.max(0, (70 - p.hp)/70);
    $('#hitmark').style.opacity = s.hit > 0 ? 1 : 0;
    if (now > radioUntil) {
      const next = queue.shift();
      $('#radio').innerHTML = next ? `${Dialog.portrait(next[0]) ? `<img src="${Dialog.portrait(next[0])}" alt="">` : ''}<span><b style="color:${Dialog.color(next[0])}">${next[0]}</b>${next[1]}</span>` : '';
      radioUntil = next ? now + Math.max(3.2, next[1].length*.06) : now;
    }
    // radar: atas = arah pandang
    radar.clearRect(0, 0, 120, 120);
    const c = Math.cos(p.yaw), sn = Math.sin(p.yaw);
    const dot = (o, color, size, clamp) => {
      const dx = o.x - p.x, dz = o.z - p.z; let x = (dx*c - dz*sn)*2, y = (dx*sn + dz*c)*2;
      const l = Math.hypot(x, y); if (l > 56) { if (!clamp) return; x *= 56/l; y *= 56/l; }
      radar.fillStyle = color; radar.fillRect(60 + x - size/2, 60 + y - size/2, size, size);
    };
    for (const z of s.zombies) dot(z, '#f43', z.type === 'boss' ? 10 : z.type === 'brute' ? 7 : 4);
    for (const b of s.bots) dot(b, b.down ? '#fa0' : '#4f8', 5, b.down);
    dot(World.CRATE, '#fd3', 6, true); dot(World.AMMO, '#8c5', 6);
    for (const i of s.items) if (!i.on) dot(i, '#4cf', 7, true);
    if (s.evac) dot(World.HELI, '#fff', 8, true);
    dot(p, '#fff', 5);
  }

  let last = performance.now();
  function loop(t) {
    const dt = Math.min(.05, (t - last)/1000); last = t;
    if (playing) Game.update(dt);
    if (playing) drawHud(t/1000);
    Game.render(t/1000);
    requestAnimationFrame(loop);
  }
  menu(); requestAnimationFrame(loop);
})();
