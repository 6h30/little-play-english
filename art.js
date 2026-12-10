/* Little Play English: all the app's own drawings (SVG made in code): the mascot Bubi, the scenery of each level,
   the button icons and the reward stars. Nothing here is downloaded. */
(function () {
  'use strict';
  const ART = BE.ART = {};
  const INK = '#4a3f6b';

  /* ---------- Bubi, the talking bubble (the same face as the app icon). Moods: '', 'wave', 'cheer', 'sleep' ---------- */
  let uid = 0;
  ART.bubi = function (mood, cls) {
    const id = 'bb' + (++uid);
    const sleeping = mood === 'sleep';
    const eyes = sleeping
      ? `<path d="M62 92q11 11 22 0M116 92q11 11 22 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`
      : `<g class="bubi-eyes"><circle cx="73" cy="90" r="10.5" fill="${INK}"/><circle cx="127" cy="90" r="10.5" fill="${INK}"/><circle cx="77" cy="86" r="3.6" fill="#fff"/><circle cx="131" cy="86" r="3.6" fill="#fff"/></g>`;
    const up = mood === 'cheer';
    const armL = up ? 'M28 112q-18-14-14-38' : 'M26 122q-18 6-16 24';
    const armR = up || mood === 'wave' ? 'M172 112q20-14 15-40' : 'M174 122q18 6 16 24';
    const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="#c9bfe8" stroke-width="4"/>`;
    return `<svg class="bubi ${mood || ''} ${cls || ''}" viewBox="0 0 200 200" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eee9ff"/></linearGradient></defs>
      <ellipse cx="100" cy="188" rx="62" ry="9" fill="#000" opacity=".12"/>
      <g class="bubi-body">
        <ellipse cx="74" cy="170" rx="17" ry="11" fill="#ff8f6b"/><ellipse cx="126" cy="170" rx="17" ry="11" fill="#ff8f6b"/>
        <g class="bubi-arm-l"><path d="${armL}" fill="none" stroke="#c9bfe8" stroke-width="9" stroke-linecap="round"/>${hand(up ? 14 : 10, up ? 74 : 146)}</g>
        <g class="bubi-arm-r"><path d="${armR}" fill="none" stroke="#c9bfe8" stroke-width="9" stroke-linecap="round"/>${hand(up || mood === 'wave' ? 187 : 190, up || mood === 'wave' ? 72 : 146)}</g>
        <path d="M100 30c47 0 79 25 79 70 0 44-32 68-79 68-10 0-20-1-28-4l-34 15c-5 2-9-2-7-7l8-25c-12-12-18-28-18-47 0-45 32-70 79-70z" fill="url(#${id})" stroke="#c9bfe8" stroke-width="5" stroke-linejoin="round"/>
        <ellipse cx="55" cy="112" rx="13" ry="9" fill="#ffb0b8" opacity=".85"/><ellipse cx="145" cy="112" rx="13" ry="9" fill="#ffb0b8" opacity=".85"/>
        ${eyes}
        ${sleeping ? `<circle cx="100" cy="120" r="8" fill="${INK}"/>` : `<path class="bubi-smile" d="M76 110q24 34 48 0z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <g class="bubi-talk"><ellipse cx="100" cy="123" rx="21" ry="19" fill="${INK}"/><ellipse cx="100" cy="133" rx="12" ry="7" fill="#ff7b8a"/></g>`}
        <g class="bubi-dot"><path d="M146 44q6-14 12-18" fill="none" stroke="#c9bfe8" stroke-width="5" stroke-linecap="round"/><circle cx="163" cy="22" r="13" fill="#7dd88f" stroke="#fff" stroke-width="4"/></g>
      </g>
      ${sleeping ? `<g class="bubi-z" fill="#fff" font-family="inherit" font-weight="900"><text x="150" y="70" font-size="22">z</text><text x="168" y="48" font-size="30">z</text></g>` : ''}
    </svg>`;
  };

  /* ---------- Scenery. Each theme has a sky (CSS gradient) and a strip of ground drawn in SVG ---------- */
  ART.THEMES = {
    home: { sky: 'linear-gradient(#8fd3ff 0%, #cdeeff 55%, #fff3cf 100%)', h: ['#bfe89a', '#98d97a', '#7cc864'], deco: 'meadow', sun: true, clouds: true },
    1: { sky: 'linear-gradient(#a8dcff 0%, #ddf2ff 55%, #fff6d8 100%)', h: ['#c6ea9d', '#a3dc7d', '#86cc66'], deco: 'meadow', sun: true, clouds: true },
    2: { sky: 'linear-gradient(#9fe7e0 0%, #d6f7f1 55%, #fff1d6 100%)', h: ['#aee3a6', '#86d29b', '#63bd8c'], deco: 'park', sun: true, clouds: true },
    3: { sky: 'linear-gradient(#b9c9ff 0%, #e6e4ff 55%, #ffe9dc 100%)', h: ['#d4dcf7', '#b5d99a', '#93c97b'], deco: 'town', sun: true, clouds: true },
    4: { sky: 'linear-gradient(#4b4594 0%, #8a77c4 55%, #f3c3d3 100%)', h: ['#8d7cc4', '#6f60ab', '#554a92'], deco: 'night', sun: false, clouds: false, night: true },
    5: { sky: 'linear-gradient(#ffb7c9 0%, #ffd9cf 55%, #fff0c9 100%)', h: ['#f4c7a1', '#d9c27a', '#b5bf6c'], deco: 'castle', sun: true, clouds: true }
  };
  const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-10" width="14" height="52" rx="6" fill="#a8764a"/><circle cx="0" cy="-34" r="34" fill="${c}"/><circle cx="-26" cy="-16" r="24" fill="${c}"/><circle cx="26" cy="-16" r="24" fill="${c}"/><circle cx="-10" cy="-44" r="9" fill="#fff" opacity=".22"/></g>`;
  const flower = (x, y, c, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M0 0v18" stroke="#4e9a46" stroke-width="3"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 7).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * 7).toFixed(1)}" r="6" fill="${c}"/>`).join('')}<circle r="5" fill="#ffd43b"/></g>`;
  const house = (x, y, s, wall, roof) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-34" y="-46" width="68" height="52" rx="4" fill="${wall}"/><path d="M-44-42L0-82L44-42z" fill="${roof}" stroke="${roof}" stroke-width="6" stroke-linejoin="round"/><rect x="-9" y="-22" width="18" height="28" rx="8" fill="#8a5a4a"/><rect x="-27" y="-34" width="13" height="13" rx="2" fill="#fff6c7"/><rect x="14" y="-34" width="13" height="13" rx="2" fill="#fff6c7"/></g>`;
  const balloon = (x, y, c) => `<g class="bob" style="animation-delay:${(x % 7) * -0.6}s"><path d="M${x} ${y + 30}q8 18-2 40" fill="none" stroke="#7a6f9a" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="24" ry="30" fill="${c}"/><ellipse cx="${x - 8}" cy="${y - 10}" rx="6" ry="9" fill="#fff" opacity=".45"/></g>`;
  function deco(kind) {
    switch (kind) {
      case 'meadow': return tree(120, 190, 1.35, '#5fb45a') + tree(1075, 200, 1.1, '#6cc063') + tree(1150, 215, .75, '#58a954')
        + [[250, 262, '#ff7b9c'], [330, 285, '#fff'], [470, 272, '#b197fc'], [700, 288, '#ff9f68'], [820, 268, '#ff7b9c'], [950, 286, '#fff'], [60, 280, '#fff']].map(f => flower(f[0], f[1], f[2], 1.2)).join('');
      case 'park': return tree(100, 195, 1.2, '#4fb98a') + tree(1100, 190, 1.3, '#5cc596') + balloon(240, 60, '#ff7b7b') + balloon(960, 40, '#ffd43b') + balloon(1020, 95, '#74c0fc')
        + [[300, 280, '#fff'], [760, 288, '#ff7b9c'], [900, 272, '#ffd43b']].map(f => flower(f[0], f[1], f[2], 1.1)).join('');
      case 'town': return house(130, 215, 1.2, '#ffd6a5', '#ff8f6b') + house(250, 235, .85, '#fff0b3', '#7aa2f7') + house(960, 220, 1.05, '#cdeac0', '#e56b8c') + house(1075, 205, 1.3, '#ffc9de', '#9775fa') + tree(390, 232, .7, '#6cc063') + tree(840, 232, .75, '#5fb45a');
      case 'night': return `<g fill="#fff2b0">${[[90, 30], [210, 75], [330, 20], [470, 60], [600, 15], [730, 55], [860, 28], [1000, 70], [1120, 25], [540, 110], [780, 120]].map((p, i) => `<path class="twinkle" style="animation-delay:${i * -0.37}s" d="M${p[0]} ${p[1] - 9}l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6z"/>`).join('')}</g>` + tree(110, 200, 1.1, '#3f3a78') + tree(1090, 195, 1.25, '#47417f') + house(260, 235, .9, '#6a5fa8', '#463d84');
      case 'castle': return `<g transform="translate(930 205)"><rect x="-90" y="-60" width="180" height="70" fill="#ffd9e6"/><rect x="-112" y="-110" width="44" height="120" fill="#ffc9de"/><rect x="68" y="-110" width="44" height="120" fill="#ffc9de"/><rect x="-24" y="-132" width="48" height="142" fill="#ffd9e6"/><path d="M-118-108L-90-160L-62-108zM62-108L90-160L118-108zM-32-130L0-190L32-130z" fill="#9775fa" stroke="#9775fa" stroke-width="5" stroke-linejoin="round"/><path d="M-14 10v-34a14 14 0 0128 0v34z" fill="#8a5a4a"/></g>` + tree(120, 195, 1.2, '#7fb069') + tree(250, 225, .8, '#94bd6f');
    }
    return '';
  }
  function ground(t) {
    return `<svg class="ground" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 170C150 100 300 110 450 160S750 215 900 140S1100 100 1200 130V320H0z" fill="${t.h[0]}"/>
      <path d="M0 225C200 165 360 190 520 225S860 245 1000 205S1150 190 1200 200V320H0z" fill="${t.h[1]}"/>
      ${deco(t.deco)}
      <path d="M0 292C220 258 420 272 620 292S1000 296 1200 266V320H0z" fill="${t.h[2]}"/></svg>`;
  }
  const cloud = (cls) => `<svg class="cloud ${cls}" viewBox="0 0 120 60" aria-hidden="true"><path d="M26 52C10 52 4 44 4 36s7-15 17-14C24 11 34 6 45 9 51 3 59 1 68 4c9 3 14 9 15 17 3-2 7-3 11-2 9 1 16 8 16 16 0 10-8 17-19 17z" fill="#fff"/></svg>`;
  // the backdrop element for a theme; calm = quieter version behind a game
  ART.scene = function (key, calm) {
    const t = ART.THEMES[key] || ART.THEMES.home;
    const d = document.createElement('div'); d.className = 'scene' + (calm ? ' calm' : '') + (t.night ? ' night' : '');
    d.style.background = t.sky;
    d.innerHTML = (t.sun ? '<div class="sun"></div>' : '<div class="moonlight"></div>') + (t.clouds ? cloud('c1') + cloud('c2') + cloud('c3') : '') + ground(t);
    return d;
  };

  /* ---------- Button icons (replace emoji so buttons look the same on every device) ---------- */
  const P = {
    home: '<path d="M4 11.2L12 4l8 7.2V20a1 1 0 01-1 1h-4.5v-5.5h-5V21H5a1 1 0 01-1-1z" fill="currentColor"/>',
    back: '<path d="M14.5 5L7.5 12l7 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',
    next: '<path d="M5 12h13M12.5 5.5L19 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',
    check: '<path d="M4.5 12.8l5 5L19.5 7" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>',
    speaker: '<path d="M4 9.5h3.5L13 5v14l-5.5-4.5H4z" fill="currentColor"/><path d="M16 9a4.2 4.2 0 010 6M18.6 6.5a8 8 0 010 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    gear: '<path fill="currentColor" fill-rule="evenodd" d="M10.3 2h3.4l.5 2.600 1.6.7 2.200-1.5 2.400 2.4-1.500 2.200.700 1.600 2.600.500v3.400l-2.600.500-.700 1.600 1.500 2.200-2.400 2.400-2.200-1.500-1.600.700-.500 2.600h-3.400l-.500-2.600-1.600-.700-2.200 1.500-2.400-2.400 1.500-2.200-.700-1.600L2 13.700v-3.400l2.600-.500.700-1.600-1.500-2.200 2.4-2.400 2.200 1.500 1.600-.700zM12 8.600a3.400 3.400 0 100 6.800 3.400 3.4 0 000-6.8z"/>',
    family: '<circle cx="8" cy="7.5" r="3.6" fill="currentColor"/><path d="M1.8 20c0-4.4 2.7-7 6.2-7s6.200 2.600 6.200 7z" fill="currentColor"/><circle cx="17" cy="11" r="2.7" fill="currentColor"/><path d="M12.600 20c.3-3.3 2-5.2 4.4-5.2s4.700 2 4.700 5.200z" fill="currentColor"/>',
    play: '<path d="M7 4.5l13 7.5-13 7.500z" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
    map: '<path d="M3.500 6.5L9 4l6 2.5L20.5 4v13.500L15 20l-6-2.500L3.500 20z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 4v13.5M15 6.5V20" stroke="currentColor" stroke-width="2.2"/>',
    book: '<path d="M4 4.500c3-1.300 5.800-1 8 .800 2.200-1.800 5-2.100 8-.800V19c-3-1.200-5.800-.900-8 .800-2.200-1.7-5-2-8-.800z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 5.500v14" stroke="currentColor" stroke-width="2.2"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>'
  };
  ART.icon = n => `<svg class="ic-svg ic-${n}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ---------- Stars ---------- */
  ART.star = on => `<svg class="star${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 5.8 6.300.900-4.600 4.400 1.100 6.300L12 17l-5.600 3 1.100-6.3-4.600-4.4 6.300-.9z" fill="${on ? '#ffc933' : '#e6e0f2'}" stroke="${on ? '#e79a00' : '#cfc6e4'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  ART.stars = n => [0, 1, 2].map(i => ART.star(i < n)).join('');

  /* ---------- Rewards for the sticker book (pictures come from the 3D emoji set) ---------- */
  ART.STICKERS = ['🦁', '🐘', '🦒', '🐵', '🐰', '🐻', '🐸', '🦋', '🐝', '🐢', '🐟', '🦆', '🚀', '🚂', '🚁', '⛵', '🍓', '🍉', '🎈', '🎂', '🧸', '🪁', '🌻', '🏆'];

  /* ---------- Put the drawings on the fixed buttons of the page ---------- */
  ART.dressButtons = function () {
    const set = (sel, html, keep) => { const el = document.querySelector(sel); if (!el) return; el.innerHTML = html + (keep ? '<i class="fill"></i>' : ''); };
    set('#home', ART.icon('home'));
    set('#menuBack', ART.icon('back'));
    set('#tipBtn', ART.icon('family'));
    set('#gear', ART.icon('gear'), true);
    set('#mbadge', ART.icon('family'), true);
  };
})();
