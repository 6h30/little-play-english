/* Little Play English: the gecko doing everyday things, one picture per verb (img/g_<name>.webp, cut by tools/cut_gecko.py).
   BE.ART.act('brush') returns it as a small SVG that moves in a way that fits the action.
   BE.ART.still(el) freezes every picture inside el; BE.ART.play(el) starts it again. */
(function () {
  'use strict';
  const ART = BE.ART;
  const loop = 'repeatCount="indefinite"';
  const move = (values, dur, times) => `<animateTransform attributeName="transform" type="translate" values="${values}" ${times ? `keyTimes="${times}"` : ''} dur="${dur}s" ${loop} additive="sum"/>`;
  const turn = (values, dur) => `<animateTransform attributeName="transform" type="rotate" values="${values}" dur="${dur}s" ${loop} additive="sum"/>`;
  const size = (values, dur, times) => `<animateTransform attributeName="transform" type="scale" values="${values}" ${times ? `keyTimes="${times}"` : ''} dur="${dur}s" ${loop} additive="sum"/>`;
  const picture = k => `<image href="img/g_${k}.webp" x="10" y="0" width="180" height="180" preserveAspectRatio="xMidYMax meet"/>`;
  // grow or squash from the feet
  const fromFeet = (anim, inner) => `<g transform="translate(100 176)"><g>${anim}<g transform="translate(-100 -176)">${inner}</g></g></g>`;
  const wrap = (anim, inner) => `<g>${anim}${inner}</g>`;

  /* ---------- how each action moves ---------- */
  const MOTION = {
    jiggle: p => wrap(move('-4 0;4 0;-4 0', .5), p),                       // scrubbing, rubbing, clapping
    rock: p => wrap(turn('-5 100 170;5 100 170;-5 100 170', 1.4), p),      // singing, hugging, reading
    dance: p => wrap(move('-14 0;14 0;-14 0', 1.2), wrap(turn('-9 100 160;9 100 160;-9 100 160', 1.2), p)),
    hop: p => `<g>${move('0 0;0 6;0 -26;0 0;0 0', 1.3, '0;.15;.5;.8;1')}${p}</g>`,
    run: p => wrap(move('22 0;-22 0;22 0', 1.4), wrap(move('0 0;0 -8;0 0', .35), p)),
    walk: p => wrap(move('-10 0;12 0;-10 0', 2.4), wrap(move('0 0;0 -5;0 0', .5), p)),
    nod: p => fromFeet(size('1 1;1.03 .94;1 1', .9), p),                    // eating, drinking
    breathe: p => fromFeet(size('1 1;1.035 1.035;1 1', 2.8), p),            // sleeping, sitting
    stretch: p => fromFeet(size('1 .9;1 1.08;1 1.08;1 .9', 2.4, '0;.4;.7;1'), p),
    shake: p => wrap(move('-3 0;3 0;-3 0', .24), p)
  };
  const HOW = { wave: 'rock', wake: 'stretch', face: 'jiggle', brush: 'jiggle', dress: 'stretch', shoes: 'jiggle', breakfast: 'nod', drink: 'nod', school: 'walk', read: 'breathe', draw: 'jiggle', sing: 'rock',
    play: 'hop', run: 'run', jump: 'hop', hands: 'jiggle', cleanup: 'rock', bath: 'rock', pajamas: 'breathe', hug: 'rock', bed: 'breathe', clap: 'jiggle', sit: 'breathe', stand: 'stretch', dance: 'dance' };

  ART.act = function (key, cls) {
    const k = HOW[key] ? key : 'wave';
    return `<svg class="act ${cls || ''}" data-rest="0" viewBox="0 0 200 180" aria-hidden="true">${MOTION[HOW[k]](picture(k))}</svg>`;
  };
  const each = (el, fn) => { if (!el) return; (el.matches && el.matches('svg.act') ? [el] : [...el.querySelectorAll('svg.act')]).forEach(fn); };
  ART.still = el => each(el, s => { try { s.pauseAnimations(); s.setCurrentTime(+s.dataset.rest || 0); } catch (e) { } });
  ART.play = el => each(el, s => { try { s.setCurrentTime(0); s.unpauseAnimations(); } catch (e) { } });
  ART.ACTS = Object.keys(HOW);

  /* ---------- the gecko as the app's host (this takes the place of the drawn bubble character) ---------- */
  const MOOD = { cheer: 'jump', sleep: 'bed' };
  ART.bubi = (mood, cls) => `<svg class="bubi ${mood || ''} ${cls || ''}" viewBox="0 0 200 200" aria-hidden="true"><g class="bubi-body"><image href="img/g_${MOOD[mood] || 'wave'}.webp" x="6" y="6" width="188" height="188" preserveAspectRatio="xMidYMax meet"/></g></svg>`;
})();
