/* Only in the app build (prepare-www.mjs adds it; the website never loads it, so the web stays open).
   Seven days to try everything, then one purchase unlocks it for good. A child never meets a price:
   the first screen only asks for a grown-up, and the offer sits behind the number question. */
(() => {
  'use strict';
  const cap = globalThis.Capacitor, BE = globalThis.BE;
  if (!cap?.isNativePlatform?.() || !BE) return;
  const ios = cap.getPlatform() === 'ios';
  // Same ids in App Store Connect. The trial product (price 0) is Apple's own way to offer a timed trial (rule 3.1.1).
  // Google Play sells nothing at price 0, so Android notes the start date on the device.
  const UNLOCK = 'app.littleplay.sunnyhills.unlock', TRIAL = 'app.littleplay.sunnyhills.trial7';
  const DAYS = 7, DAY = 864e5;
  const PRIVACY = 'https://6h30.github.io/little-play-english/privacy.html';
  const store = () => cap.Plugins?.NativePurchases;
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch { } };

  let owned = read('lpe-owned') === '1';
  let trialStart = Number(read('lpe-trial')) || 0;
  let price = '', busy = false, note = '', view = 'ask', openedAt = 0, retry = null;

  const inTrial = () => trialStart > 0 && Date.now() < trialStart + DAYS * DAY;
  const daysLeft = () => Math.ceil((trialStart + DAYS * DAY - Date.now()) / DAY);
  const unlocked = () => owned || inTrial();
  const paid = t => ios || t?.purchaseState === undefined || t.purchaseState === '1';

  function setOwned(v) { owned = v; write('lpe-owned', v ? '1' : '0'); changed(); }
  function setTrial(ms) {
    if (!(ms > 0)) return;
    trialStart = trialStart ? Math.min(trialStart, ms) : ms;
    write('lpe-trial', String(trialStart));
    changed();
  }

  const TEXT = {
    vi: {
      askTitle: 'Nhờ bố mẹ mở giúp bé nhé!', askBtn: 'Dành cho bố mẹ', later: 'Để sau',
      title: 'Học cùng Tắc Kè',
      lead: (w, g) => `Mở tất cả: 5 bậc, ${w} chủ đề, ${g} trò chơi và cuộc phiêu lưu mỗi ngày.`,
      trial: 'Học thử 7 ngày miễn phí',
      buy: p => p ? `Mở khoá toàn bộ · ${p}` : 'Mở khoá toàn bộ',
      before: p => `Học thử không bị trừ tiền và không tự gia hạn. Sau 7 ngày, phần học và trò chơi khoá lại; muốn học tiếp thì mua một lần${p ? ' giá ' + p : ''}.`,
      during: d => `Bé đang học thử, còn ${d} ngày. Hết hạn máy không tự trừ tiền.`,
      after: '7 ngày học thử đã hết. Tiến bộ và sticker của bé vẫn còn nguyên.',
      once: 'Mua một lần, dùng mãi. Không thuê bao, không quảng cáo.',
      restore: 'Khôi phục giao dịch đã mua',
      opening: 'Đang mở cửa hàng…', checking: 'Đang kiểm tra…',
      pending: 'Giao dịch đang chờ duyệt. Duyệt xong là mở khoá.',
      failed: 'Giao dịch chưa xong, bạn chưa bị trừ tiền. Kiểm tra mạng rồi thử lại nhé.',
      nothing: 'Không thấy giao dịch nào của tài khoản này.',
      privacy: 'Chính sách quyền riêng tư',
      full: 'Bản đầy đủ', mine: '✓ Đã mở khoá toàn bộ. Cảm ơn bạn!',
      rowNew: 'Chưa mở. Bạn có 7 ngày học thử miễn phí.', rowOver: 'Đã hết 7 ngày học thử.',
      rowBtn: 'Xem mở khoá',
    },
    en: {
      askTitle: 'Ask a grown-up to help!', askBtn: 'I am a grown-up', later: 'Not now',
      title: 'Learn with Gecko',
      lead: (w, g) => `Everything opens: 5 levels, ${w} topics, ${g} games and a new adventure every day.`,
      trial: 'Try free for 7 days',
      buy: p => p ? `Unlock everything · ${p}` : 'Unlock everything',
      before: p => `The trial is free and never renews or charges you. After 7 days the lessons and games lock; to keep learning, buy once${p ? ' for ' + p : ''}.`,
      during: d => `You are on the free trial, ${d} ${d === 1 ? 'day' : 'days'} left. Nothing is charged when it ends.`,
      after: 'Your 7-day trial has ended. Progress and stickers are all still here.',
      once: 'Pay once and keep it. No subscription, no ads.',
      restore: 'Restore purchase',
      opening: 'Opening the store…', checking: 'Checking…',
      pending: 'The purchase is waiting for approval. It unlocks as soon as it goes through.',
      failed: 'The purchase did not go through and you were not charged. Check the connection and try again.',
      nothing: 'No earlier purchase was found for this account.',
      privacy: 'Privacy policy',
      full: 'Full version', mine: '✓ Everything is unlocked. Thank you!',
      rowNew: 'Not open yet. You have 7 free days to try.', rowOver: 'The 7-day trial has ended.',
      rowBtn: 'See unlock options',
    },
  };
  const T = () => TEXT[BE.S.plang === 'vi' ? 'vi' : 'en'];

  const style = document.createElement('style');
  style.textContent = `
    #paywall { position: fixed; inset: 0; z-index: 105; background: rgba(10, 60, 66, .72); display: flex; padding: calc(var(--st, 0px) + 12px) 14px calc(var(--sb, 0px) + 12px); }
    #paywall.hidden { display: none; }
    .pw-card { margin: auto; width: min(420px, 100%); max-height: 100%; overflow-y: auto; touch-action: pan-y; background: var(--paper); color: var(--ink); border-radius: 28px; padding: 18px 20px 12px; text-align: center; box-shadow: 0 8px 0 rgba(10, 60, 66, .25); }
    .pw-pic { height: min(24vh, 170px); display: flex; justify-content: center; }
    .pw-pic > * { height: 100%; width: auto; }
    .pw-card h2 { margin: 8px 0 6px; font-size: 24px; line-height: 1.25; text-wrap: balance; }
    .pw-card p { margin: 0 0 8px; font-size: 15px; line-height: 1.45; }
    .pw-main, .pw-buy { display: block; width: 100%; min-height: 52px; margin-top: 10px; padding: 12px 16px; border-radius: 18px; font-size: 17px; font-weight: 800; }
    .pw-main { background: var(--go); color: #fff; box-shadow: 0 5px 0 var(--go-d); }
    .pw-buy { background: var(--pick); color: var(--ink); box-shadow: 0 5px 0 var(--warm-d); }
    .pw-card button:disabled { opacity: .55; }
    .pw-card .pw-fine { margin: 14px 0 0; font-size: 13px; color: var(--ink2); }
    .pw-card .pw-note { min-height: 1.2em; margin: 6px 0 0; font-size: 14px; font-weight: 800; color: var(--accent-d); }
    .pw-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 12px; }
    .pw-foot button, .pw-foot a { background: none; min-height: 44px; display: flex; align-items: center; font-size: 13px; color: var(--ink2); text-decoration: underline; text-underline-offset: 3px; }
    .pw-card [hidden] { display: none; }
    @media (orientation: landscape) and (max-height: 520px) {
      .pw-card { width: min(560px, 100%); }
      .pw-pic { height: 16vh; }
      .pw-card h2 { font-size: 20px; margin: 4px 0; }
      .pw-card p { font-size: 14px; }
      .pw-main, .pw-buy { min-height: 44px; margin-top: 8px; padding: 8px 14px; }
    }
    @media (max-height: 620px) {
      .pw-pic { height: 14vh; }
      .pw-card { padding-top: 10px; }
      .pw-card h2 { font-size: 20px; margin: 4px 0; }
      .pw-card p { font-size: 13px; margin-bottom: 4px; }
      .pw-card .pw-fine { margin-top: 8px; font-size: 12px; }
      .pw-main, .pw-buy { min-height: 44px; margin-top: 8px; padding: 8px 12px; font-size: 15px; }
      .pw-card .pw-note { margin-top: 2px; }
    }`;
  document.head.appendChild(style);

  const sheet = document.createElement('div');
  sheet.id = 'paywall';
  sheet.className = 'hidden';
  sheet.innerHTML = `<div class="pw-card" role="dialog" aria-modal="true" aria-labelledby="pw-title">
    <div class="pw-pic"></div>
    <h2 id="pw-title"></h2>
    <p class="pw-lead"></p>
    <button type="button" class="pw-main" data-do="adult"></button>
    <button type="button" class="pw-main" data-do="trial"></button>
    <button type="button" class="pw-buy" data-do="buy"></button>
    <p class="pw-fine"></p>
    <p class="pw-note" aria-live="polite"></p>
    <div class="pw-foot"><button type="button" data-do="restore"></button><a target="_blank" rel="noopener" href="${PRIVACY}"></a><button type="button" data-do="close"></button></div>
  </div>`;
  document.getElementById('app').appendChild(sheet);
  const $ = s => sheet.querySelector(s);

  function paint() {
    if (sheet.classList.contains('hidden')) return;
    const t = T(), ask = view === 'ask', left = inTrial() ? daysLeft() : 0, fresh = !trialStart;
    $('#pw-title').textContent = ask ? t.askTitle : t.title;
    $('.pw-lead').hidden = $('.pw-fine').hidden = $('[data-do=restore]').hidden = $('.pw-foot a').hidden = ask;
    $('.pw-lead').textContent = t.lead(BE.WORLDS.length, BE.PLAY.LIST.length);
    $('[data-do=adult]').hidden = !ask;
    $('[data-do=adult]').textContent = t.askBtn;
    $('[data-do=trial]').hidden = ask || !fresh || owned;
    $('[data-do=trial]').textContent = t.trial;
    $('[data-do=buy]').hidden = ask || owned;
    $('[data-do=buy]').textContent = t.buy(price);
    $('[data-do=buy]').className = fresh ? 'pw-buy' : 'pw-main';
    $('.pw-fine').textContent = owned ? t.mine : fresh ? t.before(price) : (left ? t.during(left) : t.after) + ' ' + t.once;
    $('.pw-note').textContent = note ? t[note] : '';
    $('[data-do=restore]').textContent = t.restore;
    $('.pw-foot a').textContent = t.privacy;
    $('[data-do=close]').textContent = t.later;
    sheet.querySelectorAll('button:not([data-do=close])').forEach(b => { b.disabled = busy; });
  }
  // the sheet and the row in the parent area both follow the store
  function changed() { paint(); BE.storeChanged?.(); }

  function open(which, again) {
    view = which; retry = again; note = ''; busy = false;
    openedAt = performance.now();
    $('.pw-pic').innerHTML = BE.ART.bubi('wave');
    sheet.classList.remove('hidden');
    paint();
    loadPrice(); refresh();
  }
  const close = () => { sheet.classList.add('hidden'); retry = null; };
  // once open, carry straight on to what the child tapped
  function done() { const again = retry; close(); again?.(); }

  async function refresh() {
    const p = store(); if (!p) return;
    try {
      // refunded purchases come back too (with revocationDate), so they can be locked again
      const { purchases = [] } = await p.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: false });
      const mine = purchases.filter(x => x.productIdentifier === UNLOCK);
      if (mine.some(x => !x.revocationDate && paid(x))) setOwned(true);
      else if (mine.some(x => x.revocationDate)) setOwned(false);
      for (const x of purchases) if (x.productIdentifier === TRIAL) setTrial(Date.parse(x.originalPurchaseDate || x.purchaseDate));
    } catch { }
  }
  async function loadPrice() {
    const p = store(); if (!p || price) return;
    try {
      const r = await p.getProduct({ productIdentifier: UNLOCK, productType: 'inapp' });
      price = r?.product?.priceString || '';
      paint();
    } catch { }
  }
  const order = id => store().purchaseProduct({ productIdentifier: id, productType: 'inapp', isConsumable: false, autoAcknowledgePurchases: true });
  const why = e => {
    const s = String(e?.code || '') + ' ' + String(e?.message || e);
    return /cancel/i.test(s) ? '' : /pending/i.test(s) ? 'pending' : 'failed';
  };

  async function act(kind) {
    if (kind === 'close') return close();
    if (kind === 'adult') return BE.askAdult(() => { view = 'offer'; openedAt = performance.now(); paint(); });
    if (busy) return;
    if (kind === 'trial' && !ios) { setTrial(Date.now()); return done(); }
    if (!store()) { note = 'failed'; return paint(); }
    busy = true; note = kind === 'restore' ? 'checking' : 'opening'; paint();
    try {
      if (kind === 'buy') {
        const t = await order(UNLOCK);
        if (paid(t)) setOwned(true); else note = 'pending';
      } else if (kind === 'trial') {
        const t = await order(TRIAL);
        setTrial(Date.parse(t?.originalPurchaseDate || t?.purchaseDate) || Date.now());
      } else {
        await store().restorePurchases();
        await refresh();
        if (!unlocked()) note = 'nothing';
      }
      if (note === 'opening' || note === 'checking') note = '';
    } catch (e) {
      note = why(e);
    }
    busy = false;
    if (!sheet.classList.contains('hidden') && unlocked() && (retry || owned)) done();
    else paint();
  }

  sheet.addEventListener('click', e => {
    // the tap that opened the sheet may still deliver a click to the same spot
    if (performance.now() - openedAt < 450) return;
    const b = e.target.closest('[data-do]');
    if (b) act(b.dataset.do);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { refresh(); paint(); } });

  // shell.js asks here before it starts an adventure, a topic or a game
  BE.canPlay = again => {
    if (unlocked()) return true;
    open('ask', again);
    return false;
  };
  BE.openStore = () => open('offer', null);
  BE.storeRow = () => {
    const t = T();
    const status = owned ? t.mine : inTrial() ? t.during(daysLeft()) : trialStart ? t.rowOver : t.rowNew;
    return `<h3>${t.full}</h3><p class="note">${status}</p>${owned ? '' : `<div class="row"><button class="btn" data-store>${t.rowBtn}</button></div>`}`;
  };

  refresh(); loadPrice();
})();
