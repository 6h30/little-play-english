/* Little Play English: the gecko doing everyday things. Each verb is a short frame-by-frame animation:
   img/tk_<name>.webp is a strip of square frames, BE.GECKO (gecko.js) says in which order to show them.
   BE.ART.act('brush') returns it as a small SVG. BE.ART.still(el) holds every picture on its clearest
   frame; BE.ART.play(el) starts it again. */
(function () {
  'use strict';
  const ART = BE.ART, G = BE.GECKO, SIDE = 420;

  /* the frames of one action as a nested svg; moving=false gives a plain still picture */
  function strip(key, x, y, size, moving) {
    const g = G[key], total = g.seq.reduce((s, f) => s + f[1], 0);
    let t = 0;
    const times = g.seq.map(f => { const at = (t / total).toFixed(4); t += f[1]; return at; });
    const anim = moving ? `<animate attributeName="x" calcMode="discrete" values="${g.seq.map(f => -f[0] * SIDE).join(';')}" keyTimes="${times.join(';')}" dur="${total / 1000}s" repeatCount="indefinite"/>` : '';
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 ${SIDE} ${SIDE}" overflow="hidden"><image href="img/tk_${key}.webp" x="${moving ? 0 : -g.rest * SIDE}" y="0" width="${g.n * SIDE}" height="${SIDE}">${anim}</image></svg>`;
  }
  // the moment (in seconds) at which the clearest frame is showing
  const restAt = g => { let t = 0; for (const [i, ms] of g.seq) { if (i === g.rest) return (t + 10) / 1000; t += ms; } return 0; };

  ART.act = function (key, cls) {
    const k = G[key] ? key : 'wave';
    return `<svg class="act ${cls || ''}" data-rest="${restAt(G[k])}" viewBox="0 0 200 180" aria-hidden="true">${strip(k, 10, 0, 180, true)}</svg>`;
  };
  // a nested <svg> keeps its own clock in Chromium and Safari, so the inner one (which holds the frames) is paused too
  const each = (el, fn) => { if (!el) return; (el.matches && el.matches('svg.act') ? [el] : [...el.querySelectorAll('svg.act')]).forEach(act => [act, ...act.querySelectorAll('svg')].forEach(s => fn(s, +act.dataset.rest || 0))); };
  ART.still = el => each(el, (s, rest) => { try { s.pauseAnimations(); s.setCurrentTime(rest); } catch (e) { } });
  ART.play = el => each(el, s => { try { s.setCurrentTime(0); s.unpauseAnimations(); } catch (e) { } });
  ART.ACTS = Object.keys(G);

  /* ---------- the gecko as the app's host (this takes the place of the drawn bubble character) ---------- */
  const MOOD = { cheer: 'jump', sleep: 'bed' };
  // the small one beside the question stays still, so it does not pull the eye away from the answers
  ART.bubi = (mood, cls) => !MOOD[mood]
    ? `<svg class="bubi ${mood||''} ${cls||''}" viewBox="0 0 200 200" aria-hidden="true"><image width="200" height="200" href="sunny/gecko.png"/></svg>`
    : `<svg class="bubi ${mood || ''} ${cls || ''}" viewBox="0 0 200 200" aria-hidden="true"><g class="bubi-body">${strip(MOOD[mood] || 'wave', 6, 6, 188, !/\bmini\b/.test(cls || ''))}</g></svg>`;
})();
