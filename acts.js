/* Little Play English: Bubi doing everyday things, one drawing per verb (SVG made in code, 200 x 200).
   BE.ART.act('brush') returns the picture. Parts that move have a class: a-scrub, a-bob, a-rise, a-swing, a-hop. */
(function () {
  'use strict';
  const ART = BE.ART;
  const CORAL = '#e84e5e', ORANGE = '#fb973b', TEAL = '#199181', SAGE = '#68af9b', YELLOW = '#f2bb16', WOOD = '#b0763f', WATER = '#74c7e8', WHITE = '#fff';
  let ink = '#14524a', line = '#f6ab93', shade = '#fff0e8', cheek = '#f97958', foot = '#fb973b';

  /* ---------- the little actor ---------- */
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${WHITE}" stroke="${line}" stroke-width="3.5"/>`;
  const arm = (side, x, y) => `<path d="M${side < 0 ? 52 : 148} 100Q${(x + (side < 0 ? 52 : 148)) / 2 + side * 6} ${(y + 100) / 2 + 8} ${x} ${y}" fill="none" stroke="${line}" stroke-width="7" stroke-linecap="round"/>${hand(x, y)}`;
  function face(eyes, mouth, dy) {
    const e = eyes === 'closed'
      ? `<path d="M72 80q9 9 18 0M110 80q9 9 18 0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`
      : eyes === 'happy'
        ? `<path d="M72 83q9-11 18 0M110 83q9-11 18 0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`
        : `<g><circle cx="81" cy="${79 + (dy || 0)}" r="7.5" fill="${ink}"/><circle cx="119" cy="${79 + (dy || 0)}" r="7.5" fill="${ink}"/><circle cx="84" cy="${76 + (dy || 0)}" r="2.6" fill="#fff"/><circle cx="122" cy="${76 + (dy || 0)}" r="2.6" fill="#fff"/></g>`;
    const m = mouth === 'open' ? `<ellipse cx="100" cy="104" rx="12" ry="11" fill="${ink}"/><ellipse cx="100" cy="109" rx="7" ry="4" fill="#ff7b8a"/>`
      : mouth === 'o' ? `<circle cx="100" cy="103" r="8" fill="${ink}"/>`
        : mouth === 'teeth' ? `<path d="M82 96h36q-3 22-18 22t-18-22z" fill="${ink}"/><path d="M85 97h30v7q-15 3-30 0z" fill="#fff"/><path d="M93 97v8M100 97v9M107 97v8" stroke="${line}" stroke-width="1.5"/>`
          : mouth === 'small' ? `<path d="M90 102q10 8 20 0" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`
            : `<path d="M86 98q14 20 28 0z" fill="${ink}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>`;
    return `<ellipse cx="68" cy="94" rx="9" ry="6" fill="${cheek}" opacity=".6"/><ellipse cx="132" cy="94" rx="9" ry="6" fill="${cheek}" opacity=".6"/>${e}${m}`;
  }
  function actor(o) {
    o = o || {};
    const feet = o.feet === false ? '' : (o.feet || [[82, 150], [118, 150]]).map(f => `<ellipse cx="${f[0]}" cy="${f[1]}" rx="12" ry="8" fill="${foot}"/>`).join('');
    const body = `<path transform="translate(32 18) scale(.68)" d="M100 30c47 0 79 25 79 70 0 44-32 68-79 68-10 0-20-1-28-4l-34 15c-5 2-9-2-7-7l8-25c-12-12-18-28-18-47 0-45 32-70 79-70z" fill="url(#actg)" stroke="${line}" stroke-width="6.5" stroke-linejoin="round"/>`;
    const dot = o.dot === false ? '' : `<path d="M130 48q5-11 10-14" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round"/><circle cx="143" cy="31" r="9" fill="${TEAL}" stroke="#fff" stroke-width="3"/>`;
    const l = o.l === null ? '' : arm(-1, ...(o.l || [34, 128]));
    const r = o.r === null ? '' : arm(1, ...(o.r || [166, 128]));
    return feet + body + dot + face(o.eyes, o.mouth, o.look) + (o.wear || '') + (o.armsUnder ? '' : l + r);
  }
  /* ---------- props ---------- */
  const floor = `<ellipse cx="100" cy="164" rx="70" ry="7" fill="#000" opacity=".1"/>`;
  const bubble = (x, y, r, d) => `<g class="a-rise" style="animation-delay:${d || 0}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#eafaff" stroke="${WATER}" stroke-width="2.5"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#fff"/></g>`;
  const drop = (x, y, d) => `<path class="a-bob" style="animation-delay:${d || 0}s" d="M${x} ${y}q7 10 0 14t0-14z" fill="${WATER}"/>`;
  const note = (x, y, c, d) => `<g class="a-bob" style="animation-delay:${d || 0}s" fill="${c}"><ellipse cx="${x}" cy="${y}" rx="7" ry="5.5"/><path d="M${x + 6} ${y}v-24l12-4v6l-9 3v19z"/></g>`;
  const zz = `<g class="a-bob" fill="${ink}" font-family="inherit" font-weight="900"><text x="152" y="66" font-size="17">z</text><text x="165" y="49" font-size="23">z</text><text x="179" y="29" font-size="28">z</text></g>`;
  const moon = (x, y) => `<path d="M${x} ${y - 17}a17 17 0 1 0 15 25 14 14 0 0 1-15-25z" fill="${YELLOW}"/>`;
  const sun = (x, y) => `<g class="a-bob"><circle cx="${x}" cy="${y}" r="13" fill="${YELLOW}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M${x + Math.cos(a * Math.PI / 180) * 17} ${y + Math.sin(a * Math.PI / 180) * 17}L${x + Math.cos(a * Math.PI / 180) * 23} ${y + Math.sin(a * Math.PI / 180) * 23}" stroke="${YELLOW}" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>`;
  const speed = (x, y) => `<path d="M${x} ${y}h22M${x - 8} ${y + 22}h28M${x + 2} ${y + 44}h18" stroke="${SAGE}" stroke-width="5" stroke-linecap="round"/>`;
  const spark = (x, y) => `<path d="M${x} ${y - 9}v-8M${x - 11} ${y - 4}l-6-6M${x + 11} ${y - 4}l6-6" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round"/>`;
  const shirt = (fill, stripes) => `<path d="M62 112q38 14 76 0l17 12-9 15-9-5v14q-37 12-74 0v-14l-9 5-9-15z" fill="${fill}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>${stripes ? `<path d="M65 126q35 10 70 0M66 139q34 10 68 0" stroke="${stripes}" stroke-width="4" fill="none"/>` : ''}`;
  const shoe = (x, y, c, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><path d="M-17 6V-8q0-5 6-5h8q3 8 11 10 11 3 11 11v1H-14q-3 0-3-3z" fill="${c}" stroke="#fff" stroke-width="2.5"/><path d="M-17 9h36" stroke="#fff" stroke-width="3"/><path d="M-2-6l-5 5M3-2l-5 5" stroke="#fff" stroke-width="2"/></g>`;
  const brush = `<g class="a-scrub"><path d="M158 112L118 108" stroke="${TEAL}" stroke-width="8" stroke-linecap="round"/><rect x="100" y="99" width="22" height="9" rx="3" fill="#fff" stroke="${TEAL}" stroke-width="2.5"/></g>`;
  const ball = `<g class="a-hop"><circle cx="162" cy="146" r="18" fill="${CORAL}" stroke="#fff" stroke-width="3"/><path d="M146 140q16 14 33 2M162 128q-8 18 2 36" stroke="#fff" stroke-width="3" fill="none"/></g>`;
  const book = `<path d="M56 130q22-10 44 2 22-12 44-2v32q-22-9-44 2-22-11-44-2z" fill="#fff" stroke="${TEAL}" stroke-width="4" stroke-linejoin="round"/><path d="M100 132v32" stroke="${TEAL}" stroke-width="3"/><path d="M66 139q12-4 26 2M66 149q12-4 26 2M108 141q12-6 26-2M108 151q12-6 26-2" stroke="${SAGE}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const teddy = `<g transform="translate(100 138)"><circle cx="-17" cy="-24" r="9" fill="${WOOD}"/><circle cx="17" cy="-24" r="9" fill="${WOOD}"/><ellipse cx="0" cy="14" rx="22" ry="20" fill="${WOOD}"/><circle cx="0" cy="-12" r="21" fill="#c98f55"/><circle cx="-7" cy="-16" r="3" fill="${ink}"/><circle cx="7" cy="-16" r="3" fill="${ink}"/><ellipse cx="0" cy="-6" rx="9" ry="7" fill="#f3d9b6"/><circle cx="0" cy="-9" r="3" fill="${ink}"/></g>`;
  const toybox = `<rect x="130" y="132" width="52" height="32" rx="5" fill="${ORANGE}" stroke="#fff" stroke-width="3"/><path d="M130 142h52" stroke="#fff" stroke-width="3"/><rect x="136" y="118" width="17" height="17" rx="3" fill="${TEAL}"/><circle cx="166" cy="126" r="11" fill="${CORAL}"/>`;
  const sink = `<path d="M52 142h96q-6 28-48 28t-48-28z" fill="#fff" stroke="${SAGE}" stroke-width="4" stroke-linejoin="round"/><path d="M62 146h76q-7 12-38 12t-38-12z" fill="${WATER}" opacity=".75"/>`;
  const tap = `<path d="M170 142v-24q0-10-12-10h-34q-8 0-8 8v6" fill="none" stroke="#9fb8b4" stroke-width="9" stroke-linecap="round"/><path d="M116 126v14" stroke="${WATER}" stroke-width="7" stroke-linecap="round" stroke-dasharray="6 7" class="a-flow"/>`;
  const tub = `<path d="M30 126h140v8q-4 30-30 34H60q-26-4-30-34z" fill="#fff" stroke="${CORAL}" stroke-width="4" stroke-linejoin="round"/><path d="M26 126h148" stroke="${CORAL}" stroke-width="9" stroke-linecap="round"/><path d="M62 169l-7 9M138 169l7 9" stroke="${CORAL}" stroke-width="7" stroke-linecap="round"/><g transform="translate(150 114)" class="a-bob"><ellipse cx="0" cy="3" rx="13" ry="9" fill="${YELLOW}"/><circle cx="-6" cy="-8" r="8" fill="${YELLOW}"/><circle cx="-8" cy="-10" r="1.8" fill="${ink}"/><path d="M-13-7l-7 3 8 3z" fill="${ORANGE}"/></g>`;
  const bed = `<path d="M20 108v66M180 134v40" stroke="${WOOD}" stroke-width="10" stroke-linecap="round"/><rect x="22" y="146" width="158" height="18" rx="6" fill="${WOOD}"/><ellipse cx="46" cy="132" rx="24" ry="14" fill="#fff" stroke="${SAGE}" stroke-width="3"/>`;
  const blanket = `<path d="M30 126q20-14 44-6t52 0 48 6v26q0 8-8 8H38q-8 0-8-8z" fill="${TEAL}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M30 134q20-12 44-4t52 0 48 6" stroke="#fff" stroke-width="7" fill="none"/><g fill="${YELLOW}"><circle cx="62" cy="148" r="4"/><circle cx="100" cy="144" r="4"/><circle cx="138" cy="150" r="4"/></g>`;
  const bowl = `<path d="M62 142h76q-4 24-38 24t-38-24z" fill="${CORAL}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><ellipse cx="100" cy="142" rx="38" ry="6" fill="#fff3c9"/><g fill="${ORANGE}"><circle cx="86" cy="141" r="3.5"/><circle cx="100" cy="143" r="3.5"/><circle cx="114" cy="141" r="3.5"/></g><path d="M30 166h140" stroke="${WOOD}" stroke-width="7" stroke-linecap="round"/>`;
  const spoon = `<g class="a-scrub"><path d="M158 118L122 108" stroke="#8aa8a4" stroke-width="6" stroke-linecap="round"/><ellipse cx="116" cy="106" rx="9" ry="6.5" fill="#8aa8a4"/><circle cx="116" cy="103" r="3.5" fill="${ORANGE}"/></g>`;
  const glass = `<g transform="rotate(-14 100 124)"><path d="M84 112h32l-4 40H88z" fill="#fff" fill-opacity=".9" stroke="${TEAL}" stroke-width="3.5" stroke-linejoin="round"/><path d="M86 122h28l-3 27H89z" fill="#fdf8ec"/><path d="M106 144l-6-42" stroke="${CORAL}" stroke-width="5" stroke-linecap="round"/></g>`;
  const paper = `<path d="M44 136l112 4-8 34H52z" fill="#fff" stroke="${SAGE}" stroke-width="3" stroke-linejoin="round"/><circle cx="72" cy="154" r="8" fill="${YELLOW}"/><path d="M90 162q14-24 28 0z" fill="${TEAL}"/>`;
  const crayon = `<g class="a-scrub"><path d="M150 122l-26 30" stroke="${CORAL}" stroke-width="10" stroke-linecap="round"/><path d="M124 152l-8 9 12-3z" fill="${CORAL}"/></g>`;
  const bag = `<rect x="130" y="84" width="40" height="52" rx="14" fill="${CORAL}" stroke="#fff" stroke-width="3"/><rect x="140" y="106" width="24" height="18" rx="5" fill="${ORANGE}"/>`;
  const school = `<g transform="translate(28 138)"><rect x="-22" y="-26" width="44" height="52" rx="3" fill="#ffd29b"/><path d="M-27-24L0-48l27 24z" fill="${CORAL}"/><rect x="-6" y="6" width="12" height="20" rx="5" fill="${ink}"/><rect x="-17" y="-16" width="10" height="10" fill="#fff"/><rect x="7" y="-16" width="10" height="10" fill="#fff"/></g>`;
  const clock = `<g class="a-shake" transform="translate(168 146)"><circle r="17" fill="#fff" stroke="${CORAL}" stroke-width="5"/><path d="M0-9v9l6 4" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-13" cy="-16" r="6" fill="${CORAL}"/><circle cx="13" cy="-16" r="6" fill="${CORAL}"/></g>`;
  const chair = `<path d="M146 60v112M54 138v34" stroke="${WOOD}" stroke-width="9" stroke-linecap="round"/><rect x="48" y="132" width="104" height="13" rx="6" fill="${WOOD}"/>`;
  const nightcap = `<path d="M66 48q30-34 66-6l22 4-16 8q-34-18-72-6z" fill="${CORAL}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="158" cy="48" r="9" fill="#fff"/>`;

  /* ---------- one drawing per action ---------- */
  const DRAW = {
    wake: () => sun(26, 34) + floor + actor({ mouth: 'open', eyes: 'happy', l: [30, 56], r: [170, 56] }) + clock,
    face: () => actor({ eyes: 'closed', mouth: 'small', l: [66, 100], r: [134, 100] }) + sink + drop(52, 70) + drop(146, 62, .4) + drop(40, 100, .8),
    brush: () => floor + actor({ eyes: 'happy', mouth: 'teeth', r: [160, 112] }) + brush + bubble(78, 118, 7) + bubble(68, 106, 5, .5) + bubble(88, 126, 4, .9),
    dress: () => floor + actor({ wear: shirt(CORAL), l: [28, 118], r: [172, 118] }),
    shoes: () => floor + actor({ feet: false, l: [60, 142], r: [140, 142], look: 3 }) + shoe(74, 157, TEAL, true) + shoe(126, 157, TEAL),
    breakfast: () => actor({ mouth: 'open', eyes: 'happy', r: [160, 118], l: [44, 138], feet: false }) + bowl + spoon,
    drink: () => floor + actor({ eyes: 'closed', mouth: 'o', l: [82, 134], r: [118, 128], armsUnder: true }) + glass + arm(-1, 84, 136) + arm(1, 116, 128),
    school: () => school + floor + bag + actor({ feet: [[76, 154], [122, 145]], l: [38, 112], r: [150, 118], dot: true }) + speed(180, 96),
    read: () => floor + actor({ look: 5, mouth: 'small', armsUnder: true, feet: false }) + book + arm(-1, 56, 148) + arm(1, 144, 148),
    draw: () => actor({ look: 4, mouth: 'small', feet: false, l: [52, 140], r: [150, 122] }) + paper + crayon,
    sing: () => floor + actor({ eyes: 'happy', mouth: 'open', l: [28, 92], r: [172, 92] }) + note(24, 62, CORAL) + note(166, 52, TEAL, .5) + note(178, 124, ORANGE, 1),
    play: () => floor + actor({ eyes: 'happy', l: [30, 76], r: [166, 116] }) + ball,
    run: () => floor + speed(10, 66) + `<g transform="rotate(8 100 100)">${actor({ feet: [[66, 152], [134, 140]], l: [36, 82], r: [166, 126], mouth: 'open' })}</g>`,
    jump: () => `<ellipse cx="100" cy="172" rx="40" ry="5" fill="#000" opacity=".12"/><g class="a-hop"><g transform="translate(0 -16)">${actor({ eyes: 'happy', l: [28, 60], r: [172, 60] })}</g></g><path d="M64 158v12M100 160v12M136 158v12" stroke="${SAGE}" stroke-width="5" stroke-linecap="round"/>`,
    hands: () => actor({ look: 4, armsUnder: true, feet: false }) + sink + tap + arm(-1, 104, 140) + arm(1, 126, 140) + bubble(88, 132, 8) + bubble(70, 120, 5, .6) + bubble(136, 124, 6, 1.1),
    cleanup: () => floor + actor({ look: 3, l: [34, 124], r: [152, 110] }) + toybox + `<g class="a-bob"><rect x="146" y="90" width="18" height="18" rx="3" fill="${YELLOW}" stroke="#fff" stroke-width="2.5"/></g>`,
    bath: () => actor({ eyes: 'happy', feet: false, l: [30, 100], r: [160, 96] }) + tub + bubble(52, 112, 11) + bubble(70, 120, 8, .4) + bubble(36, 96, 6, .8) + bubble(168, 72, 5, 1.2),
    pajamas: () => moon(26, 34) + floor + actor({ eyes: 'happy', mouth: 'small', dot: false, wear: shirt(TEAL, '#fff') + nightcap, l: [32, 122], r: [168, 122] }),
    hug: () => floor + actor({ eyes: 'happy', mouth: 'small', armsUnder: true }) + teddy + arm(-1, 90, 144) + arm(1, 110, 144),
    bed: () => moon(26, 36) + bed + `<g transform="translate(0 4)">${actor({ eyes: 'closed', mouth: 'small', feet: false, l: null, r: null })}</g>` + blanket + zz,
    clap: () => floor + actor({ eyes: 'happy', l: [92, 126], r: [108, 126] }) + spark(100, 124),
    sit: () => chair + actor({ feet: [[70, 162], [108, 162]], l: [62, 130], r: [124, 130] }),
    stand: () => `<path d="M30 160h140" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/>` + actor({ feet: [[84, 151], [116, 151]], l: [44, 138], r: [156, 138] }) + `<path d="M180 118V66M170 78l10-12 10 12" stroke="${SAGE}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    wave: () => floor + actor({ r: null }) + `<g class="a-swing" style="transform-origin:148px 100px">${arm(1, 172, 56)}</g><path d="M178 36q10 6 12 16M166 28q8 0 14 4" stroke="${ORANGE}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    dance: () => floor + `<g class="a-sway" style="transform-origin:100px 150px">${actor({ eyes: 'happy', feet: [[80, 152], [126, 142]], l: [30, 64], r: [172, 118] })}</g>` + note(176, 62, CORAL) + note(18, 120, TEAL, .6)
  };

  ART.act = function (key, cls) {
    const p = ART.pal ? ART.pal() : null;
    if (p) { ink = p.ink; line = p.line; shade = p.shade; cheek = p.cheek; foot = p.feet; }
    return `<svg class="act ${cls || ''}" viewBox="0 0 200 180" aria-hidden="true"><defs><linearGradient id="actg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>${(DRAW[key] || DRAW.stand)()}</svg>`;
  };
  ART.ACTS = Object.keys(DRAW);
})();
