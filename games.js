/* Little Play English: three play games built on how small children like to play.
   care    : look after Bubi (pretend play): "I am hungry." and the child gives the right thing
   peek    : peekaboo boxes (surprise + memory)
   bubbles : pop floating bubbles (cause and effect)
   Each one is a function api => Promise, like the other activities. */
(function () {
  'use strict';
  const { rand, pick, shuffle, Snd, FX, Voice, M, ACT } = BE;
  const GAMES = BE.PLAY = {};
  const sleep = (api, ms) => new Promise(r => api.timeout(r, ms));
  const el = (html, cls, tag) => { const d = document.createElement(tag || 'div'); if (cls) d.className = cls; d.innerHTML = html; return d; };
  const level = () => BE.S.level || 1;

  /* ---------- the things a game can use: words the child can already meet at their level ---------- */
  const POOL_WORLDS = ['animals', 'food', 'things', 'zoo', 'fruit', 'vehicles'];
  function pool(n) {
    const all = Object.values(BE.ITEMS).filter(i => POOL_WORLDS.includes(i.wid) && i.e && BE.world(i.wid).level <= Math.max(1, level()));
    // words already heard come first, then whichever need practice
    return all.sort((a, b) => (M.box(b.id) > 0) - (M.box(a.id) > 0) || BE.need(b.id) - BE.need(a.id)).slice(0, n * 3).sort(() => Math.random() - 0.5).slice(0, n);
  }

  /* ---------- 1. care for Bubi ---------- */
  const thing = (w, e) => ({ w, e });
  // there is no 3D picture of a bathtub in the set, so it is drawn here
  const TUB = '<svg class="own-pic" viewBox="0 0 100 90" aria-hidden="true"><g fill="#eafaff" stroke="#74c7e8" stroke-width="3"><circle cx="34" cy="26" r="11"/><circle cx="52" cy="16" r="8"/><circle cx="66" cy="28" r="10"/></g><path d="M10 42h80v6q-3 22-22 25H32q-19-3-22-25z" fill="#fff" stroke="#e84e5e" stroke-width="4" stroke-linejoin="round"/><path d="M6 42h88" stroke="#e84e5e" stroke-width="7" stroke-linecap="round"/><path d="M30 74l-5 9M70 74l5 9" stroke="#e84e5e" stroke-width="5" stroke-linecap="round"/></svg>';
  const pic = c => c.w === 'bath' ? TUB : c.e;
  const NEEDS = BE.NEEDS = [
    { say: 'I am hungry.', thanks: 'Yummy! Thank you!', act: 'breakfast', face: 'o', things: [thing('apple', '🍎'), thing('banana', '🍌'), thing('bread', '🍞')] },
    { say: 'I am thirsty.', thanks: 'Mmm! Thank you!', act: 'drink', face: 'o', things: [thing('milk', '🥛'), thing('water', '💧')] },
    { say: 'I am sleepy.', thanks: 'Good night!', act: 'bed', face: 'shut', things: [thing('bed', '🛏️')] },
    { say: 'I am dirty.', thanks: 'Splash! I am clean!', act: 'bath', face: 'smile', things: [thing('bath', '🛁')] },
    { say: 'I want to play.', thanks: "Let's play!", act: 'play', face: 'smile', things: [thing('ball', '⚽')] },
    { say: 'I want to read.', thanks: 'I love this book!', act: 'read', face: 'smile', things: [thing('book', '📖')] },
    { say: 'I am sad.', thanks: 'A big hug! Thank you!', act: 'hug', face: 'sad', things: [thing('teddy bear', '🧸')] },
    { say: 'I am cold.', thanks: 'Now I am warm!', act: 'dress', face: 'sad', things: [thing('coat', '🧥')] }
  ];
  ACT.care = async function (api, o) {
    BE.setTip && BE.setTip('care');
    o = o || {};
    const rounds = o.rounds || 5;
    // the youngest meet the clearest needs first
    const list = shuffle(level() <= 1 ? NEEDS.slice(0, 4) : NEEDS.slice()).slice(0, rounds);
    while (list.length < rounds) list.push(pick(NEEDS));
    let wrongRun = 0;
    for (const need of list) {
      const root = api.root; root.innerHTML = '';
      const good = pick(need.things);
      const others = shuffle(NEEDS.filter(x => x !== need).map(x => pick(x.things)));
      const n = level() <= 1 || wrongRun >= 2 ? 2 : 3;
      const choices = shuffle([good].concat(others.slice(0, n - 1)));
      const box = el(`<div class="care-bubi">${BE.ART.bubi(need.face === 'shut' ? 'sleep' : '', 'care-' + need.face)}<div class="care-think"><span class="pic">${pic(good)}</span><b>?</b></div></div><div class="care-opts"></div>`, 'care');
      if (need.say === 'I am cold.') box.querySelector('.care-bubi').classList.add('cold');
      root.appendChild(box);
      const stage = box.querySelector('.care-bubi'), think = box.querySelector('.care-think'), opts = box.querySelector('.care-opts');
      // a hint picture only for the youngest, or after two misses
      if (level() > 1) think.classList.add('hidden');
      BE.prompt(root, need.say);
      await new Promise(done => {
        let misses = 0, over = false;
        choices.forEach(c => {
          const b = el(`<span class="pic">${pic(c)}</span><span class="lb">${c.w}</span>`, 'opt has-lb', 'button'); opts.appendChild(b);
          BE.tap(b, () => {
            if (over) return; Snd.unlock();
            if (c !== good) {
              misses++; wrongRun++; Snd.oops(); b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
              stage.classList.remove('nope'); void stage.offsetWidth; stage.classList.add('nope');
              Voice.seq([c.w + '.', 'No, thank you.', need.say], 150);
              if (misses >= 2) { think.classList.remove('hidden'); }
              return;
            }
            over = true; if (!misses) wrongRun = 0;
            // the thing flies to Bubi, then Bubi uses it
            const from = b.getBoundingClientRect(), to = stage.getBoundingClientRect();
            const fly = el(pic(c), 'care-fly'); fly.style.left = from.left + from.width / 2 + 'px'; fly.style.top = from.top + from.height / 2 + 'px'; document.body.appendChild(fly);
            requestAnimationFrame(() => { fly.style.transform = `translate(-50%,-50%) translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(.4)`; });
            b.classList.add('right'); Snd.pop(3);
            api.timeout(() => {
              fly.remove(); think.classList.add('hidden'); stage.classList.remove('cold', 'nope');
              stage.innerHTML = BE.ART.act(need.act); stage.classList.add('doing'); opts.classList.add('gone');
              Snd.ding(784); Voice.seq([good.w + '.', need.thanks], 200);
              const id = Object.keys(BE.ITEMS).find(k => BE.ITEMS[k].w === good.w && BE.ITEMS[k].e);
              if (id) { M.heard(id); if (!misses) M.right(id, true); }
              api.timeout(done, 3400);
            }, 650);
            api.timeout(() => fly.remove(), 1500);
          });
        });
      });
    }
  };

  /* ---------- 2. peekaboo boxes ---------- */
  const boxSvg = c => `<svg class="pk-svg" viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="42" width="76" height="52" rx="9" fill="${c}" stroke="#fff" stroke-width="4"/><path d="M50 44v50" stroke="#fff" stroke-width="9" opacity=".7"/><g class="pk-lid"><rect x="6" y="28" width="88" height="20" rx="8" fill="${c}" stroke="#fff" stroke-width="4"/><path d="M50 28v20" stroke="#fff" stroke-width="9" opacity=".7"/><path d="M50 28C34 8 20 20 34 28zM50 28C66 8 80 20 66 28z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g></svg>`;
  ACT.peek = async function (api, o) {
    BE.setTip && BE.setTip('peek');
    o = o || {};
    const ask = level() >= 2, rounds = o.rounds || (ask ? 4 : 2);
    let span = ask ? (level() >= 4 ? 4 : 3) : 3, misses = 0;
    for (let r = 0; r < rounds; r++) {
      const root = api.root; root.innerHTML = '';
      const things = pool(span);
      const grid = el('', 'pk'); root.appendChild(grid);
      const boxes = things.map((it, i) => {
        const b = el(`<span class="pk-in"><span class="pic">${it.e}</span></span>${boxSvg(BE.ART.PALETTES[document.documentElement.dataset.pal].confetti[(i + r) % 4 + 1])}<span class="lb">${it.w}</span>`, 'pk-box', 'button');
        grid.appendChild(b); return b;
      });
      if (!ask) {
        // the youngest: open any box to find out who is inside
        BE.prompt(root, 'Peekaboo! Open the box!');
        let opened = 0;
        await new Promise(done => boxes.forEach((b, i) => BE.tap(b, () => {
          if (b.classList.contains('open')) { Voice.say(things[i].w); return; }
          Snd.boing(); b.classList.add('open'); opened++; M.heard(things[i].id);
          Voice.seq(['Peekaboo!', things[i].w + '.'], 120);
          if (opened === boxes.length) api.timeout(done, 2600);
        })));
      } else {
        // older: look, remember, then the lids close
        BE.prompt(root, 'Look! Remember!', { silent: true });
        boxes.forEach(b => b.classList.add('open'));
        await Voice.say('Look! Remember!');
        for (const it of things) { await Voice.say(it.w); await sleep(api, 150); }
        await sleep(api, 500);
        boxes.forEach(b => b.classList.remove('open')); Snd.whoosh();
        const k = Math.floor(Math.random() * things.length), target = things[k];
        BE.prompt(root, `Where is the ${target.w}?`);
        await new Promise(done => {
          let wrong = 0, over = false;
          boxes.forEach((b, i) => BE.tap(b, () => {
            if (over) return;
            b.classList.add('open'); Snd.boing();
            if (i === k) {
              over = true; Snd.ding(784); b.classList.add('found'); Voice.say(`Yes! ${target.w.charAt(0).toUpperCase() + target.w.slice(1)}!`);
              const rc = b.getBoundingClientRect(); FX.burst(rc.left + rc.width / 2, rc.top + rc.height / 2, { n: 18 });
              if (!wrong) M.right(target.id, true); else M.wrong(target.id);
              api.timeout(done, 1900);
            } else {
              wrong++; Voice.say(things[i].w); api.timeout(() => b.classList.remove('open'), 1100);
              if (wrong >= 2) boxes[k].classList.add('hint');
            }
          }));
        });
        misses = boxes.some(b => b.classList.contains('hint')) ? misses + 1 : 0;
        if (!misses && r % 2 === 1 && span < 5 && level() >= 3) span++;
        if (misses >= 2 && span > 3) { span--; misses = 0; }
      }
    }
  };

  /* ---------- 3. bubbles ---------- */
  ACT.bubbles = async function (api, o) {
    BE.setTip && BE.setTip('bubbles');
    o = o || {};
    const ask = level() >= 2, goal = o.rounds || (ask ? 5 : 10);
    const root = api.root; root.innerHTML = '';
    const sky = el('', 'bub-sky'); root.appendChild(sky);
    const things = pool(6);
    let popped = 0, wanted = null, busy = false;
    await new Promise(done => {
      const lanes = innerWidth < 560 ? 3 : 5;
      let nextLane = Math.floor(rand(0, lanes));
      const choose = () => {
        wanted = pick(things.filter(t => t !== wanted));
        BE.prompt(root, `Pop the ${wanted.w}!`);
      };
      const add = (it, delay) => {
        const lane = nextLane++ % lanes;
        const b = el(`<span class="pic">${it.e}</span>`, 'bub', 'button');
        b.style.left = `calc(${(lane + .5) / lanes * 100}% - var(--bd) / 2)`;
        b.style.animationDelay = `${delay}s`; b.style.animationDuration = `${rand(8, 11)}s`;
        sky.appendChild(b);
        // a bubble that floats away comes back from the bottom
        b.addEventListener('animationiteration', () => { b.classList.remove('pop'); });
        BE.tap(b, () => {
          if (busy || b.classList.contains('pop')) return; Snd.unlock();
          if (ask && it !== wanted) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); Voice.say(it.w); return; }
          const rc = b.getBoundingClientRect(); FX.burst(rc.left + rc.width / 2, rc.top + rc.height / 2, { n: 16 });
          Snd.pop(popped); b.classList.add('pop'); popped++; M.heard(it.id); if (ask) M.right(it.id, true);
          Voice.say(it.w);
          if (popped >= goal) { busy = true; api.timeout(done, 1400); return; }
          api.timeout(() => { b.remove(); add(it, 0); }, 700);
          if (ask) { busy = true; api.timeout(() => { busy = false; choose(); }, 1100); }
        });
      };
      things.forEach((it, i) => add(it, -i * 1.7));
      if (ask) choose(); else BE.prompt(root, 'Pop the bubbles!');
    });
  };

  /* ---------- the child chooses what to play next ---------- */
  const LIST = GAMES.LIST = [
    { id: 'care', name: 'Take care of me', vi: 'Chăm sóc Tắc Kè', pic: () => BE.ART.act('breakfast') },
    { id: 'peek', name: 'Peekaboo', vi: 'Ú òa', pic: () => `<div class="pk-mini">${boxSvg('#e84e5e')}<span class="pic">🐱</span></div>` },
    { id: 'bubbles', name: 'Bubbles', vi: 'Bong bóng', pic: () => `<div class="bub-mini"><i><span class="pic">🐶</span></i><i><span class="pic">🍎</span></i><i><span class="pic">⚽</span></i></div>` }
  ];
  ACT.choose = function (api) {
    return new Promise(done => {
      const root = api.root; root.innerHTML = '';
      const row = el('', 'pickgame'); root.appendChild(row);
      BE.prompt(root, 'What do you want to play?');
      shuffle(LIST.slice()).slice(0, 2).forEach(g => {
        const b = el(`<span class="pg-pic">${g.pic()}</span><span class="pg-name">${BE.S.plang === 'vi' ? g.vi : g.name}</span>`, 'pg-card', 'button'); row.appendChild(b);
        BE.tap(b, () => { Snd.ding(660); Voice.say("Let's play!"); api.timeout(() => done(g.id), 700); });
      });
    });
  };

  Object.assign(BE.TIPS, {
    care: { en: 'Play it for real afterwards: "Are you hungry? Here is an apple."', vi: 'Chơi xong, đóng vai thật: "Are you hungry? Here is an apple." Để bé đưa đồ cho bố/mẹ, bố/mẹ nói "Thank you!".' },
    peek: { en: 'Hide a toy under a cup and ask "Where is the …?"', vi: 'Giấu một món đồ dưới cái cốc rồi hỏi "Where is the …?". Đổi vai cho bé giấu.' },
    bubbles: { en: 'Blow real bubbles and shout "Pop!" together.', vi: 'Thổi bong bóng thật, cùng bé hô "Pop!". Đếm "one, two, three".' }
  });
  GAMES.lines = () => {
    const out = ['What do you want to play?', "Let's play!", 'No, thank you.', 'Peekaboo!', 'Peekaboo! Open the box!', 'Look! Remember!', 'Pop the bubbles!', 'bath', 'coat', 'ball', 'book', 'teddy bear'];
    NEEDS.forEach(n => { out.push(n.say, n.thanks); n.things.forEach(t => out.push(t.w)); });
    Object.values(BE.ITEMS).filter(i => POOL_WORLDS.includes(i.wid) && i.e).forEach(i => out.push(i.w, `Pop the ${i.w}`, `Where is the ${i.w}?`, `Where are the ${i.w}?`, `Yes! ${i.w.charAt(0).toUpperCase() + i.w.slice(1)}!`));
    return out;
  };
})();
