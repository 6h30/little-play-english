/* Little Talk: app shell: home, map of worlds, the daily adventure, parent area, play timer */
(function () {
  'use strict';
  const { $, S, Snd, Voice, M, ACT, shuffle, pick } = BE;
  const menu = $('#menu'), stage = $('#stage'), gameEl = $('#game'), grid = $('#grid'), wrap = $('#gridwrap');
  const panel = $('#panel'), sheet = $('#sheet'), bye = $('#bye'), menuBack = $('#menuBack'), menuTitle = $('#menuTitle'), levelbar = $('#levelbar');
  let curApi = null, playSec = 0, view = 'home', mapLevel = S.level, runId = 0, curWorld = null;
  S.plang = S.plang || ((navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en');
  const ART = BE.ART;
  // 2026-12-21: the crayon-felt Meadow farm look is the new default; only a palette the parent picked by hand is kept
  if (!S.palPicked) S.pal = 'meadow';
  S.pal = S.pal || 'meadow'; ART.setPalette(S.pal);
  const tr = (en, vi) => S.plang === 'vi' ? vi : en;

  let voiceUnlocked = false;
  ['touchend', 'click', 'pointerup', 'keydown'].forEach(ev => document.addEventListener(ev, () => { Snd.unlock(); if (!voiceUnlocked) { voiceUnlocked = true; Voice.unlock(); } }, { capture: true, passive: true }));
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

  function makeApi(root) {
    const cl = [], timers = new Set();
    return {
      root, S, onCleanup(fn) { cl.push(fn); },
      on(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); cl.push(() => t.removeEventListener(ev, fn, opt)); },
      timeout(fn, ms) { const h = setTimeout(() => { timers.delete(h); fn(); }, ms); timers.add(h); return h; },
      cleanup() { timers.forEach(clearTimeout); timers.clear(); cl.forEach(f => f()); cl.length = 0; }
    };
  }
  const onTap = BE.tap;
  const starsFor = w => { const p = M.progress(w); return p >= 0.9 ? 3 : p >= 0.6 ? 2 : p > 0 ? 1 : 0; };

  /* ---------- Home, map of worlds and the sticker book ---------- */
  const spell = w => [...w].map(c => c === ' ' ? ' ' : `<span>${c}</span>`).join('');
  const logoHtml = () => `<div class="logo" aria-label="Little Play English"><span class="l1" style="-webkit-text-stroke:0;color:inherit">${spell('Little Play')}</span><span class="l2" style="-webkit-text-stroke:0">${spell('English')}</span></div>`;
  const NAMES = ['lion', 'elephant', 'giraffe', 'monkey', 'rabbit', 'bear', 'frog', 'butterfly', 'bee', 'turtle', 'fish', 'duck', 'rocket', 'train', 'helicopter', 'boat', 'strawberry', 'watermelon', 'balloon', 'cake', 'teddy bear', 'kite', 'flower', 'bus'];
  let sceneKey = null;
  function menuScene(key) {
    if (key === sceneKey) return; sceneKey = key;
    menu.querySelectorAll('.scene').forEach(e => e.remove());
    menu.insertBefore(ART.scene(key), menu.firstChild);
  }
  function bigButton(cls, icon, title, sub, fn) {
    const b = document.createElement('button'); b.className = 'hbtn ' + cls;
    b.innerHTML = `<span class="badge">${ART.icon(icon)}</span><span class="tx"><span class="lb">${title}</span><span class="sub">${sub}</span></span>`;
    onTap(b, () => { Snd.click(); fn(); }); return b;
  }
  let unmount = null, fallback = typeof ResizeObserver !== 'function';
  const sound = $('#soundMat');
  function showSound() {
    sound.innerHTML = ART.icon('speaker');
    sound.setAttribute('aria-pressed', String(!S.muted));
    sound.setAttribute('aria-label', S.muted ? tr('Turn sound on', 'Bật âm thanh') : tr('Mute', 'Tắt âm thanh'));
  }
  onTap(sound, () => {
    S.muted = !S.muted;
    if (!S.muted && !S.volume) S.volume = 0.65;
    Voice.stop(); Snd.vol(S.volume); BE.save(); showSound();
    if (!S.muted) Snd.marimba(523);
  });
  function stopMat() { if (unmount) { unmount(); unmount = null; } }
  function route(key) {
    if (key === 'fallback') { fallback = true; renderMenu(); return; }
    if (key === 'daily') return startDaily();
    if (['games', 'album', 'map'].includes(key)) {
      Snd.click(); view = key; mapLevel = S.level; renderMenu(); return;
    }
    if (BE.canPlay && !BE.canPlay(() => route(key))) return;
    Snd.unlock(); Snd.click();
    const api = openStage(S.level);
    stage.classList.add('at-sunny');
    BE.Garden.start(api, key);
  }
  function renderMenu() {
    stopMat();
    const mat = view === 'home' && !fallback && S.menuStyle !== 'classic';
    menu.classList.toggle('at-sunny', mat);
    sound.classList.toggle('hidden', !mat);
    showSound();
    document.documentElement.lang = S.plang;
    $('#gear').setAttribute('aria-label', tr('Parents · hold for 2 seconds', 'Phụ huynh · giữ 2 giây'));
    $('#adult .adult-title').textContent = tr('Grown-ups only','Dành cho phụ huynh');
    $('#adult .adult-q').firstChild.textContent = tr('Type this number ','Nhập số viết bằng chữ ');
    $('#byeResume').firstChild.textContent = tr('Parents · hold for 2 seconds to resume', 'Phụ huynh · giữ 2 giây để tiếp tục');
    bye.querySelector('.bye-text').innerHTML = tr('All done playing!<br>See you next time.', 'Đến giờ nghỉ rồi!<br>Hẹn gặp lại bé nhé.');
    nudge?.remove();
    grid.innerHTML = ''; grid.removeAttribute('style'); grid.className = view;
    levelbar.classList.toggle('hidden', view !== 'map'); menuBack.classList.toggle('hidden', view === 'home');
    menu.classList.toggle('at-home', view === 'home'); menu.classList.toggle('at-map', view === 'map');
    const open = BE.openMissions().length > 0;
    $('#mbadge').classList.toggle('hidden', !(open && view === 'home'));
    const got = Math.min(S.stickers, ART.STICKERS.length);
    if (mat) {
      menu.querySelectorAll('.scene').forEach(el => el.remove()); sceneKey = null;
      unmount = BE.Mat.mount(grid, route);
    } else if (view === 'home') {
      menuScene('home');
      const L = BE.LEVELS[S.level - 1], t = M.totals();
      grid.innerHTML = logoHtml() + `<div class="home-mid"><div class="hero">${ART.bubi('wave')}</div><div class="home-btns"></div></div><div class="hstat">${ART.star(true)}<span>${tr(`${t.known} words known`, `Bé đã biết ${t.known} từ`)}</span></div>`;
      const btns = grid.querySelector('.home-btns');
      btns.appendChild(bigButton('start', 'play', tr("Today's adventure", 'Cuộc phiêu lưu hôm nay'), tr(`Level ${L.n} · ${L.name}`, `Bậc ${L.n} · ${L.vi}`), startDaily));
      const row = document.createElement('div'); row.className = 'home-row'; btns.appendChild(row);
      row.appendChild(bigButton('tile games', 'smile', tr('Games', 'Trò chơi'), tr('with Gecko', 'cùng Tắc Kè'), () => { Voice.say("Let's play!"); view = 'games'; renderMenu(); }));
      row.appendChild(bigButton('tile play', 'map', tr('Explore', 'Khám phá'), tr(`${BE.WORLDS.length} worlds`, `${BE.WORLDS.length} chủ đề`), () => { Voice.say('Play!'); view = 'map'; mapLevel = S.level; renderMenu(); }));
      row.appendChild(bigButton('tile album', 'book', tr('Stickers', 'Sticker'), `${got} / ${ART.STICKERS.length}`, () => { view = 'album'; renderMenu(); }));
      onTap(grid.querySelector('.hero'), () => { Snd.pop(2); Voice.say('Hello!'); });
    } else if (view === 'games') {
      menuScene('home');
      menuTitle.textContent = tr('Games', 'Trò chơi');
      BE.PLAY.LIST.forEach(g => {
        const b = document.createElement('button'); b.className = 'pg-card'; b.dataset.g = g.id;
        b.innerHTML = `<span class="pg-pic">${g.pic()}</span><span class="pg-name">${tr(g.name, g.vi)}</span>`;
        onTap(b, () => startGame(g.id)); grid.appendChild(b);
      });
      ART.still(grid);
    } else if (view === 'album') {
      menuScene('home');
      menuTitle.textContent = tr('Sticker book', 'Sổ sticker');
      const stamps = S.matStamps || {};
      const heading = document.createElement('div'); heading.className = 'album-note';
      heading.textContent = tr('Finish three rounds in one scene to earn a stamp.', 'Hoàn thành ba lượt trong một khu chơi để nhận một con dấu.');
      grid.appendChild(heading);
      BE.Mat.entries.forEach(([key,en,vi,art,num]) => {
        const d = document.createElement('button'); d.className = 'stk matStamp' + (stamps[key] ? '' : ' no');
        const icon = document.createElement('canvas'); icon.width = icon.height = 176;
        d.appendChild(icon); d.setAttribute('aria-label', tr(en, vi)); d.disabled = !stamps[key];
        BE.Mat.load([art]).then(() => BE.Mat.sprite(icon.getContext('2d'),art,num,88,88,162)).catch(() => { d.textContent=tr(en,vi); });
        if (stamps[key]) onTap(d, () => { Snd.marimba(658); d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); });
        grid.appendChild(d);
      });
      const daily = document.createElement('div'); daily.className = 'album-note';
      daily.textContent = tr('Daily adventures', 'Phiêu lưu mỗi ngày') + ' · ' + got + ' / ' + ART.STICKERS.length;
      grid.appendChild(daily);
      ART.STICKERS.forEach((e, i) => {
        const d = document.createElement('div'); const has = i < got;
        d.className = 'stk' + (has ? '' : ' no'); d.innerHTML = `<span class="pic">${e}</span>`;
        if (has) onTap(d, () => { Snd.pop(i); d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); Voice.say(NAMES[i]); });
        grid.appendChild(d);
      });
      const n = document.createElement('div'); n.className = 'album-note';
      n.textContent = tr('Finish an adventure to win a new sticker!', 'Hoàn thành một cuộc phiêu lưu để nhận sticker mới!');
      grid.appendChild(n);
    } else {
      menuScene(mapLevel);
      levelbar.innerHTML = '';
      BE.LEVELS.forEach(L => {
        const b = document.createElement('button'); b.className = 'lvl' + (L.n === mapLevel ? ' on' : ''); b.style.setProperty('--c', ART.tint(L.n - 1));
        b.innerHTML = `<b>${L.n}</b><span>${L.age} ${tr('yrs', 'tuổi')}</span>`;
        onTap(b, () => { Snd.click(); mapLevel = L.n; renderMenu(); });
        levelbar.appendChild(b);
      });
      const L = BE.LEVELS[mapLevel - 1];
      menuTitle.textContent = tr(L.name, L.vi);
      BE.WORLDS.filter(w => w.level === mapLevel).forEach((w, wi) => {
        const b = document.createElement('button'); b.className = 'card'; b.style.setProperty('--c', ART.tint(wi)); b.dataset.w = w.id;
        const face = w.id === 'family' && BE.Photos.get('family:mommy');
        b.innerHTML = `<span class="ic">${face ? `<span class="ph-img" style="background-image:url(${face})"></span>` : w.art ? ART.act(w.art) : w.icon}</span><span class="lb">${tr(w.name, w.vi)}</span><span class="stars">${ART.stars(starsFor(w))}</span>`;
        onTap(b, () => startWorld(w));
        grid.appendChild(b);
      });
      ART.still(grid);
    }
    layoutMenu();
  }
  onTap(menuBack, () => { Snd.whoosh(); view = 'home'; renderMenu(); });
  function layoutMenu() {
    if (view !== 'map') return;
    const n = grid.children.length; if (!n) return;
    const f = BE.fit(n, wrap.clientWidth - 6, wrap.clientHeight - 12, 0.12, 200);
    grid.style.setProperty('--s', f.s + 'px');
    grid.style.width = (f.cols * f.s + (f.cols - 1) * f.gap + 1) + 'px';
    grid.style.gap = f.gap + 'px';
  }
  addEventListener('resize', layoutMenu);

  /* ---------- Stage ---------- */
  function openStage(level) {
    stopMat(); exitGame(true);
    menu.classList.add('hidden'); stage.classList.remove('hidden');
    gameEl.innerHTML = ''; gameEl.appendChild(ART.scene(level, true));
    const root = document.createElement('div'); root.className = 'run'; gameEl.appendChild(root);
    curApi = makeApi(root); runId++;
    $('#tipBtn').classList.add('hidden'); $('#photoBtn').classList.add('hidden'); curWorld = null; setSteps(0, 0);
    return curApi;
  }
  function exitGame(silent) {
    runId++;
    if (curApi) { curApi.cleanup(); curApi = null; }
    stage.classList.remove('at-sunny');
    $('#tip').classList.add('hidden');
    gameEl.innerHTML = ''; Voice.stop();
    if (!silent) { stage.classList.add('hidden'); menu.classList.remove('hidden'); renderMenu(); }
  }
  onTap($('#home'), () => { Snd.whoosh(); exitGame(false); });
  function setSteps(i, n) {
    const s = $('#steps'); s.innerHTML = '';
    for (let k = 0; k < n; k++) { s.insertAdjacentHTML('beforeend', ART.star(k < i)); if (k === i) s.lastElementChild.classList.add('now'); }
  }

  /* ---------- "Play together" card ---------- */
  let tipKey = null;
  BE.setTip = key => { tipKey = key; $('#tipBtn').classList.remove('hidden'); };
  onTap($('#tipBtn'), () => {
    const t = BE.TIPS[tipKey]; if (!t) return;
    $('#tipEn').textContent = t.en; $('#tipVi').textContent = t.vi; $('#tip').classList.remove('hidden');
  });
  $('#tipClose').addEventListener('click', () => $('#tip').classList.add('hidden'));

  /* ---------- Activities that depend on the kind of world ---------- */
  function learn(api, w, items) {
    switch (w.kind) {
      case 'actions': return ACT.move(api, { items });
      case 'syllables': return ACT.clap(api, { items, demoFirst: true });
      case 'story': return ACT.story(api, { items });
      case 'routine': return ACT.move(api, { items });
      case 'order': return ACT.order(api, { items });
      default: return ACT.meet(api, { items });
    }
  }
  const FIND_AFTER_LEARN = k => !['actions', 'syllables', 'story', 'order'].includes(k);

  /* ---------- Free play in one world ---------- */
  async function startWorld(w) {
    // set by the app build only (native/iap.js); on the website everything is open
    if (BE.canPlay && !BE.canPlay(() => startWorld(w))) return;
    Snd.unlock(); Snd.click();
    const api = openStage(w.level);
    const my = runId; curWorld = w; if (w.id === 'family') $('#photoBtn').classList.remove('hidden');
    const need = w.items.slice().sort((a, b) => BE.need(b.id) - BE.need(a.id));
    const n = w.kind === 'story' ? 1 : w.kind === 'position' ? 3 : 3;
    if (['actions', 'syllables', 'story', 'order'].includes(w.kind)) {
      while (my === runId) await learn(api, w, shuffle(w.items.slice()).slice(0, w.kind === 'story' || w.kind === 'order' ? 1 : 3));
      return;
    }
    await learn(api, w, need.slice(0, n));
    if (my !== runId) return;
    let last = null;
    await ACT.find(api, { endless: true, pickNext() {
      const c = need.slice().sort((a, b) => BE.need(b.id) - BE.need(a.id)).filter(i => i !== last).slice(0, 4);
      last = pick(c); return last;
    } });
  }

  /* ---------- A play game, round after round until the child goes home ---------- */
  async function startGame(id) {
    if (BE.canPlay && !BE.canPlay(() => startGame(id))) return;
    Snd.unlock(); Snd.click();
    const api = openStage(S.level); const my = runId;
    while (my === runId) await ACT[id](api);
  }

  /* ---------- Today's adventure ---------- */
  async function startDaily() {
    if (BE.canPlay && !BE.canPlay(startDaily)) return;
    Snd.unlock(); Snd.click();
    const p = BE.plan(), w = p.world;
    const api = openStage(w.level); const my = runId; if (w.id === 'family') $('#photoBtn').classList.remove('hidden');
    const fresh = p.fresh.length ? p.fresh : w.items.slice().sort((a, b) => BE.need(b.id) - BE.need(a.id)).slice(0, 3);
    const rev = p.review;
    const steps = ['Hello', 'Learn', 'Practice', 'Move', 'Bonus', 'Bye'];
    let si = 0; const next = () => { if (my === runId) setSteps(++si, steps.length); };
    setSteps(0, steps.length);
    if (p.up) Voice.say('New level!');
    await ACT.hello(api); if (my !== runId) return; next();
    await learn(api, w, fresh); if (my !== runId) return; next();
    // practice: the new things, the old things that are due, then the new things once more
    const t1 = FIND_AFTER_LEARN(w.kind) ? fresh : [];
    const targets = shuffle(t1.concat(rev)).concat(shuffle(t1));
    if (targets.length) { await ACT.find(api, { targets }); if (my !== runId) return; }
    next();
    // move break
    const br = shuffle(BE.BREAKS.slice()).slice(0, 2).map(([wd, cmd, e]) => ({ w: wd, cmd, e, art: BE.ART.ACTS.includes(wd) ? wd : null }));
    await ACT.move(api, { items: br, grade: false }); if (my !== runId) return; next();
    // bonus: the child chooses which game to play
    const game = await ACT.choose(api); if (my !== runId) return;
    await ACT[game](api, { rounds: game === 'bubbles' ? 5 : game === 'peek' ? 2 : 3 }); if (my !== runId) return;
    next();
    await goodbye(api, fresh.concat(rev).slice(0, 3), p, my);
  }
  async function goodbye(api, items, plan, my) {
    const root = api.root; root.innerHTML = '';
    BE.addMission(items.filter(Boolean));
    const lis = items.map(it => { const t = BE.missionText(it); return `<li><b>${t.en}</b>${S.plang === 'vi' ? `<i>${t.vi}</i>` : ''}</li>`; }).join('');
    const e = ART.STICKERS[Math.max(0, S.stickers - 1) % ART.STICKERS.length];
    root.innerHTML = `<div class="bye-day"><div class="cheer">${ART.bubi('cheer')}</div><div class="bw">${plan.up ? tr('New level!', 'Lên bậc mới!') : tr('Great job today!', 'Hôm nay giỏi quá!')}</div>
      <div class="newstk"><span class="pic">${e}</span><span>${tr('New sticker!', 'Sticker mới!')}</span></div>
      <div class="mission"><div class="mt">${tr("Tonight's mission · 1 minute, no screen", 'Nhiệm vụ tối nay · 1 phút, không màn hình')}</div><ul>${lis}</ul></div></div>`;
    Snd.cheer(); FX_burst();
    Voice.seq(['Great job today!', 'Bye-bye! See you tomorrow.'], 300);
    await new Promise(done => api.timeout(() => {
      const nb = document.createElement('div'); nb.className = 'next-btn'; nb.innerHTML = ART.icon('home'); root.appendChild(nb);
      onTap(nb, () => { Snd.whoosh(); done(); });
    }, 1800));
    if (my !== runId) return;
    exitGame(false);
  }
  function FX_burst() { for (let i = 0; i < 3; i++) setTimeout(() => BE.FX.burst(innerWidth * (0.25 + 0.25 * i), innerHeight * 0.3, { n: 22 }), i * 250); }

  /* ---------- Hold to open the parent area ---------- */
  function gate(btn, ms, cb) {
    let t = null;
    btn.addEventListener('keydown', e => {
      if (e.key==='Enter' || e.key===' ') {
        e.preventDefault();
        if (!e.repeat) { btn.classList.add('holding'); t=setTimeout(()=>{btn.classList.remove('holding');t=null;cb()},ms); }
      }
    });
    btn.style.setProperty('--ms', ms + 'ms');
    btn.addEventListener('pointerdown', e => { e.preventDefault(); btn.classList.add('holding'); t = setTimeout(() => { btn.classList.remove('holding'); t = null; cb(); }, ms); });
    ['pointerup', 'pointercancel', 'pointerleave','keyup','blur'].forEach(ev => btn.addEventListener(ev, () => { clearTimeout(t); t = null; btn.classList.remove('holding'); }));
  }
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const words = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  let adultOk = null, adultTarget = 0, adultTyped = '';
  function adultFresh() { adultTarget = 21 + Math.floor(Math.random() * 78); adultTyped = ''; $('#adultWord').textContent = words(adultTarget); showTyped(); }
  function showTyped() { $('#adultDisp').textContent = (adultTyped + '– –'.replace(/ /g, '').slice(0, 2 - adultTyped.length)).split('').join(' '); }
  function askAdult(ok) { adultOk = ok; adultFresh(); $('#adult').classList.remove('hidden'); }
  $('#adult').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k, disp = $('#adultDisp');
    if (k === 'x') { $('#adult').classList.add('hidden'); adultOk = null; return; }
    if (k === 'b') { adultTyped = adultTyped.slice(0, -1); showTyped(); return; }
    if (adultTyped.length >= 2) return;
    adultTyped += k; showTyped();
    if (adultTyped.length === 2) {
      if (+adultTyped === adultTarget) { $('#adult').classList.add('hidden'); const f = adultOk; adultOk = null; f && f(); }
      else { disp.classList.remove('bad'); void disp.offsetWidth; disp.classList.add('bad'); setTimeout(() => { disp.classList.remove('bad'); adultFresh(); }, 450); }
    }
  });
  BE.askAdult = askAdult;
  BE.storeChanged = () => { if (!panel.classList.contains('hidden')) redrawPanel(); };
  gate($('#gear'), 2000, () => askAdult(openPanel));
  let nudge = null;
  $('#gear').addEventListener('click', () => {
    if (!$('#adult').classList.contains('hidden')) return;
    nudge?.remove();
    const label = document.createElement('div');
    nudge = label; label.className = 'matNudge'; label.setAttribute('role', 'status');
    label.textContent = tr('Hold for 2 seconds', 'Giữ 2 giây để mở');
    menu.appendChild(label);
    setTimeout(() => label.remove(), 1800);
  });
  gate($('#mbadge'), 2000, () => askAdult(openPanel));
  // a plain tap: the number question already keeps small children out, and a hidden "hold me" looked like a dead button
  $('#photoBtn').addEventListener('click', () => askAdult(() => { openPanel(); setTimeout(() => $('#phHead').scrollIntoView(), 60); }));
  gate($('#byeResume'), 2000, () => askAdult(() => { playSec = 0; bye.classList.add('hidden'); }));

  /* ---------- Parent area ---------- */
  const seg = (key, vals) => `<div class="seg" data-key="${key}">${vals.map(([v, l]) => `<button data-v="${v}" class="${String(S[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const family = () => BE.world('family').items.filter(i => i.w !== 'hello');
  let photosChanged = false;
  // redraw the parent area without jumping back to the top
  const redrawPanel = () => { const y = sheet.scrollTop; renderPanel(); sheet.scrollTop = y; };
  function openPanel() { renderPanel(); panel.classList.remove('hidden'); sheet.scrollTop = 0; }
  function renderPanel() {
    const t = M.totals();
    const miss = BE.openMissions().slice(-2).reverse();
    const missHtml = miss.length ? miss.map(m => `<div class="mis"><div class="mdate">${new Date(m.t).toLocaleDateString()}</div>` + m.items.map(id => {
      const it = BE.ITEMS[id]; if (!it) return ''; const x = BE.missionText(it), done = m.done[id];
      return `<div class="mrow ${done ? 'ok' : ''}"><div><b>${x.en}</b>${S.plang === 'vi' ? `<br><i>${x.vi}</i>` : ''}</div>${done ? '<span class="chk">✓</span>' : `<button class="btn sm" data-m="${m.id}" data-i="${id}">${tr('✓ My child did it', '✓ Bé làm được')}</button>`}</div>`;
    }).join('') + '</div>').join('') : `<p class="note">${tr('No mission waiting. After each daily adventure, a short real-life mission appears here.', 'Chưa có nhiệm vụ nào. Sau mỗi cuộc phiêu lưu hằng ngày, một nhiệm vụ ngắn ngoài đời sẽ hiện ở đây.')}</p>`;
    const lv = BE.LEVELS.map(L => { const p = Math.round(M.levelProgress(L.n) * 100); return `<div class="lvrow ${L.n === S.level ? 'cur' : ''}"><span class="ln">${L.n}</span><span class="lt"><b>${S.plang === 'vi' ? L.vi : L.name}</b> <small>${L.age} ${tr('yrs', 'tuổi')}</small><br><small>${S.plang === 'vi' ? L.goalVi : L.goal}</small></span><span class="bar"><i style="width:${p}%"></i></span><span class="pc">${p}%</span></div>`; }).join('');
    sheet.innerHTML = `
      <header><h2>${tr('For parents', 'Dành cho phụ huynh')}</h2>
        <div class="seg lang" data-key="plang"><button data-v="vi" class="${S.plang === 'vi' ? 'on' : ''}">VI</button><button data-v="en" class="${S.plang === 'en' ? 'on' : ''}">EN</button></div>
        <button id="panelClose" aria-label="Close">${ART.icon('close')}</button></header>
      ${BE.storeRow ? BE.storeRow() : ''}
      <h3>${tr('Real-life missions', 'Nhiệm vụ ngoài đời')}</h3>${missHtml}
      <h3 id="phHead">${tr('Family photos', 'Ảnh gia đình')}</h3>
      <p class="note">${tr('Choose real photos so your child sees their own family in "My family". Photos stay on this device only and are never sent anywhere.', 'Chọn ảnh thật để bé thấy chính người nhà mình ở chủ đề "My family". Ảnh chỉ nằm trên máy này, không gửi đi đâu.')}</p>
      <div class="ph-grid">${family().map(it => { const p = BE.Photos.get(it.id); return `<div class="ph-item"><label class="ph-pic">${p ? `<span class="ph-img" style="background-image:url(${p})"></span>` : `<span class="ph-emo">${it.e}</span>`}<input type="file" accept="image/*" data-photo="${it.id}"><span class="ph-plus">${p ? tr('Change', 'Đổi') : tr('Add photo', 'Chọn ảnh')}</span></label><b>${it.w}</b><small>${it.vi}</small>${p ? `<button class="ph-del" data-del="${it.id}">${tr('Remove', 'Bỏ ảnh')}</button>` : ''}</div>`; }).join('')}</div>
      <p class="note" id="phMsg"></p>
      <h3>${tr('Progress', 'Tiến bộ')}</h3>
      <p class="note">${tr(`${t.heard} things heard · ${t.known} recognised · ${t.solid} remembered over time (of ${t.all}) · ${S.stickers} adventures`, `Đã nghe ${t.heard} · nhận ra ${t.known} · nhớ lâu ${t.solid} (trên tổng ${t.all}) · ${S.stickers} cuộc phiêu lưu`)}</p>${lv}
      <div class="row"><span>${tr('Level for today\'s adventure', 'Bậc cho cuộc phiêu lưu hôm nay')}</span>${seg('level', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']])}</div>
      <p class="note">${tr('The level moves up by itself when 80% of its things are recognised. You can also set it by hand.', 'Bậc tự tăng khi bé nhận ra 80% nội dung của bậc đó. Bạn cũng có thể chỉnh tay.')}</p>
      <h3>${tr('Settings', 'Cài đặt')}</h3>
      <div class="row"><span>${tr('Home screen', 'Màn hình chính')}</span>${seg('menuStyle', [['sunny', tr('Play mat','Thảm chơi')],['classic', tr('Classic','Bản cũ')]])}</div>
      <p class="note">${tr('Tap Outside or Inside to see four toys. Hold a toy, then drag it to swap places. Tap Gecko to play today. Tap the speaker to hear a question again.', 'Chọn Ngoài trời hoặc Trong nhà để xem bốn trò. Giữ rồi kéo một hình sang hình khác để đổi chỗ. Chạm Tắc Kè để chơi hôm nay. Chạm loa để nghe lại câu hỏi.')}</p>
      <div class="row"><button class="btn sm" id="resetMat">${tr('Restore toy positions','Đặt đồ chơi về chỗ cũ')}</button></div>
      <div class="row"><span>${tr('Sound','Âm thanh')}</span>${seg('muted', [[false,tr('On','Bật')],[true,tr('Off','Tắt')]])}</div>
      ${'caches' in window && !isNative() && !BE.asset && location.protocol.startsWith('http') ? `<div class="row"><button id="offlineBtn" class="btn">⬇ ${tr('Download everything to play without internet (20 MB)', 'Tải sẵn để chơi không cần mạng (20 MB)')}</button></div>` : ''}
      <div class="row"><span>${tr('Colours', 'Bộ màu')}</span>${seg('pal', Object.keys(ART.PALETTES).map(k => [k, tr(ART.PALETTES[k].name, ART.PALETTES[k].vi)]))}</div>
      <div class="row"><span>${tr('Volume', 'Âm lượng')}</span><input id="vol" type="range" min="0" max="100" value="${Math.round(S.volume * 100)}"></div>
      <div class="row"><span>${tr('Voice', 'Giọng đọc')}</span>${seg('voice', [[true, tr('On', 'Bật')], [false, tr('Off', 'Tắt')]])}</div>
      <div class="row"><span>${tr('Play timer', 'Hẹn giờ chơi')}</span>${seg('timer', [[0, tr('Off', 'Tắt')], [5, '5'], [10, '10'], [15, '15'], [20, '20']])}</div>
      <div class="row"><button id="testVoice" class="btn">🔊 ${tr('Test voice', 'Thử giọng')}</button><button id="resetTimer" class="btn">⏱ ${tr('Reset play time', 'Đặt lại giờ chơi')}</button><button id="fsBtn" class="btn">⛶ ${tr('Full screen', 'Toàn màn hình')}</button></div>
      <p class="note"${isNative() ? ' hidden' : ''}>${Voice.recorded() ? tr('The English recordings are ready. Your device can read any missing lines.', 'Đã có âm thanh tiếng Anh. Máy có thể dùng giọng đọc dự phòng nếu thiếu tệp.') : !Voice.supported ? tr("This browser can't read text aloud.", 'Trình duyệt này không đọc được chữ thành tiếng.') : Voice.has('en') ? tr('An English voice is available on this device.', 'Máy này có giọng đọc tiếng Anh.') : tr('No English voice was found. On Android: Settings → Language → Text-to-speech. On iPhone: Settings → Accessibility → Spoken Content → Voices.', 'Chưa thấy giọng tiếng Anh. Android: Cài đặt → Ngôn ngữ → Chuyển văn bản thành giọng nói. iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói.')}</p>
      <details><summary>${tr('How Little Play English teaches', 'Little Play English dạy như thế nào')}</summary><ul class="why">
        <li><b>${tr('A person is the teacher, the screen is the bridge.', 'Người thật là thầy, màn hình là cây cầu.')}</b> ${tr('Research on babies learning sounds of a new language found live interaction works and passive screen listening does not. So every activity has a 👪 card with something to say together, and every adventure ends with a one-minute mission away from the screen.', 'Nghiên cứu về trẻ nhỏ học âm của ngôn ngữ mới cho thấy tương tác với người thật có hiệu quả còn nghe thụ động qua màn hình thì không. Vì vậy mỗi hoạt động có thẻ 👪 gợi ý câu để cùng nói, và mỗi cuộc phiêu lưu kết thúc bằng một nhiệm vụ 1 phút ngoài màn hình.')}</li>
        <li><b>${tr('Five levels, one ladder.', 'Năm bậc, một chiếc thang.')}</b> ${tr('Hear and touch → point and move → short sentences → syllables, rhymes and letters → reading and stories.', 'Nghe và chạm → chỉ và làm → câu ngắn → âm tiết, vần, chữ cái → đọc và truyện.')}</li>
        <li><b>${tr('Words come back.', 'Từ cũ quay lại.')}</b> ${tr('Each thing is tracked in 5 steps. Right first time moves it up; right again on another day moves it up; a wrong answer moves it down and brings it back soon. A grown-up confirming it in real life also moves it up.', 'Mỗi từ được theo dõi qua 5 bậc. Đúng ngay lần đầu thì lên bậc; đúng lại vào một ngày khác thì lên nữa; sai thì xuống một bậc và sớm quay lại. Cha mẹ xác nhận bé làm được ngoài đời cũng cộng một bậc.')}</li>
        <li><b>${tr('No losing, no clock, no ads.', 'Không thua, không đồng hồ, không quảng cáo.')}</b> ${tr('A wrong answer only wiggles. After a few tries the right answer glows.', 'Chọn sai chỉ lắc nhẹ. Sau vài lần thử, đáp án đúng sẽ sáng lên.')}</li>
        <li><b>${tr('Short sessions.', 'Phiên ngắn.')}</b> ${tr('The WHO advises no more than 1 hour of screen time a day at ages 2 to 4. The play timer defaults to 10 minutes.', 'WHO khuyên không quá 1 giờ màn hình mỗi ngày với bé 2–4 tuổi. Hẹn giờ mặc định là 10 phút.')}</li>
      </ul></details>
      <details><summary>${tr('Credits and honest limits', 'Ghi công và giới hạn')}</summary>
        <p class="note">${tr('Pictures: drawn for this app, with AI assistance. Voice: computer-generated with Kokoro-82M (Apache-2.0), voice "af_heart"; letter sounds are approximate. Progress is saved only on this device and is never sent anywhere. © 2026 Oriziro.', 'Hình: được vẽ riêng cho app này, có AI hỗ trợ. Giọng đọc: do máy tạo bằng Kokoro-82M (Apache-2.0), giọng "af_heart"; âm của chữ cái chỉ gần đúng. Tiến bộ chỉ lưu trên máy này, không gửi đi đâu. © 2026 Oriziro.')}</p>
        <p class="note">${tr('Sunny Hills art and 18 field recordings from Little Play. Additional speech uses CMU Flite (SLT).', 'Tranh Sunny Hills và 18 âm thanh thực địa từ Little Play. Các câu đọc bổ sung dùng CMU Flite (SLT).')}</p>
        <p class="note"><a href="https://6h30.github.io/little-play-english/privacy.html" target="_blank" rel="noopener">${tr('Privacy policy', 'Chính sách quyền riêng tư')}</a></p></details>
      <div class="row"><span>${tr('Progress', 'Tiến bộ')}</span><button id="resetProg" class="btn">↺ ${tr('Start over', 'Làm lại từ đầu')}</button></div>`;
  }
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'panelClose') { panel.classList.add('hidden'); if (stage.classList.contains('hidden')) renderMenu(); else if (photosChanged && curWorld && curWorld.id === 'family') startWorld(curWorld); photosChanged = false; return; }
    if (b.dataset.del) { BE.Photos.del(b.dataset.del); photosChanged = true; redrawPanel(); return; }
    if (b.hasAttribute('data-store')) { BE.openStore(); return; }
    if (b.id === 'offlineBtn') { downloadAll(b); return; }
    if (b.id === 'testVoice') { Snd.unlock(); Voice.say('Hello! Let us learn English together!'); return; }
    if (b.id === 'resetMat') { delete S.matOrder; BE.save(); b.textContent = tr('Done', 'Đã đặt lại'); return; }
    if (b.id === 'resetTimer') { playSec = 0; return; }
    if (b.id === 'fsBtn') { const d = document.documentElement; try { if (document.fullscreenElement) document.exitFullscreen(); else (d.requestFullscreen || d.webkitRequestFullscreen || function () { }).call(d); } catch (_) { } return; }
    if (b.id === 'resetProg') { if (b.dataset.sure) { M.reset(); renderPanel(); } else { b.dataset.sure = 1; b.textContent = tr('Tap again to confirm', 'Chạm lần nữa để xác nhận'); } return; }
    if (b.dataset.m) { const m = S.missions.find(x => x.id === b.dataset.m); if (m) { m.done[b.dataset.i] = 1; M.real(b.dataset.i); BE.save(); renderPanel(); } return; }
    const sg = b.closest('.seg');
    if (sg) {
      const key = sg.dataset.key, v = b.dataset.v;
      S[key] = v === 'true' ? true : v === 'false' ? false : (isNaN(+v) ? v : +v);
      if (key === 'level') { mapLevel = S.level; }
      if (key === 'muted') { Voice.stop(); Snd.vol(S.volume); }
      if (key === 'pal') { S.palPicked = true; repaint(); }
      BE.save(); renderPanel();
    }
  });
  panel.addEventListener('change', e => {
    const id = e.target.dataset && e.target.dataset.photo, file = id && e.target.files && e.target.files[0];
    if (!file) return;
    BE.Photos.add(id, file).then(() => { photosChanged = true; redrawPanel(); })
      .catch(err => { $('#phMsg').textContent = err.message === 'full' ? tr('This device has no room left for more photos.', 'Máy không còn chỗ lưu thêm ảnh.') : tr('That file is not a picture.', 'Tệp này không phải ảnh.'); });
  });
  panel.addEventListener('input', e => { if (e.target.id === 'vol') { S.volume = e.target.value / 100; Snd.vol(S.volume); BE.save(); } });
  panel.addEventListener('change', e => { if (e.target.id === 'vol') { Snd.unlock(); Snd.ding(784); } });

  /* ---------- Native app bits (Capacitor), same as Little Play ---------- */
  const nativePlugin = name => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name]) || null;
  const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

  // fetch every voice clip and picture, a few at a time, so the app stays responsive
  async function downloadAll(btn) {
    btn.disabled = true;
    try {
      if (!('serviceWorker' in navigator)) throw new Error('offline unavailable');
      await Promise.race([navigator.serviceWorker.ready, new Promise((_,reject) => setTimeout(() => reject(new Error('offline unavailable')), 12000))]);
      if (!navigator.serviceWorker.controller) throw new Error('reload required');
      const [v, p] = await Promise.all(['voice/index.json', 'img/index.json'].map(u => fetch(u).then(r => r.json())));
      const list = [...new Set(Object.values(v))].map(f => 'voice/' + f + '.mp3').concat([...new Set(Object.values(p))].map(f => 'img/' + f), Object.keys(BE.GECKO).map(k => 'img/tk_' + k + '.webp'), ['back', 'box', 'stand', 'cat'].map(n => 'img/v_ps_' + n + '.webp'));
      let done = 0, failed = 0;
      const worker = async () => {
        while (list.length) {
          const u = list.pop();
          try { const r = await fetch(u); if (!r.ok) failed++; else await r.arrayBuffer(); } catch (e) { failed++; }
          if (++done % 25 === 0) btn.textContent = tr('Downloading… ', 'Đang tải… ') + Math.round(done / (done + list.length) * 100) + '%';
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
      btn.textContent = failed ? tr(`Done, ${failed} files missed. Tap to retry.`, `Xong, còn thiếu ${failed} tệp. Chạm để thử lại.`) : tr('✓ Ready to play without internet', '✓ Đã sẵn sàng chơi không cần mạng');
      btn.disabled = !failed;
    } catch (e) { btn.disabled = false; btn.textContent = tr('Check your connection, reload and try again.', 'Kiểm tra kết nối, tải lại trang và thử lại.'); }
  }

  /* ---------- Play timer ---------- */
  setInterval(() => {
    if (stage.classList.contains('hidden') || document.hidden || !panel.classList.contains('hidden')) return;
    playSec++;
    if (S.timer > 0 && playSec >= S.timer * 60) showBye();
  }, 1000);
  function showBye() { exitGame(false); bye.classList.remove('hidden'); Snd.lullaby(); setTimeout(() => Voice.say('All done playing. See you next time!'), 400); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) Voice.stop(); });

  // redraw everything that was drawn in the old colours
  function repaint() {
    ART.setPalette(S.pal); sceneKey = null; if (stage.classList.contains('hidden')) renderMenu();
    bye.querySelector('.scene').replaceWith(ART.scene(4));
    bye.querySelector('.sleeper').innerHTML = ART.bubi('sleep');
    $('#tipTitle').innerHTML = ART.bubi('', 'mini') + '<span>Play together · Chơi cùng bé</span>';
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !$('#adult').classList.contains('hidden') || !panel.classList.contains('hidden') || !bye.classList.contains('hidden')) return;
    if (!$('#tip').classList.contains('hidden')) $('#tip').classList.add('hidden');
    else if (stage.classList.contains('at-sunny')) exitGame(false);
  });
  function boot() {
    if (!S.menuStyle) S.menuStyle = 'sunny';
    if (S.muted === undefined) S.muted = false;
    ART.dressButtons();
    $('#tipTitle').innerHTML = ART.bubi('', 'mini') + '<span>Play together · Chơi cùng bé</span>';
    // time-is-up screen: a night sky and Bubi asleep
    bye.querySelector('.moon').outerHTML = `<div class="sleeper">${ART.bubi('sleep')}</div>`;
    bye.insertBefore(ART.scene(4), bye.firstChild);

    // loading screen until the 3D pictures are in (never longer than 3.5 s)
    const splash = $('#splash'), born = performance.now();
    splash.innerHTML = ART.bubi('wave') + logoHtml();
    const gone = () => { setTimeout(() => { splash.classList.add('gone'); setTimeout(() => splash.remove(), 400); }, Math.max(0, 700 - (performance.now() - born))); };
    document.addEventListener('pics-ready', gone, { once: true }); setTimeout(gone, 3500);
    renderMenu();
    if (isNative()) { document.documentElement.classList.add('native'); try { window.Capacitor.Plugins.StatusBar.hide(); } catch (e) { } }
    else if (!BE.asset && location.protocol.startsWith('http') && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  }
  boot();
})();
