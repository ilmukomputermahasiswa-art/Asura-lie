'use strict';
/* Menu 6 bahasa, HUD, kontrol PC + HP, alur cerita, dan loop utama. */
(() => {
  const $ = s => document.querySelector(s);
  const screen = $('#screen'), hud = $('#hud'), input = Game.input, data = () => Store.data;
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (touch) document.body.classList.add('touch');
  let playing = false, radioUntil = 0, toastUntil = 0, queue = [], current = null;
  Game.applyGfx(); document.documentElement.lang = data().lang;

  function show(html, buttons, cls = '') {
    screen.innerHTML = html; screen.className = cls; screen.scrollTop = 0; hud.classList.add('hidden');
    for (const [label, fn, off] of buttons) {
      const b = document.createElement('button'); b.textContent = label; b.disabled = !!off;
      b.onclick = () => { SFX.init(); fn(); }; screen.appendChild(b);
    }
  }
  const DOC = () => Object.keys(data().docs5 || {}).length;
  const chTitle = i => `${T('BAB','CH')} ${i+1} — ${tr(CHAPTERS[i].title)}`;
  const REMOTE = ['Dr. Laura','General Stone','Eagle-2 Pilot','Nina','Command','Lily','Ryan'];
  const WEATHER = { auto:['Bawaan','Default'], malam:['Malam','Night'], hujan:['Hujan','Rain'], badai:['Badai','Storm'] };
  let wx = 'auto';

  function claim(bonus = 0) {
    const s = Game.state; if (!s) return 0;
    const got = Math.floor(s.kills/2) - (s.claimed || 0) + bonus; s.claimed = Math.floor(s.kills/2);
    data().coins += got; Store.save(); return got;
  }
  function toMenuScene() { claim(); playing = false; Game.stop(); Game.backdrop = 'merah'; World.load('kota'); SFX.weather('hujan'); SFX.music('menu'); }
  const diffName = () => tr(Game.DIFF[data().diff].name);
  function menu() {
    toMenuScene();
    const next = Math.min(data().unlocked5 || 0, CHAPTERS.length - 1), secret = data().endings5?.good || data().endings5?.bad;
    show(`<img class="logo" src="assets/logo.svg" alt="LOST SIGNAL"><p><small>${T('sebuah game dari','a game by')} <b>meoww</b></small></p>`, [
      [`▶ ${data().unlocked5 ? T('LANJUTKAN','CONTINUE') : T('MULAI CERITA','START STORY')} · ${chTitle(next)}`, () => brief(next)],
      [`📖 ${T('PILIH BAB','CHAPTERS')}`, chapters],
      [`💀 ${T('KESULITAN','DIFFICULTY')}: ${diffName()}`, () => { data().diff = (data().diff + 1) % 4; Store.save(); menu(); }],
      [`☣ ${T('MODE BERTAHAN (10 MENIT)','SURVIVAL (10 MINUTES)')}`, pickMap],
      [secret ? `🧟 ${tr(SECRET.title)}` : `❓ ??? (${T('tamatkan cerita','finish the story')})`, () => briefSpecial(SECRET), !secret],
      [`🎰 ${T('GACHA (Mode Bertahan)','GACHA (Survival)')} · ${data().coins}`, () => gacha()], [`🔫 ${T('GUDANG SENJATA','ARMORY')}`, () => armory()],
      [`⚙ ${T('PENGATURAN','SETTINGS')}`, settings], [`🌐 ${T('Bahasa','Language')}: ${I18N.name}`, () => languages(menu)],
      [`? ${T('CARA BERTAHAN HIDUP','HOW TO SURVIVE')}`, help]], 'menu');
  }
  function languages(back) {
    show(`<h2>${T('Bahasa','Language')}</h2>`, [...LANGS.map(([k, name]) => [(data().lang === k ? '✔ ' : '') + name, () => { I18N.lang = k; back(); }]), [T('Kembali','Back'), back]]);
  }
  const GFX = { auto:['OTOMATIS','AUTO'], low:['RENDAH (paling lancar)','LOW (smoothest)'], medium:['SEDANG','MEDIUM'], high:['TINGGI','HIGH'] };
  function settings() {
    const onoff = v => v ? T('NYALA','ON') : T('MATI','OFF'), gfx = GFX[data().gfx] ? data().gfx : 'auto';
    show(`<h2>${T('Pengaturan','Settings')}</h2>`, [
      [`${T('Bahasa','Language')}: ${I18N.name}`, () => languages(settings)],
      [`${T('Musik','Music')}: ${onoff(data().music !== false)}`, () => { data().music = data().music === false; Store.save(); SFX.volumes(); settings(); }],
      [`${T('Efek suara','Sound effects')}: ${onoff(data().sfx !== false)}`, () => { data().sfx = data().sfx === false; Store.save(); SFX.volumes(); settings(); }],
      [`${T('Grafik','Graphics')}: ${tr(GFX[gfx])}`, () => { const k = Object.keys(GFX); data().gfx = k[(k.indexOf(gfx) + 1) % k.length]; data().autoLevel = null; Store.save(); Game.applyGfx(); settings(); }],
      [T('Kembali','Back'), menu]]);
  }
  function help() {
    show(`<h2>${T('Cara bertahan hidup','How to survive')}</h2><p><b>${T('HP','Phone')}:</b> ${T('joystick kiri untuk jalan (dorong penuh = lari), geser layar untuk melihat, tombol untuk aksi.','left stick to move (push fully to sprint), drag to look, buttons for actions.')}</p>
      <p><b>PC:</b> WASD, Shift, ${T('mouse','mouse')}, Space ${T('lompat','jump')}, C ${T('jongkok','crouch')}, E ${T('pakai','use')}, R ${T('isi','reload')}, Q ${T('ganti senjata/tinju','swap gun/fists')}, V ${T('bidik','aim')}, H ${T('perban','bandage')}, J ${T('painkiller','painkiller')}, N ${T('kamera malam','night camera')}, Esc.</p>
      <p>${T('Darah tidak pulih sendiri. Amunisi, perban, dan painkiller didapat dari musuh yang tumbang atau dari lantai. Makhluk besar tidak bisa dibunuh: kalau radar bertulis SINYAL HILANG, lari, jongkok, atau sembunyi di loker. Si Pengantin diam selama kamu menatapnya. Si Perayap dan Kepala Mekar mendengar langkah larimu.','Health does not regenerate. Ammo, bandages and painkillers come from fallen enemies or the floor. The big creatures cannot be killed: when the radar says SIGNAL LOST, run, crouch or hide in a locker. The Bride stays still while you watch her. Some creatures hear you sprinting.')}</p>`, [[T('Kembali','Back'), menu]]);
  }
  function chapters() {
    const e = data().endings5 || {};
    show(`<h2>${T('Pilih Bab','Chapters')}</h2><p>📄 ${T('Dokumen rahasia','Secret documents')}: <b class="coin">${DOC()}</b> / ${T('butuh','need')} ${DOCS_NEEDED}<br>${T('Ending','Endings')}: ${e.good ? '✅' : '🔒'} ${T('Baik','Good')} · ${e.bad ? '✅' : '🔒'} ${T('Buruk','Bad')}</p>`,
      [...CHAPTERS.map((c, i) => [`${i > (data().unlocked5 || 0) ? '🔒 ' : data().docs5?.[i] ? '📄 ' : ''}${chTitle(i)}`, () => brief(i), i > (data().unlocked5 || 0)]),
       [`⚖ ${T('Ulangi keputusan akhir','Replay final decision')}`, finale, !(e.good || e.bad)], [T('Kembali','Back'), menu]]);
  }
  function pickMap() {
    show(`<h2>${tr(SURVIVAL.title)}</h2><p>${T('Pilih cuaca, lalu medan.','Pick the weather, then a battlefield.')}</p>`,
      [[`🌦 ${T('CUACA','WEATHER')}: ${tr(WEATHER[wx])}`, () => { const k = Object.keys(WEATHER); wx = k[(k.indexOf(wx) + 1) % k.length]; pickMap(); }],
       ...Object.entries(World.MAPS).filter(([k, m]) => k !== 'ruang' && k !== 'kabin' && !m.cine && !m.story).map(([k, m]) => [tr(m.name), () => briefSpecial({ ...SURVIVAL, map:k, weather: wx === 'auto' ? 'malam' : wx, env: wx === 'auto' ? 'merah' : 'malam' })]), [T('Kembali','Back'), menu]]);
  }

  // ---------- alur cerita ----------
  const castOf = script => [...new Set(script.flatMap(l => [!REMOTE.includes(l[0]) && l[0] !== 'Narrator' ? l[0] : null, l[3]?.die, l[3]?.kneel]).filter(Boolean))].filter(n => !script.some(l => l[3]?.enter === n));
  function scene(title, where, script, then) {
    playing = false; screen.classList.add('hidden'); hud.classList.add('hidden');
    Game.stop(); Game.backdrop = where.env; if (where.map) World.load(where.map);
    SFX.weather(where.weather, !!World.info.indoor);
    Dialog.setStage(where.squad || castOf(script), where.pose);
    Dialog.play(title, script, then, where.music || 'sad');
  }
  function movie(kind, where, then) {
    playing = false; screen.classList.add('hidden'); hud.classList.add('hidden');
    Game.stop(); SFX.weather(where.weather || 'malam', false); Cine.play(kind, then);
  }
  function brief(i) {
    claim(); const ch = CHAPTERS[i];
    const ready = () => show(`<h2>${chTitle(i)}</h2><p>📍 ${tr(World.MAPS[ch.map].name)} · ${tr(WEATHER[ch.weather])} · 💀 ${diffName()}</p><p>${T('MISI','MISSION')}:</p><p class="coin">${ch.stages.map((s, k) => `${k+1}. ${tr(s.text)}`).join('<br>')}</p>`,
      [[T('MULAI','START'), () => begin(ch, i)], [T('Ulangi cerita','Replay story'), () => brief(i)], [T('Menu','Menu'), menu]]);
    const intro = () => scene(chTitle(i), { env:ch.env, map:ch.map, weather:ch.weather, pose:ch.pose }, ch.intro, ready);
    if (ch.pre) return scene(chTitle(i), { ...ch.pre, weather:ch.weather, music:'sad' }, ch.pre.lines, () => movie(ch.cine, ch, intro));
    intro();
  }
  function briefSpecial(ch) {
    claim(); scene(tr(ch.title), { env:ch.env, map:ch.map, weather:ch.weather }, ch.intro, () => show(`<h2>${tr(ch.title)}</h2><p>📍 ${tr(World.MAPS[ch.map].name)} · 💀 ${diffName()}</p>`, [[T('MULAI','START'), () => begin(ch, 0)], [T('Menu','Menu'), menu]]));
  }
  function begin(ch, i, stage = 0) {
    claim(); SFX.init(); current = [ch, i]; queue = []; radioUntil = 0; toastUntil = 0; $('#radio').innerHTML = ''; $('#toast').textContent = '';
    Game.start(ch, i, { stage }); resume();
    Game.hooks.toast(tr(ch.stages[stage].text));
  }
  function resume() {
    playing = true; screen.classList.add('hidden'); hud.classList.remove('hidden'); reset();
    const s = Game.state;
    document.body.classList.toggle('zombie', !!s.ch.zombie); document.body.classList.toggle('survival', !!s.ch.survival);
    $('[data-k=grenade]').textContent = s.ch.zombie ? T('TERKAM','LEAP') : T('GRANAT','NADE');
    for (const [k, id, en] of [['reload','ISI','RELOAD'],['use','PAKAI','USE'],['swap','GANTI','SWAP'],['aim','BIDIK','AIM'],['crouch','JONGKOK','CROUCH'],['jump','LOMPAT','JUMP']]) $(`[data-k=${k}]`).textContent = T(id, en);
    if (!touch) lock();
  }
  const lock = () => { try { const r = R.canvas.requestPointerLock(); if (r) r.catch(() => {}); } catch {} };
  function pause() {
    if (!playing || Dialog.open || Cine.open) return; playing = false; reset();
    const retry = Game.state.diff < 3 ? [[T('Ulang dari misi ini','Restart this objective'), () => begin(...current, Game.state.st)]] : [];
    show(`<h2>${T('Jeda','Paused')}</h2>`, [[T('Lanjut','Resume'), resume], ...retry, [T('Ulang bab','Restart chapter'), () => begin(...current)], [T('Menu','Menu'), menu]]);
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function cleared(i, stat = '') {
    show(`<h2>${T('BAB SELESAI','CHAPTER COMPLETE')}</h2>${stat}`, [[`${T('Bab berikutnya','Next chapter')} ▶`, () => brief(i + 1)], [T('Menu','Menu'), menu]]);
  }
  function finale() {
    claim(); playing = false; Game.stop(); Game.backdrop = 'fajar'; World.load('pelabuhan'); SFX.weather('hujan'); SFX.music('sad');
    show(`<h2>${T('KEPUTUSAN TERAKHIR','THE FINAL DECISION')}</h2><p>${tr(FINALE.q)}</p><p>📄 ${T('Dokumen','Documents')}: <b class="coin">${DOC()}</b> / ${DOCS_NEEDED}</p>`,
      [[tr(FINALE.a), () => DOC() >= DOCS_NEEDED ? ending('good') : ending('bad', `<p>${T('Siaran selesai, tapi buktinya kurang ({0}). Cari dokumen emas di tiap bab.', 'The broadcast finished, but the proof was too thin ({0}). Find the golden documents.', `${DOC()}/${DOCS_NEEDED}`)}</p>`)], [tr(FINALE.b), () => ending('bad')]]);
  }
  function ending(kind, reason = '') {
    const e = ENDINGS[kind];
    data().endings5 = { ...data().endings5, [kind]:true }; data().coins += kind === 'good' ? 1000 : 400; Store.save();
    scene(tr(e.title), { env:e.env, map:e.map, squad:e.squad, music: kind === 'good' ? 'farewell' : 'sad' }, e.lines, () => {
      SFX.music(kind === 'good' ? 'victory' : 'sad');
      show(`<h2>${tr(e.title)}</h2>${reason}<p>${T('TAMAT. Terima kasih sudah bermain. — meoww','THE END. Thank you for playing. — meoww')}</p>`, [[T('Menu','Menu'), menu], [`⚖ ${T('Coba keputusan lain','Try the other decision')}`, finale]]);
    });
  }
  function finish(win) {
    playing = false; reset(); if (document.pointerLockElement) document.exitPointerLock();
    const [ch, i] = current, s = Game.state, coins = claim(win ? (ch.survival ? 600 : 200) : 0), at = s.st, hard = s.diff === 3;
    const stat = `<p><small>${T('Musuh tumbang','Enemies down')}: ${s.kills} · ${T('Waktu','Time')}: ${s.t/60|0}:${String(s.t%60|0).padStart(2,'0')}</small></p><p class="coin">+${coins} ${T('koin','coins')}</p>`;
    hud.classList.add('hidden'); SFX.weather();
    if (!win) { SFX.music('sad'); SFX.scream(.6); return show(`<h2>${T('KAMU GUGUR','YOU DIED')}</h2><p>${hard ? T('Mode mustahil: tidak ada titik simpan.','Impossible mode: no checkpoints.') : T('Sinyalmu hilang untuk selamanya... kecuali kamu mencoba lagi.','Your signal is gone... unless you try again.')}</p>${stat}`,
      [...(hard ? [] : [[T('Lanjut dari misi terakhir','Retry this objective'), () => begin(ch, i, at)]]), [T('Ulang bab','Restart chapter'), () => begin(ch, i)], [T('Menu','Menu'), menu]]); }
    const where = { env:ch.env, map:s.map, weather:ch.weather };
    if (ch.survival || ch.zombie) return scene(tr(ch.title), where, ch.outro, () => { SFX.music('victory'); show(`<h2>${T('BERHASIL','VICTORY')}</h2>${stat}`, [[T('Menu','Menu'), menu]]); });
    scene(chTitle(i), where, ch.outro, () => {
      if (i === CHAPTERS.length - 1) return finale();
      data().unlocked5 = Math.max(data().unlocked5 || 0, i + 1); Store.save();
      movie(ch.ride || 'walk', ch, () => { SFX.weather(); SFX.music('victory'); cleared(i, stat); });
    });
  }

  // ---------- gacha & gudang ----------
  const rname = r => T(r.name, r.en);
  const card = (id, extra = '') => { const w = WEAPONS[id], r = RARITY[w.r];
    return `<div class="card" style="--c:${r.col}"><img src="${weaponIcon(id)}" alt=""><b>${w.name}</b><i>${rname(r)}</i>${extra}</div>`; };
  function gacha(results) {
    const d = data();
    let body = `<h2>${T('Gacha Senjata','Weapon Gacha')}</h2><p>${T('Koin','Coins')}: <b class="coin">${d.coins}</b><br><small>${T('Senjata gacha hanya dipakai di Mode Bertahan.','Gacha weapons are used in Survival mode only.')}</small></p>`;
    if (results && results.length === 1) { const ids = Object.keys(WEAPONS), reel = Array.from({ length:30 }, () => ids[Math.random()*ids.length|0]); reel[26] = results[0].id; body += `<div class="reel"><div id="strip">${reel.map(id => card(id)).join('')}</div></div>`; }
    if (results) body += `<div class="cards result${results.length === 1 ? ' wait' : ''}">${results.map((x, i) => `<div style="animation-delay:${i*.14}s">${card(x.id, `<small>${x.isNew ? T('★ BARU!','★ NEW!') : x.refund ? `Max · +${x.refund}` : `Lv ${x.level}`}</small>`)}</div>`).join('')}</div>`;
    else body += `<div class="cards">${Store.ofRarity(3).map(id => card(id)).join('')}</div>`;
    body += `<p><small>${RARITY.map(r => `<span style="color:${r.col}">${rname(r)} ${r.rate}%</span>`).join(' · ')}<br>
      ${T('10x pasti dapat Epik ke atas. Legendaris dijamin dalam','10x guarantees Epic or better. Legendary guaranteed within')} ${Math.max(1, 40 - d.pity)} ${T('tarikan.','pulls.')}<br>
      ${T('Koin hanya dari bermain, tanpa uang asli. Senjata ganda menaikkan level.','Coins come only from playing, no real money. Duplicates level up weapons.')}</small></p>`;
    const draw = n => () => { const res = Store.pull(n); if (res) { SFX.tick(); gacha(res); } };
    show(body, [[`1x — ${Store.PRICE[1]} ${T('koin','coins')}`, draw(1), d.coins < Store.PRICE[1]], [`10x — ${Store.PRICE[10]} ${T('koin','coins')}`, draw(10), d.coins < Store.PRICE[10]], [T('Gudang Senjata','Armory'), () => armory()], [T('Kembali','Back'), menu]]);
    if (!results) return;
    const best = Math.max(...results.map(x => WEAPONS[x.id].r)), strip = $('#strip');
    if (strip) {
      const target = strip.children[26]; let n = 0; const tick = setInterval(() => { SFX.tick(); if (++n > 14 || !strip.isConnected) clearInterval(tick); }, 160);
      requestAnimationFrame(() => requestAnimationFrame(() => { strip.style.transform = `translateX(${strip.parentNode.clientWidth/2 - target.offsetLeft - target.offsetWidth/2}px)`; }));
      setTimeout(() => { if (!strip.isConnected) return; screen.querySelector('.wait').classList.remove('wait'); SFX.jackpot(best); }, 2900);
    } else SFX.jackpot(best);
  }
  function armory(slot = 1) {
    const d = data(), ids = Object.keys(WEAPONS).sort((a, b) => WEAPONS[b].r - WEAPONS[a].r);
    const stat = id => { const w = WEAPONS[id], lv = d.owned[id]; return `<small>Lv ${lv || '-'} · ${T('daya','dmg')} ${Math.round(w.dmg*(1 + .1*((lv||1)-1)))}${w.pellets > 1 ? '×' + w.pellets : ''} · ${w.mag}</small>`; };
    show(`<h2>${T('Gudang Senjata','Armory')}</h2><p>${Object.keys(d.owned).length}/${ids.length}. ${T('Pilih slot, lalu ketuk senjata.','Pick a slot, then tap a weapon.')}</p>
      <div class="cards slots">${d.load.map((id, i) => `<div data-slot="${i}" class="${i === slot ? 'sel' : ''}"><p>${T('Slot','Slot')} ${i+1}</p>${card(id, stat(id))}</div>`).join('')}</div>
      <div class="cards">${ids.map(id => `<div data-id="${id}" class="${d.owned[id] ? '' : 'locked'}">${card(id, stat(id))}</div>`).join('')}</div>`,
      [[T('Gacha','Gacha'), () => gacha()], [T('Kembali','Back'), menu]]);
    screen.querySelectorAll('[data-slot]').forEach(e => e.onclick = () => armory(+e.dataset.slot));
    screen.querySelectorAll('[data-id]').forEach(e => e.onclick = () => {
      const id = e.dataset.id; if (!d.owned[id]) return;
      const other = 1 - slot; if (d.load[other] === id) d.load[other] = d.load[slot];
      d.load[slot] = id; Store.save(); SFX.init(); SFX.reload(); const y = screen.scrollTop; armory(slot); screen.scrollTop = y;
    });
  }

  Game.hooks.say = (who, text) => queue.push([who, text]);
  Game.hooks.toast = text => { $('#toast').textContent = text; toastUntil = performance.now()/1000 + 2.6; };
  // percakapan dengan warga: jeda, mainkan adegan, lanjutkan
  Game.hooks.scene = (script, other, after) => setTimeout(() => {
    const s = Game.state; if (!s || s.over) return;
    playing = false; reset(); if (document.pointerLockElement) document.exitPointerLock();
    hud.classList.add('hidden'); Dialog.setTalk(s.p, other);
    Dialog.play(chTitle(current[1]), script, () => { if (Game.state === s) { resume(); after(); } });
  }, 0);
  Game.hooks.win = () => finish(true);
  Game.hooks.lose = () => finish(false);

  // ---------- keyboard & mouse ----------
  const keys = new Set();
  const actions = { KeyR:'reload', KeyE:'use', KeyG:'grenade', KeyQ:'swap', Digit1:'swap', Space:'jump', KeyH:'bandage', KeyJ:'pill', KeyN:'nv', KeyC:'crouch' };
  function axes() { const k = c => keys.has(c) ? 1 : 0; input.mx = k('KeyD') - k('KeyA'); input.mz = k('KeyW') - k('KeyS'); input.sprint = keys.has('ShiftLeft'); }
  function reset() { keys.clear(); input.mx = input.mz = 0; input.fire = input.sprint = input.aim = false; input.pressed.clear(); stickId = lookId = null; knob(0, 0); }
  addEventListener('keydown', e => {
    if (!playing) return;
    if (e.code === 'Escape' || e.code === 'KeyP') return pause();
    if (e.code === 'KeyV') { if (!e.repeat) input.aim = !input.aim; }
    else if (actions[e.code] && !e.repeat) input.pressed.add(actions[e.code]);
    if (e.code === 'Space') e.preventDefault();
    keys.add(e.code); axes();
  });
  addEventListener('keyup', e => { keys.delete(e.code); axes(); });
  addEventListener('mousedown', e => { if (!playing || touch) return; if (e.button === 2) { input.aim = true; return; } if (e.button) return; if (!document.pointerLockElement) lock(); input.fire = true; });
  addEventListener('mouseup', e => { if (!touch) { if (e.button === 2) input.aim = false; else input.fire = false; } });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => { if (playing && document.pointerLockElement) look(e.movementX, e.movementY, .0023); });
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && playing && !touch) pause(); });
  addEventListener('blur', pause);
  addEventListener('pointerdown', () => SFX.init(), { capture:true });
  function look(dx, dy, k) {
    const s = Game.state; if (!s) return;
    if (input.aim) k *= s.p.guns[s.p.cur]?.scope ? .3 : .65;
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
  const clock = s => `${s/60|0}:${String(Math.ceil(s) % 60).padStart(2,'0')}`;
  const E = {}, el = q => E[q] || (E[q] = $(q));
  const txt = (q, v) => { const e = el(q); if (e._t !== v) e.textContent = e._t = v; };
  const css = (q, k, v) => { const e = el(q), key = '_' + k; if (e[key] !== v) e.style[k] = e[key] = v; };
  const cls = (q, name, on) => el(q).classList.toggle(name, on);
  let frame = 0;
  function drawHud(now) {
    const s = Game.state, p = s.p, g = p.guns[p.cur], m = s.ch.stages[s.st]; if (!m) return;
    let obj = tr(m.text);
    if (m.type === 'kill' || m.type === 'hunt' || ((m.type === 'collect' || m.type === 'gen') && m.n > 1)) obj += `: ${Math.floor(s.progress)}/${m.n}`;
    if (m.type === 'survive' || m.type === 'hide') obj += s.stT < m.n ? ` — ${clock(m.n - s.stT)}` : ` — ${T('KE HELIKOPTER!','TO THE CHOPPER!')}`;
    const goal = s.items.find(i => i.type !== 'gen' || !i.on);
    if (goal && !s.ch.lost && !s.chasers.length) obj += ` · ${Math.round(Math.hypot(p.x - goal.x, p.z - goal.z))} m`;
    txt('#objective', obj);
    const boss = s.boss && s.boss.hp > 0;
    cls('#bossbar', 'hidden', !boss);
    if (boss) css('#bossbar i', 'width', Math.round(s.boss.hp/s.boss.max*100) + '%');
    css('#hpbar i', 'width', Math.round(p.hp/p.max*100) + '%');
    css('#stamina i', 'width', Math.round(p.stamina*100) + '%');
    cls('#rec', 'hidden', !p.nv); txt('#rec span', `● REC ${Math.ceil(p.bat)}%`);
    const bat = `${Math.ceil(p.bat)}% +${p.spare}`;
    txt('[data-k=bandage]', `${T('PERBAN','BANDAGE')} ${p.bandage}`); txt('[data-k=pill]', `${T('OBAT','PILLS')} ${p.pill}`);
    txt('[data-k=nv]', `${T('KAMERA','CAMERA')} ${bat}`); cls('[data-k=nv]', 'on', p.nv); cls('[data-k=crouch]', 'on', p.crouch);
    txt('#kit', s.ch.zombie ? '' : `H ${T('perban','bandage')} ${p.bandage} · J ${T('painkiller','painkiller')} ${p.pill} · N ${T('kamera','camera')} ${bat}`);
    cls('#scope', 'hidden', !(g?.scope && p.ads > .8));
    txt('#points', s.ch.survival ? `${s.points|0} ${T('poin','pts')}` : '');
    const punch = g.cls === 'fists' || (g.res && !g.ammo && !g.reserve);
    txt('[data-k=fire]', s.ch.zombie ? T('CAKAR','CLAW') : punch ? T('TINJU','PUNCH') : T('TEMBAK','FIRE'));
    css('#cross', 'display', punch ? 'none' : '');
    css('#ammo', 'color', g.res ? RARITY[g.r].col : '#ddd');
    txt('#ammo', g.cls === 'claws' ? `🧟 ${g.name}` : punch ? `👊 ${g.cls === 'fists' ? T('Tangan kosong','Bare fists') : T('Peluru habis: tinju','Out of ammo: punch')}` : `${g.name} ${p.reloading > 0 ? '…' : g.ammo}/${g.reserve}${s.ch.survival ? ' · 💣' + p.nades : ''}`);
    txt('#squad', tr(Game.DIFF[s.diff].name));
    const ctx = Game.context();
    txt('#prompt', p.healing ? `${p.healing.kind === 'bandage' ? T('Membalut luka...','Bandaging...') : T('Minum painkiller...','Taking painkillers...')} ${Math.round(p.healing.t/p.healing.dur*100)}%` : ctx ? `${touch ? '[' + T('PAKAI','USE') + ']' : '[E]'} ${ctx.text}` : '');
    css('#vignette', 'opacity', String(Math.round(Math.max(0, (.7 - p.hp/p.max), s.chase ? .35 + Math.sin(now*8)*.2 : 0)*20)/20));
    css('#fade', 'opacity', String(Math.round((s.anim ? Math.max(0, (s.anim.t/s.anim.dur - .72)/.28) : s.fade)*50)/50));
    css('#hitmark', 'opacity', s.hit > 0 ? '1' : '0');
    if (now > toastUntil && $('#toast').textContent) $('#toast').textContent = '';
    if (now > radioUntil) {
      const n = queue.shift();
      $('#radio').innerHTML = n ? `<img src="${Dialog.portrait(n[0])}" alt=""><span><b style="color:${Dialog.color(n[0])}">${REMOTE.includes(n[0]) && n[0] !== 'Ryan' ? '📡 ' : ''}${nameOf(n[0])}</b>${n[1]}</span>` : '';
      radioUntil = n ? now + Math.max(3.2, n[1].length*.06) : now;
      if (n && REMOTE.includes(n[0])) Game.ring(radioUntil - now, n[0]);
    }
    if (frame++ % 4) return;   // radar cukup 15x per detik
    radar.clearRect(0, 0, 120, 120);
    if (s.ch.lost || s.chasers.length) {   // tidak ada peta saat dikejar
      for (let i = 0; i < 90; i++) { const v = Math.random()*200 | 0; radar.fillStyle = `rgba(${v},${v},${v},.55)`; radar.fillRect(Math.random()*120, Math.random()*120, 4 + Math.random()*11, 3); }
      radar.fillStyle = '#000c'; radar.fillRect(4, 46, 112, 28);
      radar.fillStyle = Math.sin(now*6) > -.3 ? '#f44' : '#822'; radar.font = 'bold 13px monospace'; radar.textAlign = 'center';
      radar.fillText(T('SINYAL HILANG','SIGNAL LOST'), 60, 65, 108);
      return;
    }
    const c = Math.cos(p.yaw), sn = Math.sin(p.yaw);
    const dot = (o, color, size, clamp) => {
      const dx = o.x - p.x, dz = o.z - p.z; let x = (dx*c - dz*sn)*2, y = (dx*sn + dz*c)*2;
      const l = Math.hypot(x, y); if (l > 56) { if (!clamp) return; x *= 56/l; y *= 56/l; }
      radar.fillStyle = color; radar.fillRect(60 + x - size/2, 60 + y - size/2, size, size);
    };
    for (const z of s.zombies) dot(z, ZTYPES[z.type].human ? '#f90' : '#f43', z.type === 'boss' ? 9 : z.type === 'brute' ? 7 : 4);
    for (const n of s.npcs) dot(n, '#4f8', 4);
    if (s.crate) { dot(s.crate, '#fd3', 9, true); dot(s.ammo, '#8c5', 6); }
    for (const i of s.items) if (!i.on) dot(i, i.type === 'mark' ? '#fc3' : i.type === 'door' || i.type === 'loot' ? '#4f8' : '#4cf', 7, true);
    for (const d of s.drops) dot(d, '#f6f', 4);
    if (s.doc) dot(s.doc, '#fe9', 5);
    for (const u of s.supplies) dot(u, u.kind === 'ammo' ? '#bd7' : u.kind === 'battery' ? '#7fa' : '#fff', 3);
    if (s.evac) dot(s.evac, '#fff', 8, true);
    dot(p, '#fff', 5);
  }

  let last = performance.now(), due = 0, seen = 0, spent = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (t < due - 3) return;
    due = Math.max(due + 1000/60, t);
    const raw = (t - last)/1000, dt = Math.min(.05, raw); last = t;
    if (playing) { Game.update(dt); if (playing && Game.state) drawHud(t/1000); }
    Game.render(t/1000);
    if (!playing || raw > .5) { seen = spent = 0; return; }
    seen++; spent += raw;
    if (spent < 4) return;
    if (!['low','medium','high'].includes(data().gfx) && seen/spent < 40) {
      const down = { high:'medium', medium:'low' }[Game.level()];
      if (down) { data().autoLevel = down; Store.save(); Game.applyGfx(); }
    }
    seen = spent = 0;
  }
  // layar pembuka: nama developer + saran headset sambil menyiapkan peta
  function splash() {
    const el = $('#splash'), bar = $('#splash i'), maps = Object.keys(World.MAPS), t0 = performance.now();
    el.querySelector('h1').textContent = 'LOST SIGNAL'; el.querySelector('span').textContent = T('mempersembahkan', 'presents');
    el.querySelector('p').textContent = T('Pengalaman terbaik: gunakan headset', 'Best experience: use a headset');
    let n = 0;
    el.querySelector('small').textContent = T('MEMUAT...', 'LOADING...');
    const step = () => {
      const k = Math.min(1, (performance.now() - t0)/4200);
      if (n < maps.length && k*maps.length >= n) World.load(maps[n++]);
      bar.style.width = k*100 + '%';
      if (k < 1 || n < maps.length) return setTimeout(step, 80);
      el.classList.add('ready'); el.querySelector('small').textContent = T('KETUK UNTUK MULAI', 'TAP TO START');
      const go = () => { if (el.classList.contains('hidden')) return; el.classList.add('hidden'); SFX.init(); menu(); };
      el.addEventListener('click', go); addEventListener('keydown', go, { once:true });
    };
    step();
  }
  splash(); requestAnimationFrame(loop);
})();
