/* Little Play English: all the app's own drawings (SVG made in code): the mascot Bubi, the scenery of each level,
   the button icons and the reward stars. Nothing here is downloaded. */
(function () {
  'use strict';
  const ART = BE.ART = {};
  /* ---------- Two colour sets, taken from the reference palettes ----------
     lemon  : teal pool and lemons  (#0E6973 #118C8C #BAD9CE #F2BB16 #BF820F)
     sunset : surfboards on a beach (#BF0034 #E84E5E #F97958 #FB973B #68AF9B #199181)
     meadow : crayon-felt farm picture given by the owner on 2026-12-21 (cream paper, lime grass, teal and blue hills, orange and pink) */
  const PALETTES = ART.PALETTES = {
    lemon: { name: 'Lemon pool', vi: 'Hồ chanh',
      ink: '#0a4a52', line: '#8fc4b8', shade: '#e4f3ee', feet: '#f2bb16', cheek: '#f7a58f', dot: '#f2bb16', star: '#f2bb16', starLine: '#bf820f', starOff: '#dcebe6',
      tints: ['#bad9ce', '#fbe08a', '#a3d3cf', '#f6d264', '#d3e9e2', '#ffeab5'], confetti: ['#0e6973', '#118c8c', '#bad9ce', '#f2bb16', '#bf820f', '#ffffff'] },
    sunset: { name: 'Sunset surf', vi: 'Hoàng hôn biển',
      ink: '#14524a', line: '#f6ab93', shade: '#fff0e8', feet: '#fb973b', cheek: '#f97958', dot: '#199181', star: '#fb973b', starLine: '#bf5a10', starOff: '#f6ded2',
      tints: ['#ffc4b2', '#ffd29b', '#bfe0d6', '#ffb6bf', '#ffe2c0', '#a7d4c9'], confetti: ['#bf0034', '#e84e5e', '#f97958', '#fb973b', '#68af9b', '#199181'] },
    meadow: { name: 'Meadow farm', vi: 'Đồng cỏ nông trại',
      ink: '#3d3a2a', line: '#b9d77a', shade: '#f6f8e2', feet: '#f2863c', cheek: '#f4a3b3', dot: '#2a9d9a', star: '#f6b63c', starLine: '#c07a12', starOff: '#efe6cc',
      tints: ['#d9edb2', '#ffdcae', '#c3e6df', '#ffcbd5', '#fff0b8', '#d2e5f3'], confetti: ['#f2863c', '#2a9d9a', '#a9d630', '#f4a3b3', '#e8452c', '#86b8d8'] }
  };
  let pal = PALETTES.lemon;
  ART.setPalette = key => {
    pal = PALETTES[key] || PALETTES.lemon;
    document.documentElement.dataset.pal = PALETTES[key] ? key : 'lemon';
    BE.CONFETTI = pal.confetti;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = PALETTES[key] === PALETTES.sunset ? '#fb973b' : PALETTES[key] === PALETTES.meadow ? '#a9d630' : '#118c8c';
  };
  ART.tint = i => pal.tints[i % pal.tints.length];
  ART.pal = () => pal;

  /* ---------- Bubi, the talking bubble (the same face as the app icon). Moods: '', 'wave', 'cheer', 'sleep' ---------- */
  let uid = 0;
  // the scenery pieces of canh.js have two colour slots
  // a darker colour of the same family: the soft outline of a drawn piece (same rule as art-src/ve-vien.mjs)
  const shade = ART.shade = (hex, k = .72) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), w = [14, 4, -6]; return '#' + v.map((c, i) => Math.max(0, Math.min(255, Math.round(c * k + w[i] * (1 - k) * 2))).toString(16).padStart(2, '0')).join(''); };
  const paint = ART.paint = (name, a, b) => BE.CANH[name].split('#0000a1').join(a).split('#0000b2').join(b || a).split('#0000c1').join(shade(a)).split('#0000c2').join(shade(b || a));
  // the crayon-felt filter used by the drawn pieces is defined once for the whole page
  const ensureFelt = () => { if (!document.getElementById('feltS')) document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${BE.FELT}</defs></svg>`); };
  ART.bubi = function (mood, cls) {
    const id = 'bb' + (++uid);
    const sleeping = mood === 'sleep';
    const eyes = sleeping
      ? `<path d="M62 92q11 11 22 0M116 92q11 11 22 0" fill="none" stroke="${pal.ink}" stroke-width="6" stroke-linecap="round"/>`
      : `<g class="bubi-eyes"><circle cx="73" cy="90" r="10.5" fill="${pal.ink}"/><circle cx="127" cy="90" r="10.5" fill="${pal.ink}"/><circle cx="77" cy="86" r="3.6" fill="#fff"/><circle cx="131" cy="86" r="3.6" fill="#fff"/></g>`;
    const up = mood === 'cheer';
    const armL = up ? 'M28 112q-18-14-14-38' : 'M26 122q-18 6-16 24';
    const armR = up || mood === 'wave' ? 'M172 112q20-14 15-40' : 'M174 122q18 6 16 24';
    const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="${pal.line}" stroke-width="4"/>`;
    return `<svg class="bubi ${mood || ''} ${cls || ''}" viewBox="0 0 200 200" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${pal.shade}"/></linearGradient></defs>
      <ellipse cx="100" cy="188" rx="62" ry="9" fill="#000" opacity=".12"/>
      <g class="bubi-body">
        <ellipse cx="74" cy="170" rx="17" ry="11" fill="${pal.feet}"/><ellipse cx="126" cy="170" rx="17" ry="11" fill="${pal.feet}"/>
        <g class="bubi-arm-l"><path d="${armL}" fill="none" stroke="${pal.line}" stroke-width="9" stroke-linecap="round"/>${hand(up ? 14 : 10, up ? 74 : 146)}</g>
        <g class="bubi-arm-r"><path d="${armR}" fill="none" stroke="${pal.line}" stroke-width="9" stroke-linecap="round"/>${hand(up || mood === 'wave' ? 187 : 190, up || mood === 'wave' ? 72 : 146)}</g>
        <path d="M100 30c47 0 79 25 79 70 0 44-32 68-79 68-10 0-20-1-28-4l-34 15c-5 2-9-2-7-7l8-25c-12-12-18-28-18-47 0-45 32-70 79-70z" fill="url(#${id})" stroke="${pal.line}" stroke-width="5" stroke-linejoin="round"/>
        <ellipse cx="55" cy="112" rx="13" ry="9" fill="${pal.cheek}" opacity=".85"/><ellipse cx="145" cy="112" rx="13" ry="9" fill="${pal.cheek}" opacity=".85"/>
        ${eyes}
        ${sleeping ? `<circle cx="100" cy="120" r="8" fill="${pal.ink}"/>` : `<path class="bubi-smile" d="M76 110q24 34 48 0z" fill="${pal.ink}" stroke="${pal.ink}" stroke-width="5" stroke-linejoin="round"/>
        <g class="bubi-talk"><ellipse cx="100" cy="123" rx="21" ry="19" fill="${pal.ink}"/><ellipse cx="100" cy="133" rx="12" ry="7" fill="#ff7b8a"/></g>`}
        <g class="bubi-dot"><path d="M146 44q6-14 12-18" fill="none" stroke="${pal.line}" stroke-width="5" stroke-linecap="round"/><circle cx="163" cy="22" r="13" fill="${pal.dot}" stroke="#fff" stroke-width="4"/></g>
      </g>
      ${sleeping ? `<g class="bubi-z" fill="#fff" font-family="inherit" font-weight="900"><text x="150" y="70" font-size="22">z</text><text x="168" y="48" font-size="30">z</text></g>` : ''}
    </svg>`;
  };

  /* ---------- Scenery. Each theme has a sky (CSS gradient) and a drawing along the bottom (SVG) ---------- */
  // an ink line along the top of the hills and the water
  const INK = 'stroke="#123f39" stroke-width="2.5" stroke-opacity=".5"';
  const lemon = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${s || 1})"><ellipse rx="34" ry="25" fill="#f2bb16" ${INK}/><circle cx="33" cy="0" r="7" fill="#f2bb16"/><circle cx="-33" cy="0" r="6" fill="#bf820f"/><ellipse cx="-4" cy="8" rx="24" ry="13" fill="#bf820f" opacity=".22"/><ellipse cx="-10" cy="-10" rx="12" ry="6" fill="#fff3b0" opacity=".85"/></g>`;
  const leaf = (x, y, s, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C20-24 62-24 84 0C62 24 20 24 0 0Z" fill="${c || '#4c7f45'}"/><path d="M4 0H76" stroke="#bfd88a" stroke-width="2.5" opacity=".55"/></g>`;
  const sprig = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${s || 1})">${leaf(0, 0, 1.2, -34)}${leaf(6, 4, 1, 4, '#3d6b38')}${leaf(0, 6, 1.1, 42, '#5b9150')}${leaf(-6, -2, .9, -78, '#3d6b38')}${lemon(24, 52, .95, 22)}${lemon(-28, 36, .75, -30)}</g>`;
  const board = (x, y, s, r, c, stripe) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${paint('board', c, stripe || '#0e6973')}</g>`;
  const tree = (x, y, s, c, fruit) => `<g transform="translate(${x} ${y}) scale(${s})">${BE.CANH.trunk}${paint('crown', c)}${fruit ? paint('fruit', c, fruit) : ''}</g>`;
  const house = (x, y, s, wall, roof) => `<g transform="translate(${x} ${y}) scale(${s})">${paint('house', wall, roof)}</g>`;
  const stars = () => `<g fill="#ffe27a">${[[90, 30], [210, 75], [330, 20], [470, 60], [600, 15], [730, 55], [860, 28], [1000, 70], [1120, 25], [540, 110], [780, 120]].map((p, i) => `<path class="twinkle" style="animation-delay:${i * -0.37}s" d="M${p[0]} ${p[1] - 9}l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6z"/>`).join('')}</g>`;

  const hills = (h, extra) => `<path d="M0 170C150 100 300 110 450 160S750 215 900 140S1100 100 1200 130V320H0z" fill="${h[0]}" ${INK}/><path d="M0 225C200 165 360 190 520 225S860 245 1000 205S1150 190 1200 200V320H0z" fill="${h[1]}" ${INK}/>${extra || ''}<path d="M0 292C220 258 420 272 620 292S1000 296 1200 266V320H0z" fill="${h[2]}" ${INK}/>`;
  const seaAndSand = (c, extra) => `<path d="M0 150Q150 132 300 150T600 150T900 150T1200 150V320H0z" fill="${c[0]}" ${INK}/><path d="M0 178Q150 164 300 178T600 178T900 178T1200 178V320H0z" fill="${c[1]}" ${INK}/><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"><path d="M90 200q26-10 52 0M410 193q26-10 52 0M720 204q26-10 52 0M1010 196q26-10 52 0"/></g><path d="M0 236C200 214 420 252 640 234S1000 214 1200 232V320H0z" fill="#fff" opacity=".75"/><path d="M0 246C200 226 420 262 640 244S1000 226 1200 242V320H0z" fill="${c[2]}" ${INK}/>${extra || ''}`;

  const DECO = {
    lemontrees: h => hills(h, tree(120, 190, 1.35, '#199181', '#f2bb16') + tree(1075, 200, 1.1, '#118c8c', '#f2bb16') + tree(1150, 218, .75, '#199181', '#f2bb16') + lemon(330, 272, .55, -14) + lemon(392, 284, .45, 20) + lemon(820, 270, .5, 10)),
    pool: () => '',
    garden: h => hills(h, house(130, 215, 1.2, '#fff6e4', '#bf820f') + house(252, 236, .85, '#bad9ce', '#118c8c') + house(965, 222, 1.05, '#fbe08a', '#0e6973') + house(1075, 206, 1.3, '#fff6e4', '#199181') + tree(390, 232, .7, '#199181', '#f2bb16') + tree(840, 232, .75, '#118c8c', '#f2bb16')),
    night: h => stars() + hills(h, tree(110, 200, 1.1, '#0b4d55') + tree(1090, 195, 1.25, '#0e5a63') + house(262, 236, .9, '#2f8088', '#0b4d55')),
    grove: h => hills(h, tree(120, 195, 1.25, '#4c7f45', '#f2bb16') + tree(235, 228, .8, '#5b9150', '#f2bb16') + tree(930, 205, 1.1, '#4c7f45', '#f2bb16') + tree(1075, 190, 1.3, '#3d6b38', '#f2bb16') + sprig(600, 292, .6, -90)),
    beach: c => seaAndSand(c, '<g fill="#bf820f" opacity=".35"><circle cx="330" cy="292" r="4"/><circle cx="470" cy="306" r="3"/><circle cx="760" cy="288" r="4"/><circle cx="880" cy="304" r="3"/></g>'),
    sunsethills: h => hills(h, tree(120, 195, 1.2, '#199181') + tree(215, 232, .7, '#68af9b') + tree(1085, 195, 1.15, '#199181') + house(930, 232, .85, '#ffd29b', '#bf0034')),
    sunsettown: h => hills(h, house(130, 215, 1.2, '#ffe2c0', '#e84e5e') + house(252, 236, .85, '#ffc4b2', '#199181') + house(965, 222, 1.05, '#bfe0d6', '#bf0034') + house(1075, 206, 1.3, '#ffd29b', '#f97958') + tree(390, 232, .7, '#199181') + tree(840, 232, .75, '#68af9b')),
    sunsetnight: h => stars() + hills(h, tree(110, 200, 1.1, '#0f4a45') + tree(1090, 195, 1.25, '#12554e') + house(262, 236, .9, '#8a3a52', '#5c2238'))
  };

  /* ---------- Meadow farm (crayon felt): cream sky, teal and blue hills, lime grass, orange trees, a barn and a fence ---------- */
  const ft = x => `<g filter="url(#feltS)">${x}</g>`;
  const mp = (d, c) => `<path d="${d}" fill="${c}" stroke="${shade(c)}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const tuft = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0Q-10-13-14-20Q-5-13-2 0ZM-2 0Q-3-18 1-27Q6-16 3 0ZM3 0Q6-13 14-19Q9-9 9 0Z" fill="${c || '#6fae22'}"/></g>`;
  const poppy = (x, y, s, c) => ft(`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V40" stroke="#4e9a3c" stroke-width="3.4" stroke-linecap="round"/><path d="M0 26Q-14 22-17 11Q-6 11 0 24Z" fill="#5dac47"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-10" rx="8.5" ry="11.5" fill="${c || '#f2733a'}" stroke="#d9561f" stroke-width="1.4" transform="rotate(${a})"/>`).join('')}<circle r="5.4" fill="#e04a1c"/><circle r="2.3" fill="#4a2f2a"/></g>`);
  const daisy = (x, y, s) => ft(`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V34" stroke="#4e9a3c" stroke-width="3" stroke-linecap="round"/>${Array.from({ length: 8 }, (_, i) => `<ellipse cx="0" cy="-9" rx="4.2" ry="8.5" fill="#fff" stroke="#d8cfa8" stroke-width="1.2" transform="rotate(${i * 45})"/>`).join('')}<circle r="5" fill="#f6c445" stroke="#d99a1c" stroke-width="1.2"/></g>`);
  const fence = (x, y, s, n) => ft(`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-26" width="${n * 26 + 12}" height="6" rx="2.5" fill="#d6a15a" stroke="#b07a38" stroke-width="1.4"/><rect x="-2" y="-11" width="${n * 26 + 12}" height="6" rx="2.5" fill="#d6a15a" stroke="#b07a38" stroke-width="1.4"/>${Array.from({ length: n + 1 }, (_, i) => `<path d="M${i * 26} 6V-38Q${i * 26 + 5} -45 ${i * 26 + 10} -38V6Z" fill="#e2b06a" stroke="#b9843c" stroke-width="1.8"/>`).join('')}</g>`);
  // The meadow is drawn far wider than the 1200-unit picture and is fitted by height, so on a wide window the hills simply go on
  // (nothing is cropped or stretched). Pieces left and right of the centre are placed by a fixed pattern, so a scene always looks the same.
  const X0 = -1800, X1 = 3000;
  const bumps = (color, base, P, lo, hi, x0, k) => {
    let d = `M${x0} 340L${x0} ${base}`;
    for (let i = 0, x = x0; x < X1 + P; i++, x += P) { const a = lo + (hi - lo) * (((i + k) * 37) % 11) / 10; d += `C${x + P * .28} ${base - a * 1.35} ${x + P * .72} ${base - a * 1.35} ${x + P} ${base}`; }
    return mp(d + 'V340Z', color);
  };
  const mhills = h => ft(bumps(h[1], 222, 1000, 45, 115, -1900, 2) + bumps(h[0], 238, 800, 35, 95, -1700, 5));
  const meadowGrass = (c, patch) => ft(bumps(c, 252, 1200, 8, 26, -1800, 3) + range(-1700, X1, 560).map((x, i) => `<ellipse cx="${x + (i * 97) % 200}" cy="${282 + (i * 53) % 26}" rx="${150 + (i * 41) % 90}" ry="${14 + (i * 7) % 8}" fill="${patch}" opacity=".5"/>`).join(''));
  const range = (a, b, st) => Array.from({ length: Math.ceil((b - a) / st) }, (_, i) => a + i * st);
  const inHero = x => x > -60 && x < 1260;
  const MEAD = ['#8fcdbb', '#8dbbe0', '#a9d630'];
  const mbarn = (x, y, s) => ft(`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 -4V-58L0 -82L46 -58V-4Z" fill="#ee7a3a" stroke="#c4521f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-54 -54L0 -90L54 -54L50 -48L0 -80L-50 -48Z" fill="#c24a2a" stroke="#963515" stroke-width="2"/><rect x="-20" y="-40" width="40" height="36" rx="3" fill="#fff1d2" stroke="#c4521f" stroke-width="2"/><path d="M-20 -40L20 -4M20 -40L-20 -4" stroke="#ee7a3a" stroke-width="3.2"/><rect x="-9" y="-70" width="18" height="12" rx="2" fill="#fff1d2" stroke="#c4521f" stroke-width="1.8"/></g>`);
  // flowers, tufts and now and then a fence or a tree, all across the wide meadow
  const scatter = (o) => {
    const out = [];
    range(X0, X1, 130).forEach((x0, i) => {
      const x = x0 + (i * 47) % 90, r = (i * 7 + 3) % 10;
      if (r < 3) out.push(poppy(x, 268 + (i * 13) % 30, .85 + (i % 3) * .12));
      else if (r < 5) out.push(daisy(x, 285 + (i * 11) % 28, .7 + (i % 2) * .15));
      else if (r < 8) out.push(ft(tuft(x, 290 + (i * 17) % 28, .9 + (i % 3) * .15, o.tuft)));
    });
    range(X0 + 200, X1, 620).forEach((x, i) => { if (!inHero(x)) out.push(i % 2 ? fence(x, 266 + (i * 5) % 8, .85, 3 + i % 4) : tree(x, 236 + (i * 9) % 14, .95 + (i % 3) * .15, o.leaf, i % 3 ? o.fruit : ''));  });
    return out.join('');
  };
  const meadowScene = (h, hero, o) => mhills(h) + meadowGrass(o.grass, o.patch) + scatter(o) + hero;
  const L1 = { grass: '#a9d630', patch: '#bfe35c', tuft: '#7cb82a', leaf: '#66b84a', fruit: '#f58a2d' };
  Object.assign(DECO, {
    meadowhome: () => meadowScene(MEAD, mbarn(110, 238, 1.15) + tree(235, 232, 1, '#66b84a', '#f58a2d') + tree(1075, 222, 1.45, '#5fb54a') + fence(930, 262, .9, 7) + fence(280, 268, .75, 4), L1),
    meadowfield: () => meadowScene(['#9ed4c4', '#9cc8e6'], tree(150, 238, 1.2, '#66b84a', '#f58a2d') + tree(1040, 232, 1.1, '#5fb54a', '#f58a2d') + tree(1130, 246, .8, '#72c04e'), L1),
    meadowfarm: () => meadowScene(['#8fcdbb', '#8dbbe0'], mbarn(980, 236, 1.2) + tree(160, 236, 1.1, '#66b84a', '#f58a2d') + fence(60, 270, .8, 5) + fence(720, 272, .8, 3), L1),
    meadowdusk: () => meadowScene(['#c9b98a', '#a8b98f'], tree(130, 238, 1.2, '#7fb04a', '#f2863c') + tree(235, 250, .8, '#8cbc50', '#f2863c') + tree(1060, 232, 1.3, '#7fb04a', '#f2863c') + tree(1150, 248, .8, '#8cbc50'), { grass: '#a6c93e', patch: '#c4dd68', tuft: '#6f9c26', leaf: '#7fb04a', fruit: '#f2863c' }),
    meadownight: () => meadowScene(['#2f6a66', '#2c5a78'], tree(120, 232, 1.2, '#2f7a52') + tree(1080, 226, 1.3, '#2a6f4c') + mbarn(900, 244, .9), { grass: '#3f8f4e', patch: '#4aa05a', tuft: '#2f7a3e', leaf: '#2f7a52', fruit: '' })
  });

  const SETS = {
    lemon: {
      home: { sky: 'linear-gradient(165deg, #0e6973 0%, #118c8c 45%, #2aa7a2 100%)', deco: 'pool', water: true, dark: true },
      1: { sky: 'linear-gradient(#9fd0c4 0%, #cfe8df 55%, #fff6dc 100%)', deco: 'lemontrees', h: ['#a9d4bd', '#68af9b', '#199181'], sun: true, clouds: true },
      2: { sky: 'linear-gradient(165deg, #118c8c 0%, #34aca6 55%, #7ecbc2 100%)', deco: 'pool', water: true, dark: true },
      3: { sky: 'linear-gradient(#bad9ce 0%, #e3f1ea 55%, #fff6e4 100%)', deco: 'garden', h: ['#cfe3c4', '#9cc9a5', '#68af9b'], sun: true, clouds: true },
      4: { sky: 'linear-gradient(#083f47 0%, #0e6973 55%, #3f9b95 100%)', deco: 'night', h: ['#12767c', '#0e6168', '#0a4a52'], dark: true },
      5: { sky: 'linear-gradient(#f2bb16 0%, #f8d877 50%, #fff4cf 100%)', deco: 'grove', h: ['#c9c76a', '#8fae55', '#118c8c'], sun: true, clouds: true }
    },
    meadow: {
      home: { sky: 'linear-gradient(#f6e3b6 0%, #faebc8 45%, #fdf3da 100%)', deco: 'meadowhome', sun: true, clouds: true },
      1: { sky: 'linear-gradient(#d5ecef 0%, #ecf3de 55%, #fdf1cf 100%)', deco: 'meadowfield', sun: true, clouds: true },
      2: { sky: 'linear-gradient(#f6e3b6 0%, #faebc8 55%, #fdf3da 100%)', deco: 'meadowfarm', sun: true, clouds: true },
      3: { sky: 'linear-gradient(#ffdcb5 0%, #fdeacb 55%, #fff4da 100%)', deco: 'meadowdusk', sun: true, clouds: true },
      4: { sky: 'linear-gradient(#1f3b4d 0%, #2d5a63 55%, #4f8b7e 100%)', deco: 'meadownight', dark: true },
      5: { sky: 'linear-gradient(#f8d27a 0%, #fbe3a0 50%, #fff3cf 100%)', deco: 'meadowdusk', sun: true, clouds: true }
    },
    sunset: {
      home: { sky: 'linear-gradient(#2f9e92 0%, #8fc9b6 15%, #ffd2a8 32%, #fb9a6b 52%, #f97958 62%, #fb973b 76%, #ffd89a 100%)', deco: 'beach', sea: ['#199181', '#14796c', '#f3c999'], sun: true, clouds: true },
      1: { sky: 'linear-gradient(#ffd3c2 0%, #ffe6d3 55%, #fff6e4 100%)', deco: 'sunsethills', h: ['#a8d6c4', '#68af9b', '#199181'], sun: true, clouds: true },
      2: { sky: 'linear-gradient(#9fd3c7 0%, #d8ecdf 55%, #fff1d4 100%)', deco: 'beach', sea: ['#68af9b', '#199181', '#f6d3a4'], sun: true, clouds: true },
      3: { sky: 'linear-gradient(#f97958 0%, #fda27c 45%, #ffe0bd 100%)', deco: 'sunsettown', h: ['#f3b98f', '#68af9b', '#199181'], sun: true, clouds: true },
      4: { sky: 'linear-gradient(#0f3f45 0%, #5d2c4a 55%, #e84e5e 100%)', deco: 'sunsetnight', h: ['#7c2f4c', '#5a2440', '#3d1a33'], dark: true },
      5: { sky: 'linear-gradient(#e84e5e 0%, #f97958 40%, #fb973b 70%, #ffd89a 100%)', deco: 'beach', sea: ['#199181', '#14796c', '#f3c999'], sun: true, clouds: true }
    }
  };
  const ripples = () => `<svg class="ripples" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#d9fff7" stroke-width="3" stroke-linecap="round" opacity=".34">
    <path d="M30 70q30-22 62 0t58 6q26-16 52-2M44 96q22 14 46 2M300 34q34-20 66 2t62 0M330 62q20 16 44 6M470 150q24-18 52-4t54-2M80 230q32-20 62 2t66-2q24-14 48 2M110 258q22 14 48 0M390 290q30-22 60 0t62 2M420 320q22 14 46 2M20 400q28-20 58 0t60 2M240 440q34-22 68 0t64 0q22-14 44 0M270 470q22 16 50 2M450 520q28-20 58 0t60 0M60 540q30-20 60 2t58-4"/></g></svg>`;
  // things floating at the edges are placed one by one, so a tall phone does not crop them away
  const piece = (cls, box, inner) => `<svg class="deco ${cls}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  function floating(t) {
    if (t.deco === 'pool') return piece('sprig-tl', '-80 -85 200 175', sprig(0, 0, 1, 12)) + piece('lm1', '-45 -35 90 70', lemon(0, 0, 1, -24)) + piece('lm2', '-45 -35 90 70', lemon(0, 0, 1, 18))
      + piece('lm3', '-45 -35 90 70', lemon(0, 0, 1, 40)) + piece('sprig-bl', '-80 -85 200 175', sprig(0, 0, 1, -14)) + piece('sprig-br', '-80 -85 200 175', sprig(0, 0, 1, 176));
    if (t.deco === 'beach') return piece('boards-l', '-45 -160 180 285', board(0, 0, 1, -9, '#e84e5e', '#bf0034') + board(82, 16, .9, 7, '#fb973b'))
      + piece('boards-r', '-45 -160 180 285', board(0, 14, .92, -6, '#199181', '#fff') + board(84, 0, 1.05, 9, '#f97958', '#bf0034'));
    return '';
  }
  function ground(t, calm) {
    ensureFelt();
    const body = t.deco === 'beach' ? DECO.beach(t.sea) : DECO[t.deco](t.h);
    // behind a game the meadow is a lower strip that still shows the whole top of the hills
    const meadow = pal === PALETTES.meadow;
    return `<svg class="ground" viewBox="${meadow ? '0 90 1200 235' : '0 0 1200 320'}" preserveAspectRatio="${meadow ? 'xMidYMax meet' : 'xMidYMax slice'}" aria-hidden="true">${body}</svg>`
      + (meadow && t.deco === 'meadownight' ? `<svg class="skystars" viewBox="0 0 1200 160" preserveAspectRatio="xMidYMin slice" aria-hidden="true" style="position:absolute;left:0;top:0;width:100%;height:50%">${stars()}</svg>` : '');
  }
  const cloud = (cls) => `<svg class="cloud ${cls}" viewBox="0 0 120 60" aria-hidden="true">${BE.CANH.cloud}</svg>`;
  // the backdrop element for a theme; calm = quieter version behind a game
  ART.scene = function (key, calm) {
    const set = SETS[document.documentElement.dataset.pal] || SETS.lemon;
    const t = set[key] || set.home;
    const d = document.createElement('div'); d.className = 'scene' + (calm ? ' calm' : '') + (t.dark ? ' dark' : '') + (t.water ? ' water' : '');
    d.style.background = t.sky;
    d.innerHTML = (t.water ? ripples() : `<svg class="${t.sun ? 'sun' : 'moonlight'}" viewBox="-2 -2 104 104" aria-hidden="true">${BE.CANH[t.sun ? 'sun' : 'moon']}</svg>`) + (t.clouds ? cloud('c1') + cloud('c2') + cloud('c3') : '') + ground(t, calm) + floating(t);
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
    smile: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="8.8" cy="10" r="1.5" fill="currentColor"/><circle cx="15.2" cy="10" r="1.5" fill="currentColor"/><path d="M8 14.5q4 4 8 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    camera: '<path d="M4 8h3.2l1.6-2.6h6.4L16.8 8H20a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" fill="currentColor"/><circle cx="12" cy="13.2" r="3.4" fill="#fff"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>'
  };
  ART.icon = n => `<svg class="ic-svg ic-${n}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ---------- Stars ---------- */
  ART.star = on => `<svg class="star${on ? ' on' : ''}" viewBox="0 0 100 100" aria-hidden="true">${paint('star', on ? pal.star : pal.starOff)}</svg>`;
  ART.stars = n => [0, 1, 2].map(i => ART.star(i < n)).join('');

  /* ---------- Rewards for the sticker book (their pictures are the drawings in img/, looked up by emoji) ---------- */
  ART.STICKERS = ['🦁', '🐘', '🦒', '🐵', '🐰', '🐻', '🐸', '🦋', '🐝', '🐢', '🐟', '🦆', '🚀', '🚂', '🚁', '⛵', '🍓', '🍉', '🎈', '🎂', '🧸', '🪁', '🌻', '🚌'];

  /* ---------- Put the drawings on the fixed buttons of the page ---------- */
  ART.dressButtons = function () {
    const set = (sel, html, keep) => { const el = document.querySelector(sel); if (!el) return; el.innerHTML = html + (keep ? '<i class="fill"></i>' : ''); };
    set('#home', ART.icon('home'));
    set('#menuBack', ART.icon('back'));
    set('#tipBtn', ART.icon('family'));
    set('#gear', ART.icon('gear'), true);
    set('#mbadge', ART.icon('family'), true);
    set('#photoBtn', ART.icon('camera'), true);
  };
})();
