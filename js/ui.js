'use strict';
/* Menu 6 bahasa, HUD, kontrol PC + HP, alur cerita, dan loop utama. */
(() => {
  const $ = s => document.querySelector(s);
  const screen = $('#screen'), hud = $('#hud'), input = Game.input, data = () => Store.data;
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (touch) document.body.classList.add('touch');
  let playing = false, radioUntil = 0, toastUntil = 0, queue = [], current = null, runLock = false, wheelUntil = 0;
  Game.applyGfx(); document.documentElement.lang = data().lang;

  const ic = Icons.html;
  // label tombol boleh memuat [i:nama] untuk ikon buatan sendiri
  const rich = t => String(t).replace(/[&<>]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' })[c]).replace(/\[i:(\w+)\]/g, (m, n) => ic(n));
  function show(html, buttons, cls = '') {
    screen.innerHTML = html; screen.className = cls; screen.scrollTop = 0; hud.classList.add('hidden');
    for (const [label, fn, off] of buttons) {
      const b = document.createElement('button'); b.innerHTML = rich(label); b.disabled = !!off;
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
    const next = Math.min(data().unlocked5 || 0, CHAPTERS.length - 1), e = data().endings5 || {}, secret = e.good || e.bad || e.absurd;
    const tag = Math.random()*TAGS.length | 0;
    show(`<img class="logo" src="assets/logo.svg" alt="LOST SIGNAL"><p><small>${T('sebuah game dari','a game by')} <b>meoww</b><br><i>${T(TAGS_ID[tag], TAGS[tag])}</i></small></p>`, [
      [`[i:play] ${data().unlocked5 ? T('LANJUTKAN','CONTINUE') : T('MULAI CERITA','START STORY')} · ${chTitle(next)}`, () => brief(next)],
      [`[i:book] ${T('PILIH BAB','CHAPTERS')}`, chapters],
      [`[i:skull] ${T('KESULITAN','DIFFICULTY')}: ${diffName()}`, () => { data().diff = (data().diff + 1) % 4; Store.save(); menu(); }],
      [`[i:hazard] ${T('BERTAHAN TANPA AKHIR','ENDLESS SURVIVAL')}`, () => pickMap(false)],
      [`[i:cube] Sandbox`, () => pickMap(true)],
      [`[i:zombie] ${T('MODE ZOMBIE','ZOMBIE MODE')}`, zombies],
      [`[i:slot] ${T('GACHA (Mode Bertahan)','GACHA (Survival)')} · ${data().coins}`, () => gacha()], [`[i:gun] ${T('GUDANG SENJATA','ARMORY')}`, () => armory()],
      [`[i:gear] ${T('PENGATURAN','SETTINGS')}`, () => settings()], [`[i:globe] ${T('Bahasa','Language')}: ${I18N.name}`, () => languages(menu)],
      [`[i:question] ${T('CARA BERTAHAN HIDUP','HOW TO SURVIVE')}`, help]], 'menu');
  }
  function languages(back) {
    show(`<h2>${T('Bahasa','Language')}</h2>`, [...LANGS.map(([k, name]) => [(data().lang === k ? '[i:check] ' : '') + name, () => { I18N.lang = k; back(); }]), [T('Kembali','Back'), back]]);
  }
  const GFX = { auto:['OTOMATIS','AUTO'], low:['RENDAH (paling lancar)','LOW (smoothest)'], medium:['SEDANG','MEDIUM'], high:['TINGGI','HIGH'] };
  function slider(key, label, min, max) {
    const v = data()[key] ?? 1;
    return `<p class="slide"><b>${label}: <span data-val="${key}">${Math.round(v*100)}%</span></b><input type="range" data-set="${key}" min="${min}" max="${max}" step="0.05" value="${v}"></p>`;
  }
  function settings(back = menu) {
    const again = () => settings(back), onoff = v => v ? T('NYALA','ON') : T('MATI','OFF'), gfx = GFX[data().gfx] ? data().gfx : 'auto';
    show(`<h2>${T('Pengaturan','Settings')}</h2>${slider('sens', T('Sensitivitas lihat','Look sensitivity'), .3, 3)}${slider('sensAim', T('Sensitivitas saat membidik','Aim sensitivity'), .3, 3)}`, [
      [`[i:use] ${T('Atur posisi & ukuran tombol','Move & resize buttons')}`, () => Controls.edit(back === menu ? 'normal' : Game.state?.sand ? 'sandbox' : Game.state?.ch.zombie ? 'zombie' : 'normal', again)],
      [`${T('Bahasa','Language')}: ${I18N.name}`, () => languages(again)],
      [`${T('Musik','Music')}: ${onoff(data().music !== false)}`, () => { data().music = data().music === false; Store.save(); SFX.volumes(); again(); }],
      [`${T('Efek suara','Sound effects')}: ${onoff(data().sfx !== false)}`, () => { data().sfx = data().sfx === false; Store.save(); SFX.volumes(); again(); }],
      [`${T('Grafik','Graphics')}: ${tr(GFX[gfx])}`, () => { const k = Object.keys(GFX); data().gfx = k[(k.indexOf(gfx) + 1) % k.length]; data().autoLevel = null; Store.save(); Game.applyGfx(); again(); }],
      [T('Kembali','Back'), back]]);
    screen.querySelectorAll('[data-set]').forEach(e => e.oninput = () => { data()[e.dataset.set] = +e.value; screen.querySelector(`[data-val="${e.dataset.set}"]`).textContent = Math.round(e.value*100) + '%'; Store.save(); });
  }
  function help() {
    show(`<h2>${T('Cara bertahan hidup','How to survive')}</h2><p><b>${T('HP','Phone')}:</b> ${T('joystick kiri untuk jalan, geser layar untuk melihat, tombol LARI untuk berlari. Stamina hanya berkurang saat berlari.','left stick to move, drag to look, tap RUN to sprint. Stamina only drains while running.')}</p>
      <p><b>PC:</b> WASD, Shift, ${T('mouse','mouse')}, Space ${T('lompat','jump')}, C ${T('jongkok','crouch')}, E ${T('pakai','use')}, R ${T('isi','reload')}, Q ${T('ganti senjata/tinju','swap gun/fists')}, V ${T('bidik','aim')}, H ${T('perban','bandage')}, J ${T('painkiller','painkiller')}, N ${T('kamera malam','night camera')}, Esc.</p>
      <p>${T('Darah tidak pulih sendiri. Monster besar berdarah tebal: bisa tumbang, tapi bangkit lagi. Kalau dia melihatmu masuk loker, lokernya dijebol. Kalau tanganmu digigit, ketuk berulang-ulang. Si Pengantin diam selama kamu menatapnya, mendekat saat kamu membelakanginya, dan tidak bisa mati.','Health does not regenerate. Big monsters have thick health: they can fall, but they get back up. If one sees you enter a locker, it smashes it. If something bites your hand, tap repeatedly. The Bride stays still while you watch her, creeps closer when you turn away, and cannot die.')}</p>`, [[T('Kembali','Back'), menu]]);
  }
  function zombies() {
    const open = data().zunlocked || 0, e = data().endings5 || {}, bonus = e.good || e.bad || e.absurd;
    show(`<h2>${ic('zombie')} ${T('MODE ZOMBIE','ZOMBIE MODE')}</h2><p>${T('Sekarang kamu yang menggigit. Makan cukup banyak, lalu bermutasi jadi mini bos.','Now you do the biting. Eat enough, then mutate into a mini boss.')}</p>`,
      [...ZSTORY.map((c, i) => [`${i > open ? '[i:lock] ' : ''}${T('BAB','CH')} ${i+1} — ${tr(c.title)}`, () => briefSpecial(c), i > open]),
       [bonus ? `[i:star] ${T('Bonus','Bonus')}: ${tr(SECRET.title)}` : `[i:question] ??? (${T('tamatkan cerita','finish the story')})`, () => briefSpecial(SECRET), !bonus], [T('Kembali','Back'), menu]]);
  }
  function chapters() {
    const e = data().endings5 || {};
    show(`<h2>${T('Pilih Bab','Chapters')}</h2><p>${ic('doc')} ${T('Dokumen rahasia','Secret documents')}: <b class="coin">${DOC()}</b> / ${T('butuh','need')} ${DOCS_NEEDED}<br>${T('Ending','Endings')}: ${ic(e.good ? 'check' : 'lock')} ${T('Baik','Good')} · ${ic(e.bad ? 'check' : 'lock')} ${T('Buruk','Bad')} · ${ic(e.absurd ? 'check' : 'lock')} ${T('Absurd','Absurd')}</p>`,
      [...CHAPTERS.map((c, i) => [`${i > (data().unlocked5 || 0) ? '[i:lock] ' : data().docs5?.[i] ? '[i:doc] ' : ''}${chTitle(i)}`, () => brief(i), i > (data().unlocked5 || 0)]),
       [`[i:scale] ${T('Ulangi keputusan akhir','Replay final decision')}`, finale, !(e.good || e.bad || e.absurd)], [T('Kembali','Back'), menu]]);
  }
  // persiapan mode bertahan / sandbox: teman, cuaca, pengaturan, lalu medan
  const SPAWN = [['tidak ada','off'],['sedikit','few'],['banyak','many'],['LAUTAN','HORDE']];
  const sandOpts = () => ({ auto:1, type:'mix', god:false, ammo:true, monsters:false, ...data().sand });
  function pickMap(sand) {
    const slots = data().helpers || (data().helpers = ['', '', '']), ids = ['', ...Object.keys(Game.BOTS)], o = sandOpts();
    const onoff = v => v ? T('NYALA','ON') : T('MATI','OFF'), again = () => { Store.save(); const y = screen.scrollTop; pickMap(sand); screen.scrollTop = y; };
    const set = patch => { data().sand = { ...o, ...patch }; again(); };
    const types = ['mix', ...Object.keys(ZTYPES).filter(k => !ZTYPES[k].boss && !ZTYPES[k].human && !['boss','raka','stalker'].includes(k))];
    const best = data().best;
    const opts = sand ? [
      [`${T('Zombie muncul','Zombie spawns')}: ${T(...SPAWN[o.auto])}`, () => set({ auto:(o.auto + 1) % 4 })],
      [`${T('Jenis zombie','Zombie type')}: ${o.type === 'mix' ? T('campur','mixed') : o.type}`, () => set({ type:types[(types.indexOf(o.type) + 1) % types.length] })],
      [`${T('Makhluk khusus','Special monsters')}: ${onoff(o.monsters)}`, () => set({ monsters:!o.monsters })],
      [`${T('Mode kebal','God mode')}: ${onoff(o.god)}`, () => set({ god:!o.god })],
      [`${T('Peluru tak terbatas','Infinite ammo')}: ${onoff(o.ammo)}`, () => set({ ammo:!o.ammo })]] : [];
    show(`<h2>${sand ? ic('cube') + ' Sandbox' : tr(SURVIVAL.title)}</h2><p>${sand ? T('Tanpa aturan, tanpa skor, tanpa rasa malu.','No rules, no score, no shame.') + '<br>' : ''}${T('Pilih teman (0 sampai 3), cuaca, lalu medan.','Pick up to 3 helpers, the weather, then a battlefield.')}${!sand && best ? `<br><span class="coin">${T('Rekor','Best')}: ${clock(best.time)} · ${T('GELOMBANG {0}','WAVE {0}', best.wave)} · ${ic('skull')} ${best.kills}</span>` : ''}</p>`,
      [...slots.map((id, i) => [`[i:helper] ${T('TEMAN','HELPER')} ${i+1}: ${id ? nameOf(Game.BOTS[id].name) + ' · ' + WEAPONS[Game.BOTS[id].gun].name : T('kosong','none')}`, () => {
         let k = ids.indexOf(id); do k = (k + 1) % ids.length; while (ids[k] && slots.includes(ids[k])); slots[i] = ids[k]; again(); }]),
       ...opts,
       [`[i:cloud] ${T('CUACA','WEATHER')}: ${tr(WEATHER[wx])}`, () => { const k = Object.keys(WEATHER); wx = k[(k.indexOf(wx) + 1) % k.length]; again(); }],
       ...Object.entries(World.MAPS).filter(([k, m]) => k !== 'ruang' && k !== 'kabin' && !m.cine && !m.story && (sand || !m.flat)).sort(([, a], [, b]) => !!b.flat - !!a.flat).map(([k, m]) => [`[i:pin] ${tr(m.name)}`, () => {
         const ch = { ...SURVIVAL, map:k, weather: wx === 'auto' ? 'malam' : wx, env: wx === 'auto' ? 'merah' : 'malam', bots:slots.filter(Boolean) };
         if (!sand) return briefSpecial(ch);
         begin({ ...ch, sandbox:true, title:['Sandbox','Sandbox'], stages:[{ type:'endless', n:1, text:['Sandbox','Sandbox'] }] }, 0);
       }]), [T('Kembali','Back'), menu]]);
  }
  // inventaris sandbox di tengah permainan
  let tab = 'blok';
  const TABS = [['blok','cube','Balok','Blocks'], ['struktur','house','Bangunan','Buildings'], ['benda','barrel','Benda','Objects'], ['barang','bandage','Barang','Items'], ['senjata','gun','Senjata','Weapons'],
    ['zombie','zombie','Musuh','Enemies'], ['bot','helper','Bot','Bots'], ['kuasa','zap','Kuasa','Powers'], ['atur','atur','Atur','Options']];
  const WEATHERS = ['malam','hujan','badai'], SKIES = [['malam','Malam','Night'], ['merah','Langit merah','Red sky'], ['fajar','Fajar','Dawn'], ['gelap','Gelap gulita','Pitch black']];
  function lab() {
    if (!Game.state?.sand) return; playing = false; reset(); if (document.pointerLockElement) document.exitPointerLock();
    const s = Game.state, o = s.sand, onoff = v => v ? T('NYALA','ON') : T('MATI','OFF');
    const stay = fn => () => { fn(); const y = screen.scrollTop; lab(); screen.scrollTop = y; };
    const tiles = tab === 'atur' ? '' : `<div class="inv">${Sandbox.entries(tab).map(e => `<span data-id="${e.id}" data-cat="${e.cat || tab}" class="${Sandbox.hand.id === e.id && Sandbox.hand.cat === (e.cat || tab) ? 'sel' : ''}">${e.img ? `<img class="pic" src="${e.img}" alt="">` : ic(e.icon)}<b>${e.label}</b></span>`).join('')}</div>`;
    const amount = tab === 'zombie' || tab === 'bot' ? `<div class="grid"><b>${T('Jumlah sekali pasang','Amount per tap')}:</b>${[1,5,10,25,50].map(n => `<span data-qty="${n}" class="${Sandbox.qty === n ? 'sel' : ''}">${n}×</span>`).join('')}</div>` : '';
    const counts = `<p><small>${T('Balok','Blocks')} ${Sandbox.count.blocks}/${Sandbox.MAX.blocks} · ${T('Benda','Objects')} ${Sandbox.count.props}/${Sandbox.MAX.props} · ${T('Karakter','Characters')} ${s.zombies.length + s.bots.length + s.chasers.length + s.npcs.length}/${Sandbox.MAX.units} · Bot ${s.bots.length}</small></p>`;
    const weather = WEATHERS.indexOf(s.ch.weather), sky = SKIES.findIndex(k => k[0] === s.env);
    const options = tab !== 'atur' ? [] : [
      [`${T('Zombie muncul sendiri','Zombie spawns')}: ${T(...SPAWN[o.auto])}`, stay(() => Game.sandbox('set', { auto:(o.auto + 1) % 4 }))],
      [`${T('Mode kebal','God mode')}: ${onoff(o.god)}`, stay(() => Game.sandbox('set', { god:!o.god }))],
      [`${T('Peluru tak terbatas','Infinite ammo')}: ${onoff(o.ammo)}`, stay(() => Game.sandbox('set', { ammo:!o.ammo }))],
      [`${T('Makhluk khusus muncul','Special monsters')}: ${onoff(o.monsters)}`, stay(() => Game.sandbox('set', { monsters:!o.monsters }))],
      [`[i:cloud] ${T('Cuaca','Weather')}: ${tr(WEATHER[WEATHERS[Math.max(0, weather)]])}`, stay(() => { s.ch.weather = WEATHERS[(weather + 1) % 3]; SFX.weather(s.ch.weather, !!World.info.indoor); })],
      [`${T('Langit','Sky')}: ${T(SKIES[Math.max(0, sky)][1], SKIES[Math.max(0, sky)][2])}`, stay(() => { s.env = SKIES[(sky + 1) % SKIES.length][0]; })],
      [T('Obati dan isi penuh','Heal and refill'), () => { Game.sandbox('heal'); resume(); }],
      [`[i:trash] ${T('Hapus semua bangunan','Delete all buildings')}`, () => { Sandbox.tool('demolish'); resume(); }],
      [`[i:gear] ${T('Atur tombol & sensitivitas','Buttons & sensitivity')}`, () => settings(lab)]];
    show(`<h2>${ic('bag')} ${T('Inventaris','Inventory')}</h2><div class="grid tabs">${TABS.map(([k, icon, id, en]) => `<span data-tab="${k}" class="${k === tab ? 'sel' : ''}">${ic(icon)} ${T(id, en)}</span>`).join('')}</div>${amount}${tiles}${counts}`,
      [[T('Lanjut','Resume'), resume], ...options, [T('Menu','Menu'), menu]], 'wide');
    screen.querySelectorAll('[data-tab]').forEach(e => e.onclick = () => { tab = e.dataset.tab; SFX.tick(); lab(); });
    screen.querySelectorAll('[data-qty]').forEach(e => e.onclick = () => { Sandbox.qty = +e.dataset.qty; SFX.tick(); stay(() => {})(); });
    screen.querySelectorAll('[data-id]').forEach(e => e.onclick = () => {
      const { id, cat } = e.dataset, label = e.querySelector('b').textContent;
      SFX.init(); Sandbox.select(cat, id); resume();
      if (cat !== 'kuasa') { Game.hooks.toast(cat === 'senjata' ? `+ ${label}` : T('{0} dipilih. Tekan PASANG.','{0} selected. Press PLACE.', label)); hotbar(); }
    });
  }
  // barang yang terakhir dipakai, bisa diganti tanpa membuka inventaris
  function hotbar() {
    const bar = $('#hotbar'); if (!Game.state?.sand) { bar.innerHTML = ''; return; }
    bar.innerHTML = Sandbox.recent.map((h, i) => { const e = Sandbox.info(h); return e ? `<div data-hot="${i}" class="${h === Sandbox.hand ? 'sel' : ''}">${e.img ? `<img class="pic" src="${e.img}" alt="">` : ic(e.icon)}</div>` : ''; }).join('');
  }
  function hot(i) { const h = Sandbox.recent[i]; if (!h) return; Sandbox.select(h.cat, h.id); SFX.tick(); hotbar(); Game.hooks.toast(Sandbox.info(h).label); }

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
    const ready = () => show(`<h2>${chTitle(i)}</h2><p>${ic('pin')} ${tr(World.MAPS[ch.map].name)} · ${tr(WEATHER[ch.weather])} · ${ic('skull')} ${diffName()}</p><p>${T('MISI','MISSION')}:</p><p class="coin">${ch.stages.map((s, k) => `${k+1}. ${tr(s.text)}`).join('<br>')}</p>`,
      [[T('MULAI','START'), () => begin(ch, i)], [T('Ulangi cerita','Replay story'), () => brief(i)], [T('Menu','Menu'), menu]]);
    const intro = () => scene(chTitle(i), { env:ch.env, map:ch.map, weather:ch.weather, pose:ch.pose }, ch.intro, ready);
    if (ch.pre) return scene(chTitle(i), { ...ch.pre, weather:ch.weather, music:'sad' }, ch.pre.lines, () => movie(ch.cine, ch, intro));
    intro();
  }
  function briefSpecial(ch) {
    claim(); scene(tr(ch.title), { env:ch.env, map:ch.map, weather:ch.weather }, ch.intro, () => show(`<h2>${tr(ch.title)}</h2><p>${ic('pin')} ${tr(World.MAPS[ch.map].name)} · ${ic('skull')} ${diffName()}</p>${ch.zombie ? `<p class="coin">${ch.stages.map((s, k) => `${k+1}. ${tr(s.text)}`).join('<br>')}</p>` : ''}`, [[T('MULAI','START'), () => begin(ch, 0)], [T('Menu','Menu'), menu]]));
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
    $('[data-k=grenade] span').textContent = s.ch.zombie ? T('TERKAM','LEAP') : T('GRANAT','NADE'); face('grenade', s.ch.zombie ? 'leap' : 'nade');
    $('[data-k=mutate] span').textContent = T('MUTASI','MUTATE');
    for (const [k, id, en] of [['reload','ISI','RELOAD'],['use','PAKAI','USE'],['swap','GANTI','SWAP'],['aim','BIDIK','AIM'],['crouch','JONGKOK','CROUCH'],['jump','LOMPAT','JUMP']]) $(`[data-k=${k}] span`).textContent = T(id, en);
    document.body.classList.toggle('sandbox', !!s.sand);
    $('[data-k=run] span').textContent = T('LARI','RUN');
    for (const [k, id, en] of [['place','PASANG','PLACE'],['break','HANCUR','BREAK'],['ghost','HANTU','GHOST'],['smite','PETIR','SMITE'],['freeze','BEKU','FREEZE'],['possess','RASUKI','POSSESS'],['order','PERINTAH','ORDER']]) $(`[data-k=${k}] span`).textContent = T(id, en);
    hotbar(); Controls.apply();
    if (!touch) lock();
  }
  const lock = () => { try { const r = R.canvas.requestPointerLock(); if (r) r.catch(() => {}); } catch {} };
  function pause() {
    if (!playing || Dialog.open || Cine.open) return; playing = false; reset(); paused();
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function paused() {
    const retry = Game.state.diff < 3 ? [[T('Ulang dari misi ini','Restart this objective'), () => begin(...current, Game.state.st)]] : [];
    show(`<h2>${T('Jeda','Paused')}</h2>`, [[T('Lanjut','Resume'), resume], ...(Game.state.sand ? [[`[i:bag] ${T('Inventaris','Inventory')}`, lab]] : retry), [T('Ulang bab','Restart chapter'), () => begin(...current)], [`[i:gear] ${T('Pengaturan','Settings')}`, () => settings(paused)], [T('Menu','Menu'), menu]]);
  }
  function cleared(i, stat = '') {
    show(`<h2>${T('BAB SELESAI','CHAPTER COMPLETE')}</h2>${stat}`, [[`${T('Bab berikutnya','Next chapter')} [i:play]`, () => brief(i + 1)], [T('Menu','Menu'), menu]]);
  }
  function finale() {
    claim(); playing = false; Game.stop(); Game.backdrop = 'fajar'; World.load('pelabuhan'); SFX.weather('hujan'); SFX.music('sad');
    show(`<h2>${T('KEPUTUSAN TERAKHIR','THE FINAL DECISION')}</h2><p>${tr(FINALE.q)}</p><p>${ic('doc')} ${T('Dokumen','Documents')}: <b class="coin">${DOC()}</b> / ${DOCS_NEEDED}</p>`,
      [[tr(FINALE.a), () => DOC() >= DOCS_NEEDED ? ending('good') : ending('bad', `<p>${T('Siaran selesai, tapi buktinya kurang ({0}). Cari dokumen emas di tiap bab.', 'The broadcast finished, but the proof was too thin ({0}). Find the golden documents.', `${DOC()}/${DOCS_NEEDED}`)}</p>`)], [tr(FINALE.b), () => ending('bad')], [`🍳 ${tr(FINALE.c)}`, () => ending('absurd')]]);
  }
  function ending(kind, reason = '') {
    const e = ENDINGS[kind];
    data().endings5 = { ...data().endings5, [kind]:true }; data().coins += kind === 'good' ? 1000 : kind === 'absurd' ? 666 : 400; Store.save();
    scene(tr(e.title), { env:e.env, map:e.map, squad:e.squad, music: kind === 'good' ? 'farewell' : kind === 'absurd' ? 'epic' : 'sad' }, e.lines, () => {
      SFX.music(kind === 'bad' ? 'sad' : 'victory'); if (kind === 'absurd') SFX.rimshot();
      show(`<h2>${tr(e.title)}</h2>${reason}<p>${T('TAMAT. Terima kasih sudah bermain. — meoww','THE END. Thank you for playing. — meoww')}</p>`, [[T('Menu','Menu'), menu], [`[i:scale] ${T('Coba keputusan lain','Try the other decision')}`, finale]]);
    });
  }
  function finish(win) {
    playing = false; reset(); if (document.pointerLockElement) document.exitPointerLock();
    const [ch, i] = current, s = Game.state, coins = claim(win ? (ch.survival ? 600 : 200) : 0), at = s.st, hard = s.diff === 3;
    const stat = `<p><small>${T('Musuh tumbang','Enemies down')}: ${s.kills} · ${T('Waktu','Time')}: ${s.t/60|0}:${String(s.t%60|0).padStart(2,'0')}</small></p><p class="coin">+${coins} ${T('koin','coins')}</p>`;
    hud.classList.add('hidden'); SFX.weather();
    const jokes = ch.zombie ? QUIPS.zdeath : QUIPS.death, joke = jokes[Math.random()*jokes.length | 0], epitaph = `<p><i>${T(joke[1], joke[2])}</i></p>`;
    if (!win && ch.survival) {   // bertahan tanpa akhir: catat rekor
      let record = false;
      if (!ch.sandbox && s.t > (data().best?.time || 0)) { data().best = { time:s.t, wave:s.wave, kills:s.kills }; Store.save(); record = true; }
      SFX.music('sad'); SFX.wahwah();
      return show(`<h2>${T('KAMU BERTAHAN {0}','YOU LASTED {0}', clock(s.t))}</h2>${record ? `<p class="coin">${ic('trophy')} ${T('REKOR BARU!','NEW RECORD!')} ${ic('trophy')}</p>` : ''}<p>${T('GELOMBANG {0}','WAVE {0}', s.wave)} · ${ic('skull')} ${s.kills}</p>${epitaph}<p class="coin">+${coins + (ch.sandbox ? 0 : claim(s.wave*40))} ${T('koin','coins')}</p>`,
        [[T('Ulang','Try again'), () => begin(ch, i)], [T('Menu','Menu'), menu]]);
    }
    if (!win) { SFX.music('sad'); SFX.wahwah(); return show(`<h2>${T('KAMU GUGUR','YOU DIED')}</h2><p>${hard ? T('Mode mustahil: tidak ada titik simpan.','Impossible mode: no checkpoints.') : T('Sinyalmu hilang untuk selamanya... kecuali kamu mencoba lagi.','Your signal is gone... unless you try again.')}</p>${epitaph}${stat}`,
      [...(hard ? [] : [[T('Lanjut dari misi terakhir','Retry this objective'), () => begin(ch, i, at)]]), [T('Ulang bab','Restart chapter'), () => begin(ch, i)], [T('Menu','Menu'), menu]]); }
    const where = { env:ch.env, map:s.map, weather:ch.weather };
    if (ch.zstory !== undefined) {
      const next = ZSTORY[ch.zstory + 1];
      data().zunlocked = Math.max(data().zunlocked || 0, Math.min(ZSTORY.length - 1, ch.zstory + 1)); Store.save();
      return scene(tr(ch.title), where, ch.outro, () => { SFX.music('victory'); if (!next) SFX.rimshot();
        show(`<h2>${next ? T('BAB SELESAI','CHAPTER COMPLETE') : T('BERHASIL','VICTORY')}</h2>${next ? '' : `<p>${T('Tamat. Budi kini Presiden Komisaris. Tidak ada yang menyadari bedanya.','The end. Gary is now the Chairman. Nobody has noticed the difference.')}</p>`}${stat}`,
          [...(next ? [[`${T('Bab berikutnya','Next chapter')} [i:play]`, () => briefSpecial(next)]] : []), [T('Menu','Menu'), menu]]); });
    }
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
    if (results) body += `<div class="cards result${results.length === 1 ? ' wait' : ''}">${results.map((x, i) => `<div style="animation-delay:${i*.14}s">${card(x.id, `<small>${x.isNew ? ic('star') + ' ' + T('BARU!','NEW!') : x.refund ? `Max · +${x.refund}` : `Lv ${x.level}`}</small>`)}</div>`).join('')}</div>`;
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

  // deretan ikon untuk memilih senjata yang dibawa
  function wheel() {
    const p = Game.state?.p; if (!p) return;
    $('#wheel').innerHTML = p.guns.map((g, i) => `<div data-w="${i}" class="${i === p.cur ? 'sel' : ''}">${WEAPONS[g.key] ? `<img src="${weaponIcon(g.key)}" alt="">` : ic('fist', 'big')}<br>${g.name}</div>`).join('');
    $('#wheel').classList.remove('hidden'); wheelUntil = performance.now() + 3500;
    $('#wheel').querySelector('.sel')?.scrollIntoView({ block:'nearest', inline:'center' });
  }
  const choose = i => { Game.pick(i); wheel(); };
  $('#hotbar').addEventListener('click', e => { const h = e.target.closest('[data-hot]'); if (h && !touch) hot(+h.dataset.hot); });
  $('#wheel').addEventListener('click', e => { const d = e.target.closest('[data-w]'); if (d) choose(+d.dataset.w); });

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
  const actions = { KeyF:'place', KeyX:'break', KeyT:'ghost', KeyZ:'smite', KeyY:'freeze', KeyU:'possess', KeyI:'order', KeyR:'reload', KeyE:'use', KeyG:'grenade', KeyQ:'swap', Digit1:'swap', Space:'jump', KeyH:'bandage', KeyJ:'pill', KeyN:'nv', KeyC:'crouch' };
  function axes() { const k = c => keys.has(c) ? 1 : 0; input.mx = k('KeyD') - k('KeyA'); input.mz = k('KeyW') - k('KeyS'); input.sprint = keys.has('ShiftLeft'); input.up = keys.has('Space'); input.down = keys.has('KeyC'); Sandbox.held.place = k('KeyF'); Sandbox.held.brk = k('KeyX'); }
  function reset() { keys.clear(); input.mx = input.mz = 0; input.fire = input.sprint = input.aim = input.up = input.down = runLock = false; Sandbox.held.place = Sandbox.held.brk = 0; input.pressed.clear(); stickId = lookId = null; knob(0, 0); $('[data-k=run]').classList.remove('on'); }
  addEventListener('keydown', e => {
    if (!playing) return;
    if (e.code === 'Escape' || e.code === 'KeyP') return pause();
    if (e.code === 'KeyB') return lab();
    if (/^Digit[2-9]$/.test(e.code)) return choose(+e.code.slice(5) - 1);
    if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat) input.pressed.add('tap');
    if (e.code === 'KeyV') { if (!e.repeat) input.aim = !input.aim; }
    else if (actions[e.code] && !e.repeat) { input.pressed.add(actions[e.code]); if (actions[e.code] === 'swap') wheel(); }
    if (e.code === 'Space') e.preventDefault();
    keys.add(e.code); axes();
  });
  addEventListener('keyup', e => { keys.delete(e.code); axes(); });
  addEventListener('mousedown', e => { if (!playing || touch) return; if (e.button === 2) { input.aim = true; return; } if (e.button || e.target.closest?.('#wheel,#tapbtn,#hotbar')) { if (e.target.closest?.('#tapbtn')) input.pressed.add('tap'); return; } if (!document.pointerLockElement) lock(); input.fire = true; input.pressed.add('tap'); });
  addEventListener('mouseup', e => { if (!touch) { if (e.button === 2) input.aim = false; else input.fire = false; } });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => { if (playing && document.pointerLockElement) look(e.movementX, e.movementY, .0023); });
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && playing && !touch) pause(); });
  addEventListener('blur', pause);
  addEventListener('pointerdown', () => SFX.init(), { capture:true });
  function look(dx, dy, k) {
    const s = Game.state; if (!s) return;
    k *= data().sens ?? 1;
    if (input.aim) k *= (s.p.guns[s.p.cur]?.scope ? .3 : .65)*(data().sensAim ?? 1);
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
    input.mx = x; input.mz = -y; input.sprint = runLock; knob(x, y);
  }
  addEventListener('touchstart', e => {
    if (!playing) return; e.preventDefault(); SFX.init();
    for (const t of e.changedTouches) {
      const k = t.target.dataset.k || t.target.closest?.('[data-k]')?.dataset.k, w = t.target.closest?.('[data-w]');
      if (w) { choose(+w.dataset.w); continue; }
      const h = t.target.closest?.('[data-hot]'); if (h) { hot(+h.dataset.hot); continue; }
      if (k === 'pause') pause();
      else if (k === 'lab') lab();
      else if (k === 'place' || k === 'break') { input.pressed.add(k); Sandbox.held[k === 'place' ? 'place' : 'brk'] = 1; }
      else if (Game.state?.ghost && (k === 'jump' || k === 'crouch')) input[k === 'jump' ? 'up' : 'down'] = true;
      else if (k === 'run') { runLock = !runLock; input.sprint = runLock; $('[data-k=run]').classList.toggle('on', runLock); }
      else if (k === 'swap') { input.pressed.add('swap'); setTimeout(wheel, 40); }
      else if (k === 'aim') input.aim = !input.aim;
      else if (k === 'fire') { input.fire = true; input.pressed.add('tap'); lookId = t.identifier; lx = t.clientX; ly = t.clientY; }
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
      if (t.identifier === stickId) { stickId = null; input.mx = input.mz = 0; runLock = input.sprint = false; $('[data-k=run]').classList.remove('on'); knob(0, 0); }
      if (t.target.closest?.('[data-k=fire]')) input.fire = false;
      const held = t.target.closest?.('[data-k]')?.dataset.k;
      if (held === 'place') Sandbox.held.place = 0; if (held === 'break') Sandbox.held.brk = 0;
      if (held === 'jump') input.up = false; if (held === 'crouch') input.down = false;
      if (t.identifier === lookId) lookId = null;
    }
  };
  addEventListener('touchend', lift); addEventListener('touchcancel', lift);

  // ---------- HUD ----------
  const radar = $('#radar').getContext('2d');
  const clock = s => `${s/60|0}:${String(s % 60 | 0).padStart(2,'0')}`;
  const E = {}, el = q => E[q] || (E[q] = $(q));
  const txt = (q, v) => { const e = el(q); if (e._t !== v) e.textContent = e._t = v; };
  const htm = (q, v) => { const e = el(q); if (e._t !== v) e.innerHTML = e._t = v; };
  const lab_ = k => `[data-k=${k}] span`;
  const face = (k, name) => { const i = el(`[data-k=${k}] i`); if (i.dataset.ic !== name) { i.dataset.ic = name; Icons.fill(i.parentNode); } };
  const css = (q, k, v) => { const e = el(q), key = '_' + k; if (e[key] !== v) e.style[k] = e[key] = v; };
  const cls = (q, name, on) => el(q).classList.toggle(name, on);
  let frame = 0;
  function drawHud(now) {
    const s = Game.state, p = s.p, g = p.guns[p.cur], m = s.ch.stages[s.st]; if (!m) return;
    let obj = tr(m.text);
    if (m.type === 'kill' || m.type === 'hunt' || ((m.type === 'collect' || m.type === 'gen') && m.n > 1)) obj += `: ${Math.floor(s.progress)}/${m.n}`;
    if (m.type === 'survive' || m.type === 'hide') obj += ` — ${clock(Math.max(0, m.n - s.stT))}`;
    htm('#timer', m.type === 'endless' ? `${ic('clock')} ${clock(s.t)}${s.sand ? '' : ' · ' + T('GELOMBANG {0}','WAVE {0}', s.wave)} · ${ic('skull')} ${s.kills}` : '');
    const goal = s.items.find(i => i.type !== 'gen' || !i.on);
    if (goal && !s.ch.lost && !s.chasers.length && m.type !== 'endless') obj += ` · ${Math.round(Math.hypot(p.x - goal.x, p.z - goal.z))} m`;
    txt('#objective', obj);
    const hurt = s.chasers.find(c => c.shown > s.t), boss = s.boss && s.boss.hp > 0 ? s.boss : hurt;
    cls('#bossbar', 'hidden', !boss);
    if (boss) { css('#bossbar i', 'width', Math.max(0, Math.round(boss.hp/boss.max*100)) + '%'); const info = (boss.mon ? MON : ZTYPES)[boss.type]; txt('#bossbar b', tr(info.name) + (info.eternal ? ' · ∞' : '')); }
    css('#hpbar i', 'width', Math.round(p.hp/p.max*100) + '%');
    css('#stamina i', 'width', Math.round(p.stamina*100) + '%'); cls('#stam', 'tired', p.stamina < .25);
    cls('#tapbtn', 'hidden', !s.bite);
    if (s.bite) { txt('#tapbtn span', T('KETUK!','TAP!')); css('#tapbtn b', 'width', Math.round(s.bite.n/s.bite.need*100) + '%'); }
    if (wheelUntil && performance.now() > wheelUntil) { wheelUntil = 0; $('#wheel').classList.add('hidden'); }
    cls('#rec', 'hidden', !p.nv); txt('#rec span', `REC ${Math.ceil(p.bat)}%`);
    const bat = `${Math.ceil(p.bat)}% +${p.spare}`;
    txt(lab_('bandage'), `${T('PERBAN','BANDAGE')} ${p.bandage}`); txt(lab_('pill'), `${T('OBAT','PILLS')} ${p.pill}`);
    txt(lab_('nv'), `${T('KAMERA','CAMERA')} ${bat}`); cls('[data-k=nv]', 'on', p.nv); cls('[data-k=crouch]', 'on', p.crouch);
    if (s.ch.zombie) {
      const ready = !s.mega && s.rage >= Game.RAGE;
      cls('[data-k=mutate]', 'ready', ready); cls('[data-k=mutate]', 'off', s.mega > 0);
      txt(lab_('grenade'), s.mega ? T('HANTAM','SMASH') : T('TERKAM','LEAP')); face('grenade', s.mega ? 'smash' : 'leap');
    }
    htm('#kit', s.ch.zombie ? (s.mega ? `${ic('zombie')} ${T('MINI BOS','MINI BOSS')} ${Math.ceil(s.mega)}s` : `${ic('mutate')} <span class="rage">${'<b></b>'.repeat(s.rage)}${'<u></u>'.repeat(Game.RAGE - s.rage)}</span>`) : `H ${T('perban','bandage')} ${p.bandage} · J ${T('painkiller','painkiller')} ${p.pill} · N ${T('kamera','camera')} ${bat}`);
    cls('#scope', 'hidden', !(g?.scope && p.ads > .8));
    htm('#points', s.ch.survival ? `${s.points|0} ${T('poin','pts')} ${Object.keys(s.perk).map(k => ic(Game.PERKS[k].icon)).join('')}` : '');
    const punch = g.cls === 'fists' || (g.res && !g.ammo && !g.reserve), melee = g.cls === 'axe' || g.cls === 'katana';
    const stock = v => Number.isFinite(v) ? v : '∞';
    txt(lab_('fire'), s.ch.zombie ? T('CAKAR','CLAW') : punch ? T('TINJU','PUNCH') : T('TEMBAK','FIRE')); face('fire', s.ch.zombie ? 'claw' : punch ? 'fist' : 'fire');
    css('#cross', 'display', punch ? 'none' : '');
    css('#ammo', 'color', g.res ? RARITY[g.r].col : '#ddd');
    htm('#ammo', g.cls === 'claws' ? `${ic('claw')} ${g.name}` : punch ? `${ic('fist')} ${g.cls === 'fists' ? T('Tangan kosong','Bare fists') : T('Peluru habis: tinju','Out of ammo: punch')}` : `${g.name}${melee ? '' : ` ${p.reloading > 0 ? '…' : g.ammo}/${stock(g.reserve)}`}${s.ch.survival ? ' · ' + ic('nade') + p.nades : ''}`);
    txt('#squad', tr(Game.DIFF[s.diff].name));
    const bl = document.body.classList;
    bl.toggle('ghost', !!s.ghost); bl.toggle('vessel', !!s.vessel);
    if (s.sand) {
      face('jump', s.ghost ? 'up' : 'jump'); face('crouch', s.ghost ? 'down' : 'crouch');
      txt(lab_('jump'), s.ghost ? T('NAIK','UP') : T('LOMPAT','JUMP')); txt(lab_('crouch'), s.ghost ? T('TURUN','DOWN') : T('JONGKOK','CROUCH'));
      txt(lab_('ghost'), s.vessel ? T('KELUAR','LEAVE') : s.ghost ? T('MANUSIA','BODY') : T('HANTU','GHOST'));
      cls('[data-k=freeze]', 'on', s.freeze);
    }
    const ctx = Game.context();
    txt('#prompt', p.healing ? `${p.healing.kind === 'bandage' ? T('Membalut luka...','Bandaging...') : T('Minum painkiller...','Taking painkillers...')} ${Math.round(p.healing.t/p.healing.dur*100)}%` : ctx ? `${touch ? '[' + T('PAKAI','USE') + ']' : '[E]'} ${ctx.text}` : '');
    css('#vignette', 'opacity', String(Math.round(Math.max(0, (.7 - p.hp/p.max), s.chase ? .35 + Math.sin(now*8)*.2 : 0)*20)/20));
    css('#fade', 'opacity', String(Math.round((s.anim ? Math.max(0, (s.anim.t/s.anim.dur - .72)/.28) : s.fade)*50)/50));
    css('#hitmark', 'opacity', s.hit > 0 ? '1' : '0');
    if (now > toastUntil && $('#toast').textContent) $('#toast').textContent = '';
    if (now > radioUntil) {
      const n = queue.shift();
      $('#radio').innerHTML = n ? `<img src="${Dialog.portrait(n[0])}" alt=""><span><b style="color:${Dialog.color(n[0])}">${REMOTE.includes(n[0]) && n[0] !== 'Ryan' ? ic('signal') + ' ' : ''}${nameOf(n[0])}</b>${n[1]}</span>` : '';
      radioUntil = n ? now + Math.max(3.2, n[1].length*.06) : now;
      if (n && REMOTE.includes(n[0])) Game.ring(radioUntil - now, n[0]);
    }
    if (frame++ % 4) return;   // radar cukup 15x per detik
    radar.clearRect(0, 0, 120, 120);
    if ((s.ch.lost || s.chasers.length) && !s.ghost) {   // tidak ada peta saat dikejar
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
    for (const z of s.zombies) dot(z, ZTYPES[z.type].human ? '#f90' : '#f43', ZTYPES[z.type].boss || z.type === 'boss' ? 9 : z.type === 'brute' ? 7 : 4);
    for (const n of s.npcs) dot(n, '#4f8', 4);
    if (s.crate) { dot(s.crate, '#fd3', 9, true); dot(s.ammo, '#8c5', 6); }
    for (const w of s.walls) dot(w, '#9df', 4);
    for (const d of s.perks) { const c = Game.PERKS[d.id].col; dot(d, `rgb(${c.map(v => v*255|0)})`, 6); }
    if (s.forge) dot(s.forge, '#f80', 8, true);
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
  Icons.fill(document); splash(); requestAnimationFrame(loop);
})();
