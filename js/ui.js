'use strict';
/* Menu dwibahasa, HUD, kontrol PC + HP, alur cerita, dan loop utama. */
(() => {
  const $ = s => document.querySelector(s);
  const screen = $('#screen'), hud = $('#hud'), input = Game.input, data = () => Store.data;
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (touch) document.body.classList.add('touch');
  let playing = false, radioUntil = 0, toastUntil = 0, queue = [], current = null;
  R.height = data().height; document.documentElement.lang = data().lang;

  function show(html, buttons, cls = '') {
    screen.innerHTML = html; screen.className = cls; screen.scrollTop = 0; hud.classList.add('hidden');
    for (const [label, fn, off] of buttons) {
      const b = document.createElement('button'); b.textContent = label; b.disabled = !!off;
      b.onclick = () => { SFX.init(); fn(); }; screen.appendChild(b);
    }
  }
  const docCount = () => Object.keys(data().docs).reduce((s, i) => s + (CHAPTERS[i]?.doc || 0), 0) + (data().flags.vial ? 2 : 0);
  const chTitle = i => `${T('BAB','CH')} ${i+1} — ${tr(CHAPTERS[i].title)}`;

  function claim(bonus = 0) {
    const s = Game.state; if (!s) return 0;
    const got = Math.floor((s.kills - s.claimed)/2) + bonus; s.claimed = s.kills;
    data().coins += got; Store.save(); return got;
  }
  function toMenuScene() { claim(); playing = false; Game.stop(); Game.backdrop = 'merah'; World.load('kota'); SFX.music('menu'); }
  function menu() {
    toMenuScene();
    const next = Math.min(data().unlocked, CHAPTERS.length - 1), secret = data().endings.good || data().endings.bad;
    show(`<img class="logo" src="assets/logo.svg" alt="ASURA LIE"><p>${T('Dijebak oleh negara sendiri. Ditinggalkan di kota yang sudah mati.','Betrayed by their own nation. Abandoned in a dead city.')}</p>`, [
      [`▶ ${data().unlocked ? T('LANJUTKAN','CONTINUE') : T('MULAI CERITA','START STORY')} · ${chTitle(next)}`, () => brief(next)],
      [`📖 ${T('PILIH BAB','CHAPTERS')}`, chapters],
      [`☣ ${T('MODE BERTAHAN (10 MENIT)','SURVIVAL (10 MINUTES)')}`, pickMap],
      [secret ? `🧟 ${tr(SECRET.title)}` : `❓ ??? (${T('tamatkan cerita','finish the story')})`, () => briefSpecial(SECRET), !secret],
      [`🎰 GACHA · ${data().coins} ${T('koin','coins')}`, () => gacha()], [`🔫 ${T('GUDANG SENJATA','ARMORY')}`, () => armory()],
      [`⚙ ${T('PENGATURAN','SETTINGS')}`, settings], ['🌐 ' + (data().lang === 'id' ? 'English' : 'Bahasa Indonesia'), () => { I18N.lang = data().lang === 'id' ? 'en' : 'id'; menu(); }],
      [`? ${T('KONTROL','CONTROLS')}`, help]], 'menu');
  }
  function settings() {
    const onoff = v => v ? T('NYALA','ON') : T('MATI','OFF');
    show(`<h2>${T('Pengaturan','Settings')}</h2>`, [
      [`${T('Bahasa','Language')}: ${data().lang === 'id' ? 'Indonesia' : 'English'}`, () => { I18N.lang = data().lang === 'id' ? 'en' : 'id'; settings(); }],
      [`${T('Musik','Music')}: ${onoff(data().music !== false)}`, () => { data().music = data().music === false; Store.save(); SFX.volumes(); settings(); }],
      [`${T('Efek suara','Sound effects')}: ${onoff(data().sfx !== false)}`, () => { data().sfx = data().sfx === false; Store.save(); SFX.volumes(); settings(); }],
      [`${T('Grafik','Graphics')}: ${data().height > 320 ? T('PS1 TAJAM','PS1 SHARP') : T('PS1 KLASIK','PS1 CLASSIC')}`, () => { R.height = data().height = data().height > 320 ? 300 : 480; Store.save(); settings(); }],
      [T('Kembali','Back'), menu]]);
  }
  function help() {
    show(`<h2>${T('Kontrol','Controls')}</h2><p><b>${T('HP','Phone')}:</b> ${T('joystick kiri untuk jalan (dorong penuh = lari), geser layar untuk melihat, tombol kanan untuk aksi.','left stick to move (push fully to sprint), drag to look, right buttons for actions.')}</p>
      <p><b>PC:</b> WASD, Shift, mouse, ${T('klik kanan/V bidik, R isi, E pakai, G granat, Q ganti, F regu, Esc jeda.','right click/V aim, R reload, E use, G grenade, Q swap, F squad, Esc pause.')}</p>
      <p>${T('Kotak Gacha = pilar cahaya kuning (ada di radar). Peti hijau = amunisi. Kertas emas = dokumen rahasia untuk good ending. Darah TIDAK pulih sendiri: pakai perban (menghentikan pendarahan) atau painkiller, dan butuh waktu. Amunisi langka; kalau habis kamu memakai pisau. KAMERA = penglihatan malam (pakai baterai). Si Penjagal tidak bisa dibunuh: lari, jongkok, atau sembunyi di loker.','Gacha Box = yellow light pillar (on radar). Green crate = ammo. Golden paper = secret document for the good ending. Health does NOT regenerate: bandage (stops bleeding) or painkillers, and both take time. Ammo is scarce; when it runs out you use a knife. CAMERA = night vision (uses battery). The Butcher cannot be killed: run, crouch, or hide in lockers.')}</p>`, [[T('Kembali','Back'), menu]]);
  }
  function chapters() {
    const e = data().endings;
    show(`<h2>${T('Pilih Bab','Chapters')}</h2><p>📄 ${T('Dokumen rahasia','Secret documents')}: <b class="coin">${docCount()}</b> / ${T('butuh','need')} ${DOCS_NEEDED}<br>Ending: ${e.good ? '✅' : '🔒'} Good · ${e.bad ? '✅' : '🔒'} Bad</p>`,
      [...CHAPTERS.map((c, i) => [`${i > data().unlocked ? '🔒 ' : data().docs[i] ? '📄 ' : ''}${chTitle(i)}`, () => brief(i), i > data().unlocked]),
       [`⚖ ${T('Ulangi keputusan akhir','Replay final decision')}`, finale, !(e.good || e.bad)], [T('Kembali','Back'), menu]]);
  }
  function pickMap() {
    show(`<h2>${tr(SURVIVAL.title)}</h2><p>${T('Pilih medan. Kotak Gacha ada di dekat titik awal dan pindah setelah 3 kali dipakai.','Choose a battlefield. The Gacha Box is near the start and moves after 3 uses.')}</p>`,
      [...Object.entries(World.MAPS).map(([k, m]) => [tr(m.name), () => briefSpecial({ ...SURVIVAL, map:k })]), [T('Kembali','Back'), menu]]);
  }

  // ---------- alur cerita ----------
  function scene(title, ch, script, then, extra) {
    playing = false; screen.classList.add('hidden'); hud.classList.add('hidden');
    Game.stop(); Game.backdrop = ch.env; if (ch.map) World.load(ch.map);
    const enters = new Set(script.map(l => l[3]?.enter).filter(Boolean));
    Dialog.setStage((ch.squad || []).filter(n => !enters.has(n) && (n !== 'Jaka' || ch.flashback || extra !== 'late' || data().flags.jaka)));
    Dialog.play(title, script, then, ch.music || 'sad');
  }
  const late = i => i >= 9 ? 'late' : '';
  function brief(i) {
    claim(); const ch = CHAPTERS[i];
    const ready = () => show(`<h2>${chTitle(i)}</h2><p>📍 ${tr(World.MAPS[ch.map].name)}</p><p>${T('MISI','MISSION')}:</p><p class="coin">${ch.stages.map((s, k) => `${k+1}. ${tr(s.text)}`).join('<br>')}</p>`,
      [[T('MULAI','START'), () => begin(ch, i)], [T('Ulangi cerita','Replay story'), () => brief(i)], ['Menu', menu]]);
    scene(chTitle(i), ch, ch.intro, ready, late(i));
  }
  function briefSpecial(ch) {
    claim(); scene(tr(ch.title), ch, ch.intro, () => show(`<h2>${tr(ch.title)}</h2><p>📍 ${tr(World.MAPS[ch.map].name)}</p>`, [[T('MULAI','START'), () => begin(ch, 0)], ['Menu', menu]]));
  }
  function begin(ch, i, stage = 0) {
    claim(); SFX.init(); current = [ch, i]; queue = []; radioUntil = 0; toastUntil = 0; $('#radio').innerHTML = ''; $('#toast').textContent = '';
    Game.start(ch, i, { stage, map:ch.map }); resume();
    Game.hooks.toast(tr(ch.stages[stage].text));
  }
  function resume() {
    playing = true; screen.classList.add('hidden'); hud.classList.remove('hidden'); reset();
    const s = Game.state;
    document.body.classList.toggle('unarmed', !!s.ch.noWeapon); document.body.classList.toggle('zombie', !!s.ch.zombie);
    $('[data-k=grenade]').textContent = s.ch.zombie ? T('TERKAM','LEAP') : T('GRANAT','NADE');
    $('[data-k=fire]').textContent = s.ch.zombie ? T('CAKAR','CLAW') : T('TEMBAK','FIRE');
    for (const [k, id, en] of [['reload','ISI','RELOAD'],['use','PAKAI','USE'],['swap','GANTI','SWAP'],['order','REGU','SQUAD'],['aim','BIDIK','AIM'],['crouch','JONGKOK','CROUCH']]) $(`[data-k=${k}]`).textContent = T(id, en);
    if (!touch) lock();
  }
  const lock = () => { try { const r = R.canvas.requestPointerLock(); if (r) r.catch(() => {}); } catch {} };
  function pause() {
    if (!playing || Dialog.open) return; playing = false; reset();
    show(`<h2>${T('Jeda','Paused')}</h2>`, [[T('Lanjut','Resume'), resume], [T('Ulang dari misi ini','Restart this objective'), () => begin(...current, Game.state.st)], [T('Ulang bab','Restart chapter'), () => begin(...current)], ['Menu', menu]]);
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function choose(ch, i) {
    const c = ch.choice;
    const pick = o => () => { Object.assign(data().flags, o.flag); Store.save(); scene(chTitle(i), ch, o.lines, () => cleared(ch, i)); };
    show(`<h2>${T('KEPUTUSAN','DECISION')}</h2><p>${tr(c.q)}</p>`, [[tr(c.a.text), pick(c.a)], [tr(c.b.text), pick(c.b)]]);
  }
  function cleared(ch, i, stat = '') {
    data().unlocked = Math.max(data().unlocked, Math.min(i + 1, CHAPTERS.length - 1)); Store.save();
    SFX.music('victory');
    show(`<h2>${T('BAB SELESAI','CHAPTER COMPLETE')}</h2>${stat}`, [[`${T('Bab berikutnya','Next chapter')} ▶`, () => brief(i + 1)], ['Menu', menu]]);
  }
  function finale() {
    claim(); playing = false; Game.stop(); Game.backdrop = 'fajar'; World.load('pelabuhan'); SFX.music('sad');
    show(`<h2>${T('KEPUTUSAN TERAKHIR','THE FINAL DECISION')}</h2><p>${tr(FINALE.q)}</p><p>📄 ${T('Dokumen','Documents')}: <b class="coin">${docCount()}</b> / ${DOCS_NEEDED}</p>`,
      [[tr(FINALE.a), () => begin(BROADCAST, 15)], [tr(FINALE.b), () => ending('bad')]]);
  }
  function ending(kind, reason = '') {
    const e = ENDINGS[kind], ch = { env:e.env, map: kind === 'good' ? 'desa' : 'kota', squad: kind === 'good' ? ['Dewi','Jaka'] : ['Dewi'] };
    data().endings[kind] = true; data().coins += kind === 'good' ? 1000 : 400; Store.save();
    scene(tr(e.title), ch, e.lines, () => {
      SFX.music(kind === 'good' ? 'victory' : 'sad');
      show(`<h2>${tr(e.title)}</h2>${reason}<p class="coin">+${kind === 'good' ? 1000 : 400} ${T('koin gacha','gacha coins')}</p><p>${T('TAMAT. Sebuah mode rahasia kini terbuka di menu...','THE END. A secret mode has appeared in the menu...')}</p>`,
        [['Menu', menu], [`⚖ ${T('Coba keputusan lain','Try the other decision')}`, finale]]);
    }, 'late');
  }
  function finish(win) {
    playing = false; reset(); if (document.pointerLockElement) document.exitPointerLock();
    const [ch, i] = current, s = Game.state, coins = claim(win ? (ch.survival ? 600 : 200) : 0), at = s.st;
    const stat = `<p><small>${T('Musuh tumbang','Enemies down')}: ${s.kills} · ${T('Waktu','Time')}: ${s.t/60|0}:${String(s.t%60|0).padStart(2,'0')}</small></p><p class="coin">+${coins} ${T('koin gacha','gacha coins')}</p>`;
    hud.classList.add('hidden');
    if (!win) { SFX.music('sad'); return show(`<h2>${T('KAMU GUGUR','YOU DIED')}</h2><p>${T('Kalamaya menambah satu penghuni.','Kalamaya has one more resident.')}</p>${stat}`,
      [[T('Lanjut dari misi terakhir','Retry this objective'), () => begin(ch, i, at)], [T('Ulang bab','Restart chapter'), () => begin(ch, i)], ['Menu', menu]]); }
    if (ch === BROADCAST) {
      if (docCount() >= DOCS_NEEDED) return ending('good');
      return ending('bad', `<p>${T(`Siaran terkirim, tapi buktinya kurang (${docCount()}/${DOCS_NEEDED}). Dunia tidak percaya. Cari dokumen emas di tiap bab.`, `The broadcast went out, but the proof was too thin (${docCount()}/${DOCS_NEEDED}). Find the golden documents in each chapter.`)}</p>`);
    }
    if (ch.survival || ch.zombie) return scene(tr(ch.title), ch, ch.outro, () => { SFX.music('victory'); show(`<h2>${T('BERHASIL','VICTORY')}</h2>${stat}`, [['Menu', menu]]); });
    scene(chTitle(i), ch, ch.outro, () => {
      if (ch.choice) return choose(ch, i);
      if (i === CHAPTERS.length - 1) return finale();
      cleared(ch, i, stat);
    }, late(i));
  }

  // ---------- gacha & gudang ----------
  const rname = r => T(r.name, r.en);
  const card = (id, extra = '') => { const w = WEAPONS[id], r = RARITY[w.r];
    return `<div class="card" style="--c:${r.col}"><img src="${weaponIcon(id)}" alt=""><b>${w.name}</b><i>${rname(r)}</i>${extra}</div>`; };
  function gacha(results) {
    const d = data();
    let body = `<h2>${T('Gacha Senjata','Weapon Gacha')}</h2><p>${T('Koin','Coins')}: <b class="coin">${d.coins}</b></p>`;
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
      <div class="cards slots">${d.load.map((id, i) => `<div data-slot="${i}" class="${i === slot ? 'sel' : ''}"><p>Slot ${i+1}</p>${card(id, stat(id))}</div>`).join('')}</div>
      <div class="cards">${ids.map(id => `<div data-id="${id}" class="${d.owned[id] ? '' : 'locked'}">${card(id, stat(id))}</div>`).join('')}</div>`,
      [['Gacha', () => gacha()], [T('Kembali','Back'), menu]]);
    screen.querySelectorAll('[data-slot]').forEach(e => e.onclick = () => armory(+e.dataset.slot));
    screen.querySelectorAll('[data-id]').forEach(e => e.onclick = () => {
      const id = e.dataset.id; if (!d.owned[id]) return;
      const other = 1 - slot; if (d.load[other] === id) d.load[other] = d.load[slot];
      d.load[slot] = id; Store.save(); SFX.init(); SFX.reload(); const y = screen.scrollTop; armory(slot); screen.scrollTop = y;
    });
  }

  Game.hooks.say = (who, text) => queue.push([who, text]);
  Game.hooks.toast = text => { $('#toast').textContent = text; toastUntil = performance.now()/1000 + 2.6; };
  // cutscene di tengah misi: jeda, mainkan adegan, lanjutkan
  Game.hooks.scene = script => setTimeout(() => {
    const s = Game.state; if (!s || s.over) return;
    playing = false; reset(); if (document.pointerLockElement) document.exitPointerLock();
    hud.classList.add('hidden'); Dialog.setStage(s.bots.map(b => b.name), s.p);
    Dialog.play(chTitle(current[1]), script, () => { if (Game.state === s) resume(); });
  }, 0);
  Game.hooks.win = () => finish(true);
  Game.hooks.lose = () => finish(false);

  // ---------- keyboard & mouse ----------
  const keys = new Set();
  const actions = { KeyR:'reload', KeyE:'use', KeyG:'grenade', KeyQ:'swap', Digit1:'swap', KeyF:'order', KeyH:'bandage', KeyJ:'pill', KeyN:'nv', KeyC:'crouch' };
  function axes() { const k = c => keys.has(c) ? 1 : 0; input.mx = k('KeyD') - k('KeyA'); input.mz = k('KeyW') - k('KeyS'); input.sprint = keys.has('ShiftLeft'); }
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
  function drawHud(now) {
    const s = Game.state, p = s.p, g = p.guns[p.cur], m = s.ch.stages[s.st]; if (!m) return;
    let obj = tr(m.text);
    if (m.type === 'kill' || m.type === 'hunt' || m.type === 'collect' || m.type === 'gen') obj += `: ${Math.floor(s.progress)}/${m.n}`;
    if (m.type === 'survive') obj += s.stT < m.n ? ` — ${clock(m.n - s.stT)}` : ` — ${T('KE HELIKOPTER!','TO THE CHOPPER!')}`;
    if (m.type === 'hold') obj += Math.hypot(p.x - s.radius.x, p.z - s.radius.z) < s.radius.r ? ` — ${clock(m.n - s.progress)}` : ` — ${T('masuk lingkaran hijau!','get inside the green circle!')}`;
    if (m.type === 'goto') obj += ` — ${Math.round(Math.hypot(p.x - s.items[0].x, p.z - s.items[0].z))} m`;
    $('#objective').textContent = obj;
    const boss = s.boss && s.boss.hp > 0;
    $('#bossbar').classList.toggle('hidden', !boss);
    if (boss) $('#bossbar i').style.width = s.boss.hp/s.boss.max*100 + '%';
    $('#hpbar i').style.width = p.hp/p.max*100 + '%';
    $('#stamina').classList.remove('hidden');
    $('#rec').classList.toggle('hidden', !p.nv); $('#rec span').textContent = `● REC ${Math.ceil(p.bat)}%`;
    const bat = `${Math.ceil(p.bat)}% +${p.spare}`;
    $('[data-k=bandage]').textContent = `${T('PERBAN','BANDAGE')} ${p.bandage}`; $('[data-k=pill]').textContent = `${T('OBAT','PILLS')} ${p.pill}`;
    $('[data-k=nv]').textContent = `${T('KAMERA','CAMERA')} ${bat}`; $('[data-k=nv]').classList.toggle('on', p.nv); $('[data-k=crouch]').classList.toggle('on', p.crouch);
    $('#kit').textContent = s.ch.zombie ? '' : `H ${T('perban','bandage')} ${p.bandage} · J painkiller ${p.pill} · N ${T('kamera','camera')} ${bat}`; $('#stamina i').style.width = p.stamina*100 + '%';
    $('#scope').classList.toggle('hidden', !(g?.scope && p.ads > .8));
    $('#points').textContent = s.ch.noWeapon || s.ch.zombie ? '' : `${s.points|0} ${T('poin','pts')}${s.dbl > 0 ? ' ×2' : ''}`;
    $('#ammo').style.color = g ? RARITY[g.r].col : '#f77';
    $('#ammo').textContent = !g ? T('TANPA SENJATA','UNARMED') : g.cls === 'claws' ? `🧟 ${g.name}` : !g.ammo && !g.reserve ? `🔪 ${T('PISAU (peluru habis)','KNIFE (no ammo)')}` : `${g.name}${g.lv > 1 ? ' Lv' + g.lv : ''} ${p.reloading > 0 ? '…' : g.ammo}/${g.reserve === Infinity ? '∞' : g.reserve} · 💣${p.nades}`;
    $('#squad').innerHTML = s.bots.map(b => `<div style="color:${b.down ? '#f66' : '#cec'}">${b.name} · ${b.down ? T('TUMBANG','DOWN') : Math.ceil(b.hp/b.max*100) + '%'}</div>`).join('');
    const ctx = Game.context();
    $('#prompt').textContent = p.healing ? `${p.healing.kind === 'bandage' ? T('Membalut luka...','Bandaging...') : T('Minum painkiller...','Taking painkillers...')} ${Math.round(p.healing.t/p.healing.dur*100)}%` : ctx ? `${touch ? '[' + T('PAKAI','USE') + ']' : '[E]'} ${ctx.text}` : '';
    $('#vignette').style.opacity = Math.max(0, (.7 - p.hp/p.max), s.chase ? .35 + Math.sin(now*8)*.2 : 0);
    $('#hitmark').style.opacity = s.hit > 0 ? 1 : 0;
    if (now > toastUntil) $('#toast').textContent = '';
    if (now > radioUntil) {
      const n = queue.shift();
      $('#radio').innerHTML = n ? `<img src="${Dialog.portrait(n[0])}" alt=""><span><b style="color:${Dialog.color(n[0])}">${nameOf(n[0])}</b>${n[1]}</span>` : '';
      radioUntil = n ? now + Math.max(3.2, n[1].length*.06) : now;
    }
    radar.clearRect(0, 0, 120, 120);
    const c = Math.cos(p.yaw), sn = Math.sin(p.yaw);
    const dot = (o, color, size, clamp) => {
      const dx = o.x - p.x, dz = o.z - p.z; let x = (dx*c - dz*sn)*2, y = (dx*sn + dz*c)*2;
      const l = Math.hypot(x, y); if (l > 56) { if (!clamp) return; x *= 56/l; y *= 56/l; }
      radar.fillStyle = color; radar.fillRect(60 + x - size/2, 60 + y - size/2, size, size);
    };
    for (const z of s.zombies) if (z.type !== 'stalker' || Math.hypot(z.x-p.x, z.z-p.z) < 22) dot(z, ZTYPES[z.type].human ? '#f90' : '#f43', z.type === 'boss' || z.type === 'raka' || z.type === 'stalker' ? 9 : z.type === 'brute' ? 7 : 4);
    for (const b of s.bots) dot(b, b.down ? '#fa0' : '#4f8', 5, b.down);
    if (s.crate) { dot(s.crate, '#fd3', 9, true); dot(s.ammo, '#8c5', 6); }
    for (const i of s.items) if (!i.on) dot(i, '#4cf', 7, true);
    for (const d of s.drops) dot(d, '#f6f', 5);
    if (s.radius) dot(s.radius, '#3fc', 8, true);
    if (s.doc) dot(s.doc, '#fe9', 5);
    for (const u of s.supplies) dot(u, u.kind === 'ammo' ? '#bd7' : u.kind === 'battery' ? '#7fa' : '#fff', 3);
    if (s.evac) dot(s.evac, '#fff', 8, true);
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
