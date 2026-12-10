/* Little Play English: Bubi doing everyday things, one little cartoon per verb (SVG made in code, 200 x 180).
   BE.ART.act('brush') returns the picture; it moves by itself (SVG animation).
   BE.ART.still(el) freezes every cartoon inside el on its clearest pose; BE.ART.play(el) starts it again.
   A game keeps answer cards still and lets them move once chosen, so only what the child looks at moves. */
(function () {
  'use strict';
  const ART = BE.ART;
  const CORAL = '#e84e5e', ORANGE = '#fb973b', TEAL = '#199181', SAGE = '#68af9b', YELLOW = '#f2bb16', WOOD = '#b0763f', WATER = '#74c7e8', WHITE = '#fff';
  let ink = '#14524a', line = '#f6ab93', shade = '#fff0e8', cheek = '#f97958', foot = '#fb973b';

  /* ---------- animation helpers ---------- */
  const loop = 'repeatCount="indefinite"';
  // g(animation, content): a group that moves
  const g = (anim, inner) => `<g>${anim}${inner}</g>`;
  const move = (values, dur, times, extra) => `<animateTransform attributeName="transform" type="translate" values="${values}" ${times ? `keyTimes="${times}"` : ''} dur="${dur}s" ${loop} ${extra || ''}/>`;
  const turn = (values, dur) => `<animateTransform attributeName="transform" type="rotate" values="${values}" dur="${dur}s" ${loop}/>`;
  const attr = (name, values, dur, times, extra) => `<animate attributeName="${name}" values="${values}" ${times ? `keyTimes="${times}"` : ''} dur="${dur}s" ${loop} ${extra || ''}/>`;
  // visible only during part of the loop: show(1.6, 0, .5) = the first half
  const during = (dur, from, to) => `<animate attributeName="opacity" calcMode="discrete" dur="${dur}s" ${loop} values="${from <= 0 ? '1;0' : to >= 1 ? '0;1' : '0;1;0'}" keyTimes="${from <= 0 ? `0;${to}` : to >= 1 ? `0;${from}` : `0;${from};${to}`}"/>`;

  /* ---------- the little actor ---------- */
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${WHITE}" stroke="${line}" stroke-width="3.5"/>`;
  const arm = (side, x, y) => `<path d="M${side < 0 ? 52 : 148} 100Q${(x + (side < 0 ? 52 : 148)) / 2 + side * 6} ${(y + 100) / 2 + 8} ${x} ${y}" fill="none" stroke="${line}" stroke-width="7" stroke-linecap="round"/>${hand(x, y)}`;
  // an arm that travels through several hand positions
  const armTo = (side, pts, dur, times) => {
    const sx = side < 0 ? 52 : 148, d = p => `M${sx} 100Q${(p[0] + sx) / 2 + side * 6} ${(p[1] + 100) / 2 + 8} ${p[0]} ${p[1]}`;
    return `<path d="${d(pts[0])}" fill="none" stroke="${line}" stroke-width="7" stroke-linecap="round">${attr('d', pts.map(d).join(';'), dur, times)}</path><circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="8.5" fill="${WHITE}" stroke="${line}" stroke-width="3.5">${attr('cx', pts.map(p => p[0]).join(';'), dur, times)}${attr('cy', pts.map(p => p[1]).join(';'), dur, times)}</circle>`;
  };
  const eyesOpen = dy => `<circle cx="81" cy="${79 + (dy || 0)}" r="7.5" fill="${ink}"/><circle cx="119" cy="${79 + (dy || 0)}" r="7.5" fill="${ink}"/><circle cx="84" cy="${76 + (dy || 0)}" r="2.6" fill="#fff"/><circle cx="122" cy="${76 + (dy || 0)}" r="2.6" fill="#fff"/>`;
  const eyesShut = `<path d="M72 80q9 9 18 0M110 80q9 9 18 0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
  const eyesJoy = `<path d="M72 83q9-11 18 0M110 83q9-11 18 0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`;
  const mouths = {
    smile: `<path d="M86 98q14 20 28 0z" fill="${ink}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>`,
    small: `<path d="M90 102q10 8 20 0" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`,
    open: `<ellipse cx="100" cy="104" rx="12" ry="11" fill="${ink}"/><ellipse cx="100" cy="109" rx="7" ry="4" fill="#ff7b8a"/>`,
    o: `<circle cx="100" cy="103" r="8" fill="${ink}"/>`,
    teeth: `<path d="M82 96h36q-3 22-18 22t-18-22z" fill="${ink}"/><path d="M85 97h30v7q-15 3-30 0z" fill="#fff"/><path d="M93 97v8M100 97v9M107 97v8" stroke="${line}" stroke-width="1.5"/>`,
    none: ''
  };
  // a mouth that opens and shuts: values of the opening height
  const chew = (dur, values, times) => `<ellipse cx="100" cy="104" rx="12" ry="11" fill="${ink}">${attr('ry', values, dur, times)}</ellipse>`;
  function actor(o) {
    o = o || {};
    const feet = o.feet === false ? '' : (o.feet || [[82, 150], [118, 150]]).map((f, i) => `<ellipse cx="${f[0]}" cy="${f[1]}" rx="12" ry="8" fill="${foot}">${o.step ? attr('cy', i ? `${f[1]};${f[1] - o.step};${f[1]}` : `${f[1] - o.step};${f[1]};${f[1] - o.step}`, o.stepDur || .5) : ''}</ellipse>`).join('');
    const body = `<path transform="translate(32 18) scale(.68)" d="M100 30c47 0 79 25 79 70 0 44-32 68-79 68-10 0-20-1-28-4l-34 15c-5 2-9-2-7-7l8-25c-12-12-18-28-18-47 0-45 32-70 79-70z" fill="url(#actg)" stroke="${line}" stroke-width="6.5" stroke-linejoin="round"/>`;
    const dot = o.dot === false ? '' : `<path d="M130 48q5-11 10-14" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round"/><circle cx="143" cy="31" r="9" fill="${TEAL}" stroke="#fff" stroke-width="3"/>`;
    const cheeks = `<ellipse cx="68" cy="94" rx="9" ry="6" fill="${cheek}" opacity=".6"/><ellipse cx="132" cy="94" rx="9" ry="6" fill="${cheek}" opacity=".6"/>`;
    const eyes = o.eyes === 'closed' ? eyesShut : o.eyes === 'happy' ? eyesJoy : o.eyes === 'none' ? '' : o.eyes ? o.eyes : eyesOpen(o.look);
    const mouth = o.mouth && o.mouth.charAt && o.mouth.charAt(0) === '<' ? o.mouth : mouths[o.mouth || 'smile'];
    const l = o.l === null ? '' : arm(-1, ...(o.l || [34, 128]));
    const r = o.r === null ? '' : arm(1, ...(o.r || [166, 128]));
    return feet + body + dot + cheeks + eyes + mouth + (o.wear || '') + (o.armsUnder ? '' : l + r);
  }

  /* ---------- props ---------- */
  const floor = `<ellipse cx="100" cy="164" rx="70" ry="7" fill="#000" opacity=".1"/>`;
  const bubble = (x, y, r, dur, delay) => `<g opacity="0">${attr('opacity', '0;1;0', dur, null, `begin="${delay || 0}s"`)}${move('0 10;0 -26', dur, null, `begin="${delay || 0}s"`)}<circle cx="${x}" cy="${y}" r="${r}" fill="#eafaff" stroke="${WATER}" stroke-width="2.5"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#fff"/></g>`;
  const drop = (x, y, delay) => `<g opacity="0">${attr('opacity', '0;1;1;0', 1, null, `begin="${delay}s"`)}${move('0 -10;0 52', 1, null, `begin="${delay}s"`)}<path d="M${x} ${y}q7 10 0 14t0-14z" fill="${WATER}"/></g>`;
  const note = (x, y, c, delay) => `<g opacity="0">${attr('opacity', '0;1;1;0', 1.8, null, `begin="${delay}s"`)}${move('0 20;8 -24', 1.8, null, `begin="${delay}s"`)}<g fill="${c}"><ellipse cx="${x}" cy="${y}" rx="8" ry="6"/><path d="M${x + 7} ${y}v-26l13-4v7l-10 3v20z"/></g></g>`;
  const zz = (dur) => `<g fill="${ink}" font-family="inherit" font-weight="900">${[[150, 70, 17], [164, 52, 23], [178, 32, 28]].map((z, i) => `<text x="${z[0]}" y="${z[1]}" font-size="${z[2]}" opacity="0">z${attr('opacity', '0;1;1;0', dur, null, `begin="${i * .35}s"`)}</text>`).join('')}</g>`;
  const moon = (x, y) => `<path d="M${x} ${y - 17}a17 17 0 1 0 15 25 14 14 0 0 1-15-25z" fill="${YELLOW}"/>`;
  const sunShape = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${YELLOW}"/><g>${turn(`0 ${x} ${y};45 ${x} ${y}`, 1)}${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M${(x + Math.cos(a * Math.PI / 180) * 17).toFixed(1)} ${(y + Math.sin(a * Math.PI / 180) * 17).toFixed(1)}L${(x + Math.cos(a * Math.PI / 180) * 23).toFixed(1)} ${(y + Math.sin(a * Math.PI / 180) * 23).toFixed(1)}" stroke="${YELLOW}" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>`;
  const spark = (x, y) => `<path d="M${x} ${y - 9}v-10M${x - 12} ${y - 4}l-8-7M${x + 12} ${y - 4}l8-7" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/>`;
  const shirt = (fill, stripes) => `<path d="M62 112q38 14 76 0l17 12-9 15-9-5v14q-37 12-74 0v-14l-9 5-9-15z" fill="${fill}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>${stripes ? `<path d="M65 126q35 10 70 0M66 139q34 10 68 0" stroke="${stripes}" stroke-width="4" fill="none"/>` : ''}`;
  const shoe = (x, y, c, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><path d="M-17 6V-8q0-5 6-5h8q3 8 11 10 11 3 11 11v1H-14q-3 0-3-3z" fill="${c}" stroke="#fff" stroke-width="2.5"/><path d="M-17 9h36" stroke="#fff" stroke-width="3"/><path d="M-2-6l-5 5M3-2l-5 5" stroke="#fff" stroke-width="2"/></g>`;
  const teddy = `<g transform="translate(100 138)"><circle cx="-17" cy="-24" r="9" fill="${WOOD}"/><circle cx="17" cy="-24" r="9" fill="${WOOD}"/><ellipse cx="0" cy="14" rx="22" ry="20" fill="${WOOD}"/><circle cx="0" cy="-12" r="21" fill="#c98f55"/><circle cx="-7" cy="-16" r="3" fill="${ink}"/><circle cx="7" cy="-16" r="3" fill="${ink}"/><ellipse cx="0" cy="-6" rx="9" ry="7" fill="#f3d9b6"/><circle cx="0" cy="-9" r="3" fill="${ink}"/></g>`;
  const sink = `<path d="M52 142h96q-6 28-48 28t-48-28z" fill="#fff" stroke="${SAGE}" stroke-width="4" stroke-linejoin="round"/><path d="M62 146h76q-7 12-38 12t-38-12z" fill="${WATER}" opacity=".75"/>`;
  const tap = `<path d="M170 142v-24q0-10-12-10h-34q-8 0-8 8v6" fill="none" stroke="#9fb8b4" stroke-width="9" stroke-linecap="round"/><path d="M116 124v22" stroke="${WATER}" stroke-width="8" stroke-linecap="round" stroke-dasharray="7 6">${attr('stroke-dashoffset', '26;0', .45)}</path>`;
  const duck = `<circle cx="-6" cy="-8" r="8" fill="${YELLOW}"/><ellipse cx="0" cy="3" rx="13" ry="9" fill="${YELLOW}"/><circle cx="-8" cy="-10" r="1.8" fill="${ink}"/><path d="M-13-7l-7 3 8 3z" fill="${ORANGE}"/>`;
  const tub = `<path d="M30 126h140v8q-4 30-30 34H60q-26-4-30-34z" fill="#fff" stroke="${CORAL}" stroke-width="4" stroke-linejoin="round"/><path d="M26 126h148" stroke="${CORAL}" stroke-width="9" stroke-linecap="round"/><path d="M62 169l-7 9M138 169l7 9" stroke="${CORAL}" stroke-width="7" stroke-linecap="round"/>`;
  const bedFrame = `<path d="M20 108v66M180 134v40" stroke="${WOOD}" stroke-width="10" stroke-linecap="round"/><rect x="22" y="146" width="158" height="18" rx="6" fill="${WOOD}"/><ellipse cx="46" cy="132" rx="24" ry="14" fill="#fff" stroke="${SAGE}" stroke-width="3"/>`;
  const blanket = `<path d="M30 126q20-14 44-6t52 0 48 6v26q0 8-8 8H38q-8 0-8-8z" fill="${TEAL}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M30 134q20-12 44-4t52 0 48 6" stroke="#fff" stroke-width="7" fill="none"/><g fill="${YELLOW}"><circle cx="62" cy="148" r="4"/><circle cx="100" cy="144" r="4"/><circle cx="138" cy="150" r="4"/></g>`;
  const bowl = `<path d="M62 142h76q-4 24-38 24t-38-24z" fill="${CORAL}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><ellipse cx="100" cy="142" rx="38" ry="6" fill="#fff3c9"/><g fill="${ORANGE}"><circle cx="86" cy="141" r="3.5"/><circle cx="100" cy="143" r="3.5"/><circle cx="114" cy="141" r="3.5"/></g><path d="M30 166h140" stroke="${WOOD}" stroke-width="7" stroke-linecap="round"/>`;
  const school = `<g transform="translate(28 138)"><rect x="-22" y="-26" width="44" height="52" rx="3" fill="#ffd29b"/><path d="M-27-24L0-48l27 24z" fill="${CORAL}"/><rect x="-6" y="6" width="12" height="20" rx="5" fill="${ink}"/><rect x="-17" y="-16" width="10" height="10" fill="#fff"/><rect x="7" y="-16" width="10" height="10" fill="#fff"/></g>`;
  const clock = `<g transform="translate(168 146)"><g>${turn('-14;14;-14', .22)}<circle r="17" fill="#fff" stroke="${CORAL}" stroke-width="5"/><path d="M0-9v9l6 4" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-13" cy="-16" r="6" fill="${CORAL}"/><circle cx="13" cy="-16" r="6" fill="${CORAL}"/></g></g>`;
  const chair = `<path d="M146 60v112M54 138v34" stroke="${WOOD}" stroke-width="9" stroke-linecap="round"/><rect x="48" y="132" width="104" height="13" rx="6" fill="${WOOD}"/>`;
  const nightcap = `<path d="M66 48q30-34 66-6l22 4-16 8q-34-18-72-6z" fill="${CORAL}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="158" cy="48" r="9" fill="#fff"/>`;
  const sponge = `<rect x="-13" y="-9" width="26" height="18" rx="6" fill="${YELLOW}" stroke="#fff" stroke-width="2.5"/><circle cx="-4" cy="-2" r="2" fill="${ORANGE}"/><circle cx="5" cy="3" r="2" fill="${ORANGE}"/>`;

  /* ---------- one little cartoon per action ---------- */
  const DRAW = {
    // lying still asleep, then the alarm: eyes open, arms stretch up, the sun comes up
    wake: () => floor
      + g(during(3, 0, .4), actor({ eyes: 'closed', mouth: 'small', l: [34, 132], r: [166, 132] }) + zz(1.2))
      + g(during(3, .4, 1), g(move('0 80;0 0;0 0', 1.8, '0;.35;1'), sunShape(26, 34)) + g(move('0 6;0 -8;0 0;0 0', 3, '0;.55;.75;1'), actor({ mouth: 'open', eyes: 'happy', l: [28, 50], r: [172, 50] }))) + clock,
    // both hands rub circles on the face, water runs down
    face: () => actor({ eyes: 'closed', mouth: 'small', l: null, r: null }) + armTo(-1, [[68, 92], [76, 108], [60, 106], [68, 92]], .8) + armTo(1, [[132, 92], [140, 108], [124, 106], [132, 92]], .8) + sink + drop(60, 82, 0) + drop(140, 76, .33) + drop(100, 118, .66),
    // the brush scrubs across the teeth, foam grows
    brush: () => floor + actor({ eyes: 'happy', mouth: 'teeth', r: null }) + g(move('-15 0;12 0;-15 0', .45), `<path d="M160 110L118 106" stroke="${TEAL}" stroke-width="8" stroke-linecap="round"/><rect x="98" y="96" width="24" height="11" rx="3" fill="#fff" stroke="${TEAL}" stroke-width="2.5"/>` + arm(1, 160, 110)) + bubble(78, 118, 7, 1.2, 0) + bubble(66, 110, 6, 1.4, .4) + bubble(90, 126, 5, 1, .7),
    // the shirt comes down over the head
    dress: () => floor + actor({ l: [28, 118], r: [172, 118] }) + g(move('0 -104;0 -104;0 0;0 0', 2.6, '0;.12;.55;1'), shirt(CORAL)) + g(during(2.6, .6, 1), spark(36, 70) + spark(164, 70)),
    // the shoes slide onto the feet
    shoes: () => floor + actor({ feet: [[74, 156], [126, 156]], l: null, r: null, look: 3 }) + g(move('-60 0;0 0;0 0', 2.4, '0;.45;1'), shoe(74, 157, TEAL, true)) + g(move('60 0;60 0;0 0;0 0', 2.4, '0;.3;.75;1'), shoe(126, 157, TEAL)) + armTo(-1, [[28, 150], [60, 142], [60, 142]], 2.4, '0;.45;1') + armTo(1, [[172, 150], [172, 150], [140, 142], [140, 142]], 2.4, '0;.3;.75;1'),
    // spoon from the bowl to the mouth, the mouth opens to meet it
    breakfast: () => actor({ eyes: 'happy', feet: false, mouth: chew(1.8, '2;12;12;3;9;2', '0;.35;.5;.62;.8;1'), l: [44, 138], r: null }) + bowl
      + g(move('2 34;-14 -3;-14 -3;2 34', 1.8, '0;.42;.55;1'), `<path d="M158 118L122 108" stroke="#8aa8a4" stroke-width="6" stroke-linecap="round"/><ellipse cx="116" cy="106" rx="9" ry="6.5" fill="#8aa8a4"/><circle cx="116" cy="103" r="4" fill="${ORANGE}"/>` + arm(1, 158, 118)),
    // the glass tips up and the milk goes down
    drink: () => floor + actor({ eyes: 'closed', mouth: 'o', l: null, r: null })
      + g(move('0 20;0 -4;0 -4;0 20', 2.4, '0;.25;.75;1'), g(turn('0 100 124;-22 100 124;-22 100 124;0 100 124', 2.4), `<path d="M84 110h32l-4 40H88z" fill="#fff" fill-opacity=".92" stroke="${TEAL}" stroke-width="3.5" stroke-linejoin="round"/><rect x="89" y="120" width="22" height="27" fill="#fbeec9">${attr('y', '120;120;144;120', 2.4, '0;.25;.8;1')}${attr('height', '27;27;3;27', 2.4, '0;.25;.8;1')}</rect>`) + arm(-1, 84, 136) + arm(1, 116, 128)),
    // walking to the school door with a school bag
    school: () => school + `<ellipse cx="100" cy="164" rx="70" ry="7" fill="#000" opacity=".1"/>` + g(move('46 0;-34 0', 3), g(move('0 0;0 -5;0 0', .5), `<rect x="130" y="84" width="40" height="52" rx="14" fill="${CORAL}" stroke="#fff" stroke-width="3"/><rect x="140" y="106" width="24" height="18" rx="5" fill="${ORANGE}"/>` + actor({ feet: [[78, 152], [120, 152]], step: 10, l: [38, 112], r: [150, 118] }))),
    // eyes go along the line, then the page turns over
    read: () => floor + actor({ mouth: 'small', feet: false, eyes: g(move('-4 4;5 4;-4 4', 1.2), eyesOpen(0)), armsUnder: true })
      + `<path d="M56 130q22-10 44 2 22-12 44-2v32q-22-9-44 2-22-11-44-2z" fill="#fff" stroke="${TEAL}" stroke-width="4" stroke-linejoin="round"/><path d="M100 132v32" stroke="${TEAL}" stroke-width="3"/><path d="M66 139q12-4 26 2M66 149q12-4 26 2M108 141q12-6 26-2M108 151q12-6 26-2" stroke="${SAGE}" stroke-width="3" fill="none" stroke-linecap="round"/>`
      + `<g transform="translate(100 0)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;-1 1;-1 1" keyTimes="0;.55;.85;1" dur="2.4s" ${loop}/><path d="M0 132q22-12 42-2v30q-20-8-42 2z" fill="#fffdf6" stroke="${TEAL}" stroke-width="3" stroke-linejoin="round"/></g></g>` + arm(-1, 56, 148) + arm(1, 144, 148),
    // a line appears on the paper as the crayon draws it
    draw: () => actor({ mouth: 'small', feet: false, look: 4, l: [52, 140], r: null }) + `<path d="M44 136l112 4-8 34H52z" fill="#fff" stroke="${SAGE}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M62 160q10-22 20 0t20 0t20 0t18-6" fill="none" stroke="${CORAL}" stroke-width="5" stroke-linecap="round" stroke-dasharray="130" stroke-dashoffset="130">${attr('stroke-dashoffset', '130;0;0', 2.4, '0;.8;1')}</path>`
      + `<g><animateMotion dur="2.4s" ${loop} keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear" path="M62 160q10-22 20 0t20 0t20 0t18-6"/><path d="M0 0l26-30" stroke="${CORAL}" stroke-width="10" stroke-linecap="round"/><path d="M0 0l8-2-3-7z" fill="${ink}"/>${hand(24, -28)}</g>`,
    // mouth opens and closes, notes fly away
    sing: () => floor + g(turn('-4 100 150;4 100 150;-4 100 150', 1.6), actor({ eyes: 'happy', mouth: chew(.8, '4;13;6;12;4'), l: [28, 92], r: [172, 92] })) + note(28, 80, CORAL, 0) + note(164, 72, TEAL, .6) + note(178, 130, ORANGE, 1.2),
    // the leg kicks, the ball flies and comes back
    play: () => floor + g(move('0 0;0 -8;0 0', 1.2), actor({ eyes: 'happy', l: [30, 80], r: [168, 100], feet: [[82, 150], [118, 150]] }))
      + g(move('0 0;18 -66;26 -4;0 0', 1.2, '0;.4;.75;1'), g(turn('0 150 148;360 150 148', 1.2), `<circle cx="150" cy="148" r="18" fill="${CORAL}" stroke="#fff" stroke-width="3"/><path d="M134 142q16 14 33 2M150 130q-8 18 2 36" stroke="#fff" stroke-width="3" fill="none"/>`)),
    // legs go fast, the wind lines rush past
    run: () => floor + g(move('34 0;-34 0', .45), `<path d="M12 66h24M2 92h30M16 118h20" stroke="${SAGE}" stroke-width="5" stroke-linecap="round" transform="translate(6 0)"/><path d="M168 80h24M176 112h18" stroke="${SAGE}" stroke-width="5" stroke-linecap="round"/>`)
      + g(move('0 0;0 -9;0 0', .3), `<g transform="rotate(10 100 100)">${actor({ mouth: 'open', feet: [[68, 150], [132, 148]], step: 22, stepDur: .3, l: null, r: null })}${armTo(-1, [[34, 78], [40, 126], [34, 78]], .6)}${armTo(1, [[166, 126], [160, 78], [166, 126]], .6)}</g>`),
    // crouch, fly up, land with a squash
    jump: () => `<ellipse cx="100" cy="170" rx="42" ry="6" fill="#000" opacity=".14">${attr('rx', '44;44;22;44;44', 1.4, '0;.2;.55;.85;1')}</ellipse>`
      + g(move('0 4;0 12;0 -46;0 12;0 4', 1.4, '0;.2;.55;.85;1'), actor({ eyes: 'happy', mouth: 'open', l: null, r: null }) + armTo(-1, [[34, 134], [34, 140], [30, 46], [34, 140], [34, 134]], 1.4, '0;.2;.55;.85;1') + armTo(1, [[166, 134], [166, 140], [170, 46], [166, 140], [166, 134]], 1.4, '0;.2;.55;.85;1')),
    // hands rub together under the running water
    hands: () => actor({ look: 4, feet: false, armsUnder: true }) + sink + tap + armTo(-1, [[100, 140], [114, 134], [100, 140]], .5) + armTo(1, [[130, 134], [116, 142], [130, 134]], .5) + bubble(88, 132, 8, 1.1, 0) + bubble(70, 124, 6, 1.4, .5) + bubble(140, 128, 7, 1.2, .8),
    // toys fly into the box, one after another
    cleanup: () => floor + actor({ look: 3, l: [34, 124], r: null }) + armTo(1, [[160, 150], [172, 96], [150, 120], [160, 150]], 1)
      + `<rect x="130" y="132" width="52" height="32" rx="5" fill="${ORANGE}" stroke="#fff" stroke-width="3"/><path d="M130 142h52" stroke="#fff" stroke-width="3"/>`
      + [[`<rect x="-9" y="-9" width="18" height="18" rx="3" fill="${TEAL}" stroke="#fff" stroke-width="2"/>`, 'M30 156Q96 40 156 138', 0], [`<circle r="11" fill="${CORAL}" stroke="#fff" stroke-width="2"/>`, 'M20 70Q100 20 156 138', .8], [`<path d="M0-11L11 9H-11z" fill="${YELLOW}" stroke="#fff" stroke-width="2"/>`, 'M70 168Q110 80 156 138', 1.6]]
        .map(t => `<g opacity="0">${attr('opacity', '0;1;1;0;0', 2.4, '0;.05;.4;.45;1', `begin="${t[2]}s"`)}<animateMotion dur="2.4s" begin="${t[2]}s" ${loop} keyPoints="0;1;1" keyTimes="0;.4;1" calcMode="linear" path="${t[1]}"/>${t[0]}</g>`).join(''),
    // a sponge scrubs, bubbles rise, the duck swims
    bath: () => actor({ eyes: 'happy', feet: false, l: [30, 108], r: null }) + armTo(1, [[132, 56], [96, 48], [132, 56]], .9) + g(move('0 0;-36 -8;0 0', .9), `<g transform="translate(132 54)">${sponge}</g>`) + tub
      + g(move('0 0;-34 0;0 0', 3), `<g transform="translate(156 114)">${g(move('0 0;0 -4;0 0', .8), duck)}</g>`) + bubble(52, 116, 11, 1.8, 0) + bubble(72, 122, 8, 1.4, .4) + bubble(38, 106, 6, 1.2, .9) + bubble(104, 40, 7, 1.5, .2),
    // pyjama top slides on, the night cap drops onto the head
    pajamas: () => moon(26, 34) + floor + actor({ eyes: 'happy', mouth: 'small', dot: false, l: [32, 122], r: [168, 122] })
      + g(move('0 -104;0 0;0 0', 3, '0;.35;1'), shirt(TEAL, '#fff')) + g(move('0 -70;0 -70;0 0;0 0', 3, '0;.4;.65;1'), nightcap),
    // the arms close round the teddy and rock it
    hug: () => floor + g(turn('-7 100 160;7 100 160;-7 100 160', 1.8), actor({ eyes: 'happy', mouth: 'small', armsUnder: true }) + teddy + armTo(-1, [[40, 120], [94, 146], [94, 146], [40, 120]], 1.8, '0;.3;.85;1') + armTo(1, [[160, 120], [106, 146], [106, 146], [160, 120]], 1.8, '0;.3;.85;1'))
      + g(during(1.8, .35, .85), `<path d="M170 62c0-9 13-9 13 0 0-9 13-9 13 0 0 8-13 17-13 17s-13-9-13-17z" fill="${CORAL}" transform="translate(-8 -6)"/>`),
    // into bed, the blanket comes up, eyes close
    bed: () => moon(26, 36) + bedFrame
      + g(move('0 -6;0 4;0 4', 3, '0;.35;1'), g(during(3, 0, .4), actor({ eyes: eyesOpen(0), mouth: 'small', feet: false, l: null, r: null })) + g(during(3, .4, 1), actor({ eyes: 'closed', mouth: 'small', feet: false, l: null, r: null })))
      + g(move('0 40;0 0;0 0', 3, '0;.35;1'), blanket) + g(during(3, .42, 1), zz(1.2)),
    // hands apart, together, a spark
    clap: () => floor + g(move('0 0;0 -5;0 0', .6), actor({ eyes: 'happy', l: null, r: null }) + armTo(-1, [[48, 116], [92, 126], [48, 116]], .6) + armTo(1, [[152, 116], [108, 126], [152, 116]], .6)) + g(during(.6, .35, .65), spark(100, 122)),
    // comes down onto the chair and stays
    sit: () => chair + g(move('0 -22;0 -22;0 0;0 0', 2.4, '0;.2;.5;1'), actor({ feet: [[70, 162], [108, 162]], l: [62, 130], r: [124, 130] })) + g(during(2.4, .1, .5), `<path d="M176 60v50M166 98l10 14 10-14" stroke="${SAGE}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    // rises up tall
    stand: () => `<path d="M30 160h140" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/>` + g(move('0 20;0 20;0 -4;0 -4', 2.4, '0;.2;.5;1'), actor({ feet: [[84, 151], [116, 151]], l: [44, 138], r: [156, 138] })) + g(move('0 14;0 14;0 -8;0 -8', 2.4, '0;.2;.5;1'), `<path d="M180 118V66M170 78l10-12 10 12" stroke="${SAGE}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    wave: () => floor + actor({ r: null }) + armTo(1, [[160, 54], [190, 66], [160, 54]], .7) + g(during(.7, 0, .5), `<path d="M180 36q10 6 12 16M166 28q8 0 14 4" stroke="${ORANGE}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`),
    dance: () => floor + g(move('-18 0;18 0;-18 0', 1.2), g(move('0 0;0 -10;0 0', .6), g(turn('-12 100 150;12 100 150;-12 100 150', 1.2), actor({ eyes: 'happy', feet: [[82, 150], [118, 150]], step: 12, stepDur: .6, l: null, r: null }) + armTo(-1, [[30, 60], [36, 126], [30, 60]], 1.2) + armTo(1, [[164, 126], [170, 60], [164, 126]], 1.2)))) + note(176, 66, CORAL, 0) + note(18, 120, TEAL, .9)
  };
  // the moment of each loop that says the most, used when a picture is frozen
  const REST = { wake: 2.2, face: .2, brush: .3, dress: 2.2, shoes: 2.2, breakfast: .8, drink: 1.2, school: .7, read: .4, draw: 1.9, sing: 1, play: .45, run: .15, jump: .75, hands: .3, cleanup: .5, bath: .3, pajamas: 2.5, hug: .9, bed: 2.2, clap: .3, sit: 2, stand: 2, wave: .1, dance: .3 };

  ART.act = function (key, cls) {
    const p = ART.pal ? ART.pal() : null;
    if (p) { ink = p.ink; line = p.line; shade = p.shade; cheek = p.cheek; foot = p.feet; }
    const k = DRAW[key] ? key : 'stand';
    return `<svg class="act ${cls || ''}" data-rest="${REST[k]}" viewBox="0 0 200 180" aria-hidden="true"><defs><linearGradient id="actg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>${DRAW[k]()}</svg>`;
  };
  const each = (el, fn) => { if (!el) return; (el.matches && el.matches('svg.act') ? [el] : [...el.querySelectorAll('svg.act')]).forEach(fn); };
  ART.still = el => each(el, s => { try { s.pauseAnimations(); s.setCurrentTime(+s.dataset.rest || 0); } catch (e) { } });
  ART.play = el => each(el, s => { try { s.setCurrentTime(0); s.unpauseAnimations(); } catch (e) { } });
  ART.ACTS = Object.keys(DRAW);
})();
