// رسومات المشاهد: SVG مولدة. المركز المهم داخل 150..850 لأن الحواف تُقص.
(() => {
  const C = { n0: '#070d1d', n1: '#0d1730', n2: '#15244a', n3: '#20376e', n4: '#3257ac', sky: '#8fadee', lamp: '#f4b860', pale: '#dde6fa' };
  const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
  const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
  const O = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
  const glow = (x, y, r, o = .6, cls = 'flick') => O(x, y, r, 'url(#gl)', `opacity="${o}" class="${cls}"`);
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  const defs = `<defs>
    <radialGradient id="gl"><stop offset="0" stop-color="${C.lamp}" stop-opacity=".85"/><stop offset=".35" stop-color="${C.lamp}" stop-opacity=".28"/><stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/></radialGradient>
    <radialGradient id="bl"><stop offset="0" stop-color="${C.sky}" stop-opacity=".8"/><stop offset="1" stop-color="${C.sky}" stop-opacity="0"/></radialGradient>
    <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1329"/><stop offset="1" stop-color="#2a468a"/></linearGradient>
    <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.n1}"/><stop offset="1" stop-color="${C.n2}"/></linearGradient>
    <pattern id="zl" width="60" height="60" patternUnits="userSpaceOnUse">
      <rect width="60" height="60" fill="#14244d"/>
      <g fill="#3257ac"><rect x="16" y="16" width="28" height="28"/><rect x="16" y="16" width="28" height="28" transform="rotate(45 30 30)"/></g>
      <circle cx="30" cy="30" r="8" fill="#dde6fa" opacity=".75"/>
      <path d="M0 0h12L0 12zM60 0v12L48 0zM0 60V48l12 12zM60 60H48l12-12z" fill="#8fadee" opacity=".55"/>
    </pattern></defs>`;
  const wrap = s => `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${defs}${s}</svg>`;

  // قوس مغربي (حدوة فرس)
  const arch = (x, y, w, h, f, o = '') => {
    const r = w / 2, cx = x + r, k = r * 1.1, sy = y + k;
    return P(`M${x} ${y + h}V${sy + r * .35}C${x - r * .16} ${sy - k * .3} ${cx - r * .62} ${y + k * .14} ${cx} ${y}C${cx + r * .62} ${y + k * .14} ${x + w + r * .16} ${sy - k * .3} ${x + w} ${sy + r * .35}V${y + h}Z`, f, o);
  };
  // ساعة
  const clock = (cx, cy, r, h, m, o = {}) => {
    const a = (d, l) => { const t = (d - 90) * Math.PI / 180; return [cx + Math.cos(t) * l, cy + Math.sin(t) * l]; };
    const [hx, hy] = a((h % 12) * 30 + m / 2, r * .5), [mx, my] = a(m * 6, r * .76);
    let t = '';
    if (r > 26) for (let i = 0; i < 12; i++) { const p = a(i * 30, r * .9), q = a(i * 30, r * (i % 3 ? .82 : .74)); t += `<path d="M${p}L${q}" stroke="${o.ink || C.n2}" stroke-width="${r * (i % 3 ? .02 : .045)}"/>`; }
    return O(cx, cy, r * 1.12, o.rim || C.n4) + O(cx, cy, r, o.face || C.pale) + t +
      `<path d="M${cx} ${cy}L${hx} ${hy}" stroke="${o.ink || C.n1}" stroke-width="${r * .075}" stroke-linecap="round"/><path d="M${cx} ${cy}L${mx} ${my}" stroke="${o.ink || C.n1}" stroke-width="${r * .045}" stroke-linecap="round"/>` + O(cx, cy, r * .06, o.ink || C.n1);
  };
  const lantern = (x, y, s = 1) => `<g class="sway">${P(`M${x} 0V${y}`, 'none', `stroke="${C.n0}" stroke-width="4"`)}${P(`M${x} ${y - 14 * s}l${26 * s} ${30 * s}v${52 * s}l${-26 * s} ${26 * s}l${-26 * s} ${-26 * s}v${-52 * s}Z`, C.lamp, 'class="flick"')}${P(`M${x} ${y - 14 * s}v${108 * s}M${x - 26 * s} ${y + 16 * s}h${52 * s}M${x - 26 * s} ${y + 68 * s}h${52 * s}`, 'none', `stroke="${C.n0}" stroke-width="${4 * s}"`)}</g>` + glow(x, y + 40 * s, 230 * s, .5);
  const person = (x, y, s, f, hood = true) => `<g transform="translate(${x} ${y}) scale(${s})">${P(hood ? 'M0 -200c26 2 34 26 34 48c38 22 46 120 50 222H-84c4-102 12-200 50-222c0-22 8-46 34-48Z' : 'M-60 70c0-96 8-158 38-172a28 32 0 1 1 44 0c30 14 38 76 38 172Z', f)}</g>`;

  const A = {
    clock440: () => R(0, 0, 1000, 1000, 'url(#wl)') + arch(170, 60, 660, 960, 'url(#zl)') + arch(215, 130, 570, 900, C.n1) + O(500, 500, 330, 'url(#bl)', 'opacity=".28"') + clock(500, 500, 205, 4, 40) + R(0, 900, 1000, 100, C.n0),

    marseille: () => {
      const r = rnd(7); let b = '';
      for (let i = 0; i < 12; i++) { const x = 190 + i * 54, h = 90 + r() * 170; b += R(x, 640 - h, 56, h, i % 2 ? C.n2 : '#1a2d5c'); for (let j = 0; j < 4; j++) if (r() > .62) b += R(x + 10 + (j % 2) * 22, 655 - h + (j >> 1) * 34, 10, 15, C.lamp, 'opacity=".8"'); }
      return R(0, 0, 1000, 1000, C.n0) + R(200, 140, 600, 500, 'url(#sk)') + b + R(490, 140, 18, 500, C.n0) + R(200, 370, 600, 14, C.n0) + P('M200 140h600v500H200z', 'none', `stroke="${C.n1}" stroke-width="26"`) +
        R(0, 730, 1000, 270, '#111d3c') + R(0, 722, 1000, 14, C.n3) + O(560, 735, 260, 'url(#bl)', 'opacity=".5"') +
        `<g class="buzz"><rect x="470" y="700" width="180" height="26" rx="8" fill="${C.n0}"/><rect x="478" y="697" width="164" height="6" rx="3" fill="${C.sky}"/></g>` + P('M250 725v-70q0-8 8-8h54q8 0 8 8v70zM320 665q34 2 30 26t-30 20', C.n2, `stroke="${C.n3}" stroke-width="5"`);
    },

    alley: () => R(0, 0, 1000, 1000, 'url(#sk)') + P('M0 0H330L420 250V760L180 1000H0Z', C.n1) + P('M1000 0H690L590 250V760L830 1000H1000Z', '#101c3a') + P('M420 760H590L830 1000H180Z', C.n3) + P('M492 760h24l70 240H420Z', C.n4, 'opacity=".6"') +
      R(420, 250, 170, 510, C.n2) + arch(445, 420, 120, 340, C.n0) + P('M300 190Q500 60 720 190V120Q500 -10 300 120Z', C.n0) +
      R(690, 400, 92, 130, C.n0) + R(702, 412, 68, 106, C.lamp, 'class="flick" opacity=".75"') + P('M702 412l68 106M770 412l-68 106M736 412v106M702 465h68', 'none', `stroke="${C.n0}" stroke-width="6"`) +
      arch(185, 400, 130, 500, C.n0) + lantern(505, 300, .8) + person(505, 725, .62, C.n0) + P('M470 800l70 0l40 110H440Z', C.lamp, 'opacity=".13"'),

    shroud: () => R(0, 0, 1000, 1000, 'url(#wl)') + R(0, 560, 1000, 110, 'url(#zl)', 'opacity=".5"') + R(0, 670, 1000, 330, C.n0) + arch(390, 130, 220, 360, C.n3) + arch(405, 155, 190, 335, 'url(#sk)') + glow(780, 560, 330, .75) +
      P('M170 720q20-72 110-62q60-30 110 4q160-34 300 10q70 -24 110 8q30 10 34 40Z', C.pale) + P('M300 668q40 26 90 0M430 680q120-14 250 14M690 680q-20 20-10 40', 'none', 'stroke="#9fb1da" stroke-width="5"') + R(150, 720, 700, 26, C.n3) + R(180, 746, 18, 90, C.n3) + R(802, 746, 18, 90, C.n3) +
      R(768, 590, 24, 90, C.pale) + P('M780 540q20 30 0 48q-20-18 0-48', C.lamp, 'class="flick"'),

    cemetery: () => {
      const r = rnd(31); let g = '';
      for (let i = 0; i < 26; i++) { const y = 560 + i * 11, s = .5 + i * .035, x = r() * 1000; if (Math.abs(x - 500) < 190 && y > 660) continue; g += P(`M${x} ${y}h${46 * s}v${-52 * s}q${-23 * s} ${-34 * s} ${-46 * s} 0Z`, i % 3 ? '#a9bbe3' : '#8298cc', 'opacity=".85"'); }
      let p = ''; [[330, 700, .72], [400, 690, .78], [600, 690, .8], [668, 702, .7], [262, 720, .7], [735, 722, .72]].forEach(a => p += person(a[0], a[1], a[2], C.n0));
      return R(0, 0, 1000, 1000, 'url(#sk)') + P('M0 520Q250 380 520 480T1000 430V1000H0Z', '#1b2f60') + P('M640 450v-120h34v120zM634 330h46l-23-34z', '#1b2f60') + P('M0 580Q400 500 1000 590V1000H0Z', C.n2) + g + p + P('M380 800h240l40 80H340Z', C.n0) + P('M660 880q90-100 190-10l20 30H640Z', '#33426b');
    },

    court: () => {
      let t = ''; for (let i = 0; i < 4; i++) t += arch(170 + i * 172, 130, 144, 250, C.n0);
      let s = ''; const r = rnd(5); for (let i = 0; i < 18; i++) { const x = 330 + r() * 340, y = 900 + r() * 60; s += P(`M${x} ${y}q18-16 40-4q12 8 0 12h-38z`, i % 2 ? C.n3 : C.n0); }
      return R(0, 0, 1000, 1000, 'url(#wl)') + t + R(0, 395, 1000, 16, C.n3) + R(0, 411, 1000, 60, 'url(#zl)') + R(140, 471, 26, 400, C.n3) + R(834, 471, 26, 400, C.n3) +
        arch(180, 510, 190, 360, C.n0) + arch(630, 510, 190, 360, C.n0) + arch(392, 490, 216, 380, C.n3) + clock(500, 612, 72, 4, 40) + R(0, 870, 1000, 130, 'url(#zl)', 'opacity=".75"') + glow(275, 700, 170, .6) + glow(725, 700, 170, .6) + person(275, 800, .75, C.n2) + person(690, 800, .72, C.n2) + person(762, 806, .68, C.n1) + s;
    },

    workshop: () => {
      const r = rnd(99); let c = '';
      const at = [[230, 170, 46], [350, 130, 30], [455, 200, 56], [590, 140, 38], [700, 210, 50], [810, 150, 32], [190, 300, 30], [300, 310, 48], [570, 300, 36], [815, 310, 46], [400, 365, 30], [690, 370, 30], [205, 430, 44], [325, 450, 26], [800, 450, 30]];
      at.forEach(a => c += clock(a[0], a[1], a[2], r() * 12 | 0, r() * 60 | 0, { face: a[2] > 40 ? C.pale : '#a9bbe3', rim: r() > .5 ? C.n4 : C.n0 }));
      return R(0, 0, 1000, 1000, C.n2) + c + glow(500, 560, 430, .85) + R(0, 700, 1000, 300, C.n0) + R(0, 690, 1000, 18, C.n4) + P('M620 690l-70-150l-70-40', 'none', `stroke="${C.n0}" stroke-width="12"`) + P('M505 470l-70 50q-10 34 18 44l92-58Z', C.n0) + O(470, 540, 18, C.lamp) +
        clock(400, 666, 22, 3, 17) + R(700, 628, 44, 62, C.sky, 'opacity=".5" rx="4"') + R(700, 662, 44, 28, '#7a5a2c', 'rx="4"') + P('M240 690l70-8M262 676l66-2', 'none', `stroke="${C.sky}" stroke-width="5"`);
    },

    watch: () => {
      let k = ''; const r = rnd(12); for (let i = 0; i < 9; i++) { const a = i * .7 + r() * .4, l = 120 + r() * 110, x = 560 + Math.cos(a) * l * .5, y = 440 + Math.sin(a) * l * .5; k += `M560 440L${x + r() * 18 - 9} ${y + r() * 18 - 9}L${560 + Math.cos(a + .12) * l} ${440 + Math.sin(a + .12) * l}`; }
      return R(0, 0, 1000, 1000, C.n0) + glow(500, 500, 560, .5) + P('M190 640L500 260L830 600L520 900Z', '#c9d6f5') + P('M216 640L500 292L802 602L520 872Z', 'none', 'stroke="#3d8b6a" stroke-width="7" stroke-dasharray="4 12"') +
        P('M430 -20h140l-14 320H444zM444 700h112l14 330H430z', '#3a2a22') + R(722, 480, 44, 40, C.sky, 'rx="6"') + clock(500, 500, 205, 3, 17, { rim: '#8c9fcd', face: '#eef2fc' }) + `<path d="${k}" stroke="#51669c" stroke-width="3.5" fill="none" stroke-linejoin="bevel"/>`;
    },

    ledger: () => {
      let l = ''; for (let i = 0; i < 9; i++) l += P(`M545 ${350 + i * 42}H800`, 'none', 'stroke="#8ea1cf" stroke-width="2"') + (i < 6 ? P(`M790 ${342 + i * 42}q-14-16-28 0t-28-2t-30 2t-26 0${i % 2 ? 't-30 -2t-24 2' : ''}`, 'none', `stroke="${C.n2}" stroke-width="5"`) : '');
      return R(0, 0, 1000, 1000, C.n1) + glow(420, 420, 520, .7) + P('M170 270L500 300L830 270V800L500 830L170 800Z', '#23573f') + P('M190 285L500 312V810L190 780Z', '#e9eefb') + P('M810 285L500 312V810L810 780Z', '#dbe4f8') + P('M500 312l26 4l-8 60l12 50l-14 70l12 60l-12 80l10 60l-12 70l-14 38Z', '#b9c7ea') + l + P('M240 690q20-14 44 0t50 0t44-2t40 2', 'none', 'stroke="#c3cfec" stroke-width="6"');
    },

    photo: () => R(0, 0, 1000, 1000, C.n1) + glow(700, 300, 520, .75) + `<g transform="rotate(-5 500 500)">${R(200, 250, 600, 500, '#e6ecfa')}${R(228, 278, 544, 444, '#8ea1cf')}${R(290, 300, 420, 70, '#5f75ad')}${arch(420, 380, 170, 345, '#4a5f97')}` +
      [[370, '#26396b'], [500, '#1c2c57'], [632, '#26396b']].map(a => person(a[0], 660, .95, a[1], false) + O(a[0], 502, 33, '#c9d3ec')).join('') + P('M330 575Q500 530 672 575L668 600Q500 560 334 600Z', '#1c2c57') + '</g>',

    stairs: () => { let s = ''; for (let i = 0; i < 9; i++) s += R(250 + i * 62, 830 - (i + 1) * 70, 1000, 70, ['#172750', '#1c2f60'][i % 2]) + R(250 + i * 62, 830 - (i + 1) * 70, 1000, 9, C.n4); return R(0, 0, 1000, 1000, 'url(#wl)') + arch(690, 0, 220, 260, C.lamp, 'class="flick" opacity=".75"') + glow(760, 180, 480, .6) + s + R(0, 830, 1000, 170, 'url(#zl)') + P('M130 860h380l60 80H90Z', C.pale, 'opacity=".24"'); },

    kitchen: () => {
      let g = ''; for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const x = 205 + i * 34 + j * 14, y = 655 - j * 42; g += P(`M${x} ${y}h26l-4 42h-18z`, C.sky, 'opacity=".55"') + P(`M${x + 1} ${y + 9}h24`, 'none', `stroke="${C.lamp}" stroke-width="2.5"`); }
      return R(0, 0, 1000, 1000, 'url(#wl)') + R(0, 440, 1000, 120, 'url(#zl)', 'opacity=".8"') + arch(560, 150, 180, 250, 'url(#sk)') + lantern(400, 190, .9) + person(650, 770, 1.5, C.n0, false) + P('M610 470q40-60 82 0l14 70H592Z', '#c9d6f5') + R(0, 700, 1000, 300, C.n1) + R(0, 694, 1000, 16, C.n4) + g + P('M530 694v-70q0-30 30-30', 'none', `stroke="${C.sky}" stroke-width="10"`) + P('M562 596v98', 'none', `stroke="${C.pale}" stroke-width="5"`);
    },

    roof: () => {
      const r = rnd(44); let b = ''; for (let k = 0; k < 4; k++) for (let i = 0; i < 13; i++) { const w = 70 + r() * 50, x = i * 82 - 20, y = 470 + k * 62 + r() * 40; b += R(x, y, w, 600, ['#1b2f60', '#172750', '#12203f', '#0d1730'][k]); if (r() > .78) b += R(x + 22, y + 22, 11, 17, C.lamp, 'opacity=".55"'); }
      return R(0, 0, 1000, 1000, 'url(#sk)') + O(700, 210, 52, C.pale, 'opacity=".85"') + O(700, 210, 190, 'url(#bl)', 'opacity=".4"') + P('M0 480Q260 360 560 450T1000 400V700H0Z', '#1d3267') + P('M312 480V250h56v230zM304 250h72v-14h-72zM326 236v-44h28v44zM340 192l12-22l-12-18l-12 18z', C.n1) + b +
        R(0, 780, 1000, 220, C.n0) + R(660, 640, 190, 150, C.n1) + R(715, 680, 66, 90, C.lamp, 'class="flick" opacity=".85"') + glow(748, 725, 170, .6) + P('M180 660L620 690', 'none', `stroke="${C.sky}" stroke-width="3"`) + P('M330 671l150 10v112q-70 14-150-4Z', '#5a6da3') + P('M330 700l150 10M330 750l150 10', 'none', `stroke="${C.pale}" stroke-width="6" opacity=".6"`) + O(508, 832, 5, C.lamp, 'class="ember"');
    },

    candle: () => R(0, 0, 1000, 1000, C.n0) + glow(500, 450, 560, .85) + P('M170 720Q500 640 830 720V1000H170Z', C.n2) + R(474, 480, 52, 200, C.pale) + P('M500 380q42 60 0 100q-42-40 0-100', C.lamp, 'class="flick"') + P('M290 690h420l-30 34H320Z', '#8c9fcd') + [350, 612].map(x => P(`M${x} 620h46l-7 72h-32z`, C.sky, 'opacity=".65"') + P(`M${x + 3} 648h40l-5 44h-30z`, '#9a6c2d')).join('') + P('M280 800l90-36l60 24h60l60-24l90 36l-20 90l-50-14v130H350V876l-50 14Z', '#7fa3ec') + [0, 1, 2].map(i => O(460, 830 + i * 44, 6, C.pale)).join(''),

    bedroom: () => R(0, 0, 1000, 1000, 'url(#wl)') + arch(400, 120, 200, 320, C.n4) + arch(415, 145, 170, 295, 'url(#sk)') + P('M500 145v295M415 300h170', 'none', `stroke="${C.n4}" stroke-width="8"`) + R(0, 790, 1000, 210, C.n0) + R(190, 530, 26, 290, C.n0) + R(800, 620, 22, 200, C.n0) + P('M210 640Q240 610 340 616H800V770H210Z', C.pale) + P('M214 640q0-70 60-66q90-6 96 30q0 34-30 40Z', '#f3f6fe') + P('M430 616q16 80 0 154M470 660H800M470 690H800', 'none', 'stroke="#9fb1da" stroke-width="5"') + glow(690, 520, 260, .65) + R(640, 560, 120, 16, C.n4) + clock(700, 520, 34, 3, 11, { rim: C.lamp }),

    phone: () => phone('47', 'رسالة صوتية'),
    phone311: () => phone('03:11', 'الأربعاء'),
    phone0: () => R(0, 0, 1000, 1000, C.n0) + O(500, 500, 520, 'url(#bl)', 'opacity=".16"') + R(330, 190, 340, 620, '#03060f', 'rx="42"') + R(346, 206, 308, 588, '#0b1226', 'rx="30"') + R(470, 494, 60, 5, C.n3),

    clinic: () => R(0, 0, 1000, 1000, 'url(#wl)') + R(0, 560, 1000, 440, '#101c3a') + R(0, 552, 1000, 10, C.n3) + R(200, 200, 150, 200, '#a9bbe3') + P('M225 240h100M225 268h100M225 296h70', 'none', `stroke="${C.n3}" stroke-width="8"`) + R(660, 190, 170, 372, C.n0) + R(672, 202, 146, 360, '#e6ecfa', 'opacity=".85"') + O(745, 380, 210, 'url(#bl)', 'opacity=".5"') + clock(500, 270, 58, 3, 11) +
      [0, 1, 2, 3].map(i => R(215 + i * 108, 590, 92, 92, C.n4, 'rx="8"') + R(215 + i * 108, 692, 92, 18, C.sky, 'rx="5" opacity=".7"') + R(224 + i * 108, 710, 8, 84, C.n0) + R(290 + i * 108, 710, 8, 84, C.n0)).join('') + P('M672 562h146l90 438H560Z', C.sky, 'opacity=".13"') + person(370, 735, .72, C.n0, false) + O(370, 590, 30, C.n0),

    warehouse: () => { const r = rnd(17); let b = '', z = ''; for (let i = 0; i < 6; i++) { const y = 60 + i * 52; b += P(`M0 ${y}L1000 ${y + 14}v28L0 ${y + 30}Z`, '#05080f'); for (let j = 0; j < 16; j++) b += R(r() * 1000, y + 8 + r() * 20, 30, 4, '#33426b', 'opacity=".6"'); }
      const cols = ['#8e3b3b', '#2f6b52', '#b98a3a', '#3257ac', '#6a3f7a']; for (let i = 0; i < 5; i++) { const x = 175 + i * 134; z += R(x, 420, 116, 360, cols[i]) + R(x + 12, 434, 92, 332, 'none', 'stroke="#f0dcb4" stroke-width="4" opacity=".7"'); for (let k = 0; k < 4; k++) z += P(`M${x + 58} ${458 + k * 78}l30 32l-30 32l-30-32Z`, '#f0dcb4', 'opacity=".75"') + P(`M${x + 58} ${474 + k * 78}l15 16l-15 16l-15-16Z`, cols[(i + 2) % 5]); }
      return R(0, 0, 1000, 1000, C.n2) + b + R(0, 370, 1000, 10, C.n4) + z + R(0, 800, 1000, 200, C.n0) + lantern(500, 330, .9) + person(500, 810, .95, C.n0); },

    fire: () => R(0, 0, 1000, 1000, '#120a12') + glow(500, 560, 620, 1) + R(170, 180, 660, 700, '#0a0810') + arch(370, 330, 260, 550, '#3a1512') + P('M385 880V560q30-90 60 0q10-150 62-230q36 100 40 200q30-60 62 40V880Z', '#d9612c', 'class="flick"') + P('M420 880V660q30-60 46 10q20-130 50-170q20 90 26 170q20-40 36 20V880Z', C.lamp, 'class="flick"') + P('M370 880V470M435 880V380M500 880V340M565 880V380M630 880V470M370 560H630M370 700H630', 'none', 'stroke="#0a0810" stroke-width="13"') + R(474, 690, 52, 56, '#0a0810', 'rx="6"') + P('M484 692v-18q16-22 32 0v18', 'none', 'stroke="#0a0810" stroke-width="9"') + R(0, 880, 1000, 120, '#07060b') + P('M220 180q60-120 200-90t180-50t200 30v110Z', '#2a2230', 'opacity=".7"'),

    villa: () => R(0, 0, 1000, 1000, 'url(#wl)') + R(200, 150, 400, 430, 'url(#sk)') + P('M200 150h400v430H200zM333 150v430M466 150v430', 'none', `stroke="${C.n4}" stroke-width="12"`) + P('M250 580q10-120 40-160q34 60 36 160zM480 580q10-90 36-130q30 50 30 130z', C.n0) + clock(720, 260, 62, 4, 40) + R(0, 760, 1000, 240, C.n0) + R(160, 770, 690, 70, '#1c2f60') + glow(800, 470, 260, .7) + R(794, 480, 10, 290, C.n4) + P('M750 480l26-80h46l26 80z', C.lamp, 'class="flick"') + P('M400 800V640q0-60 60-60h80q60 0 60 60v160z', C.n4) + R(376, 690, 40, 120, C.n3, 'rx="14"') + R(584, 690, 40, 120, C.n3, 'rx="14"') + R(645, 730, 130, 12, C.sky) + R(704, 742, 10, 76, C.sky) + [0, 1, 2, 3, 4].map(i => R(652 + i * 24, 698 + (i % 2) * 6, 17, 32 - (i % 2) * 6, ['#e6ecfa', '#c24a4a'][i % 2], 'rx="3"')).join(''),

    tannery: () => { const r = rnd(8), co = ['#a33b2e', '#d79a35', '#3257ac', '#e6ecfa', '#7a4a2c', '#b5653a', '#2f6b52']; let v = '', h = ''; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const w = 62 + j * 14, x = 500 + (i - 4) * (w + 12), y = 600 + j * 74; v += `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 5}" ry="${24 + j * 4}" fill="#8298cc"/><ellipse cx="${x}" cy="${y + 2}" rx="${w / 2 - 3}" ry="${18 + j * 3}" fill="${co[r() * 7 | 0]}" opacity=".85"/>`; } for (let i = 0; i < 9; i++) h += R(i * 118 - 20, 330 + r() * 90, 122, 300, i % 2 ? '#1b2f60' : '#172750');
      return R(0, 0, 1000, 1000, 'url(#sk)') + h + R(0, 540, 1000, 460, '#33426b') + v + P('M560 300H840V350H540Z', '#2f6b52') + R(560, 350, 290, 130, C.n1) + person(640, 285, .5, C.n0, false) + O(640, 184, 17, C.n0) + R(730, 200, 46, 100, C.n1); },

    airport: () => R(0, 0, 1000, 1000, C.n1) + R(0, 180, 1000, 440, 'url(#sk)') + glow(760, 620, 320, .5, '') + P('M0 180h1000M0 620h1000M250 180v440M500 180v440M750 180v440', 'none', `stroke="${C.n0}" stroke-width="14"`) + P('M290 470q0-34 60-36h330q60 6 74 36q-10 24-70 26H340q-44-2-50-26Z', C.pale) + P('M300 440l-46-84h44l58 78zM470 480l-70 96h44l140-96z', C.sky) + [0, 1, 2, 3, 4, 5, 6].map(i => O(410 + i * 38, 456, 7, C.n2)).join('') + R(380, 60, 240, 76, C.n0, 'rx="6"') + `<text x="500" y="116" text-anchor="middle" font-family="Amiri, serif" font-size="52" font-weight="700" fill="${C.lamp}">08:50</text>` + R(0, 760, 1000, 240, C.n0) + person(500, 800, 1.05, C.n0, false) + O(500, 610, 36, C.n0) + R(585, 770, 84, 96, C.n4, 'rx="8"') + P('M610 770v-26h34v26', 'none', `stroke="${C.n4}" stroke-width="8"`),

    shop20: () => { const r = rnd(5); let c = ''; [[230, 190, 44], [345, 150, 30], [450, 215, 52], [700, 180, 46], [812, 250, 32], [210, 330, 32], [330, 320, 44], [800, 390, 44], [225, 455, 38]].forEach(a => c += clock(a[0], a[1], a[2], 4, 40, { rim: r() > .5 ? C.n4 : C.n0 })); return R(0, 0, 1000, 1000, C.n2) + c + glow(560, 500, 480, .9) + R(0, 730, 1000, 270, C.n0) + person(560, 750, 1.55, C.n0, false) + O(560, 466, 56, C.n0) + P('M506 451q10-52 56-52t52 52q-50-26-108 0Z', '#c9d3ec') + R(0, 722, 1000, 16, C.n4) + P('M640 590q60-20 20-115', 'none', `stroke="${C.n0}" stroke-width="38" stroke-linecap="round"`) + R(618, 428, 26, 78, C.sky, 'rx="6"') + clock(390, 694, 26, 4, 40, { rim: C.lamp }); },
  };
  function phone(big, small) {
    let w = ''; const r = rnd(3); for (let i = 0; i < 22; i++) { const h = 8 + r() * 56; w += R(382 + i * 11, 640 - h / 2, 5, h, C.sky); }
    return R(0, 0, 1000, 1000, C.n0) + O(500, 500, 520, 'url(#bl)', 'opacity=".45"') + R(330, 190, 340, 620, '#03060f', 'rx="42"') + R(346, 206, 308, 588, C.n2, 'rx="30"') +
      `<g text-anchor="middle" font-family="Amiri, serif" fill="${C.pale}"><text x="500" y="330" font-size="66" font-weight="700">با</text><text x="500" y="386" font-size="28" fill="${C.sky}">${small}</text><text x="500" y="520" font-size="${big.length > 3 ? 104 : 120}" font-weight="700" fill="${C.lamp}">${big}</text></g>` + w + O(500, 730, 30, '#c24a4a');
  }
  window.ART = k => wrap((A[k] || A.clock440)());
  window.ART.keys = Object.keys(A);
})();
