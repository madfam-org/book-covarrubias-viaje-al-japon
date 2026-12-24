// Where the transit of 1874 could be seen: the half of the Earth lit at its beginning, the half lit at its end, and what they share.
// No dependency: the figure's folder is all it needs. Made from its source by the edition's figure kit.
(() => {
  'use strict';

  // ---- Drawing: each function returns a piece of SVG, as text. The live figure and its still plates use the same ones. ----

  const SANS = "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', sans-serif";
  const SERIF = "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, 'Iowan Old Style', Georgia, serif";
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const at = (v) => String(Math.round(v * 100) / 100);
  const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== false).map(([k, v]) => ` ${k}="${esc(typeof v === 'number' ? at(v) : v)}"`).join('');
  const tag = (name, o, inside) => `<${name}${attrs(o)}${inside === undefined ? ' /' : ''}>${inside === undefined ? '' : `${inside}</${name}>`}`;
  const line = (x1, y1, x2, y2, o = {}) => tag('line', { x1, y1, x2, y2, stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const circle = (cx, cy, r, o = {}) => tag('circle', { cx, cy, r, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const path = (d, o = {}) => tag('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const poly = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')} Z`, o);
  /** `s` is marked-up text already: plain words go through `esc` first. */
  const text = (x, y, s, o = {}) => tag('text', { x, y, 'font-family': SANS, 'font-size': 14, fill: 'currentColor', ...o }, s);
  const QUIET = '#5d6470';

  // ---- Shared by the figures of the voyage: points, arrows, words, and the frame of a figure. ----

  const RAD = Math.PI / 180;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const inner = (a, b) => a[0] * b[0] + a[1] * b[1];
  const outer = (a, b) => a[0] * b[1] - a[1] * b[0];
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const unit = (v) => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n]; };
  /** From `a`, `d` along the direction `deg`: 0 looks right and 90 looks up. */
  const polar = (a, deg, d) => [a[0] + Math.cos(deg * RAD) * d, a[1] - Math.sin(deg * RAD) * d];
  /** Where the line through `a` along `u` meets the line through `c` along `v`. */
  const cross = (a, u, c, v) => add(a, u, outer(sub(c, a), v) / outer(u, v));
  /** The foot of the perpendicular let fall from `q` on the line through `a` along `u`. */
  const foot = (q, a, u) => add(a, u, inner(sub(q, a), u) / inner(u, u));
  const area = (...c) => Math.abs(c.reduce((sum, a, i) => sum + outer(a, c[(i + 1) % c.length]), 0)) / 2;
  const curve = (f, from, to, n = 72) => Array.from({ length: n + 1 }, (_, i) => f(from + ((to - from) * i) / n));
  const trace = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')}`, { 'stroke-linejoin': 'round', ...o });
  const BOLD = { 'stroke-width': 2.6, 'stroke-linecap': 'round' };
  const THIN = { 'stroke-width': 0.8 };
  const DOTS = { 'stroke-width': 0.9, 'stroke-dasharray': '3 4' };
  const WASH = { fill: 'currentColor', 'fill-opacity': 0.1, stroke: 'none' };
  const spot = (a, r = 2.8) => circle(a[0], a[1], r, { fill: 'currentColor', stroke: 'none' });
  const seg = (a, b, o = {}) => line(a[0], a[1], b[0], b[1], o);
  /** A line with its head at `b`. */
  function arrow(a, b, o = {}) {
    const d = far(a, b);
    if (d < 3) return '';
    const u = unit(sub(b, a));
    const h = Math.min(9, d * 0.6);
    const back = add(b, u, -h);
    const n = [-u[1] * h * 0.42, u[0] * h * 0.42];
    return seg(a, back, { 'stroke-width': 2, ...o }) + poly([b, add(back, n), add(back, n, -1)], { fill: o.stroke ?? 'currentColor', stroke: 'none' });
  }

  const SIDE = { n: [0, -9], s: [0, 20], e: [13, 6], w: [-13, 6], ne: [11, -6], nw: [-11, -6], se: [12, 18], sw: [-12, 18] };
  const num = (v, d = 2) => String(Number(v.toFixed(d)));
  /** A whole number in groups of three: 1,250. */
  const grouped = (v) => { const w = String(Math.round(v)); return w.replace(/\B(?=(\d{3})+$)/g, ','); };
  const deg = (v, d = 1) => `${num(v, d)}°`;
  /** A whole number of any size in groups of three. */
  const big = (v) => { const w = String(v < 0n ? -v : v); return (v < 0n ? '−' : '') + (w.length > 4 ? w.replace(/\B(?=(\d{3})+$)/g, ',') : w); };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const box = (x, y, width, height, o = {}) => tag('rect', { x: at(x), y: at(y), width: at(width), height: at(height), fill: 'none', stroke: 'currentColor', ...o });
  const word = (x, y, q, o = {}) => text(x, y, q, { 'font-size': 13, 'text-anchor': 'middle', ...o });
  const letter = (x, y, q, o = {}) => text(x, y, q, { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 17, 'text-anchor': 'middle', ...o });

  const toward = (a) => [Math.cos(a * RAD), -Math.sin(a * RAD)];
  const course = (d) => Math.atan2(-d[1], d[0]) / RAD;
  const LAND = '#e6dcc3'; const SEA = '#d6e6f3'; const ROCK = '#8a6f4d';
  const HI = '#c2452d'; const WATER = '#2f7bd0'; const LEAF = '#3d8b4f'; const GOLD = '#b08a00';
  const STONE = { fill: 'currentColor', 'fill-opacity': 0.07, 'stroke-width': 1.3 };
  const DARK = { fill: 'currentColor', 'fill-opacity': 0.75, stroke: 'none' };
  const MARK = { stroke: HI, 'stroke-width': 2.2 };
  const small = (x, y, q, o = {}) => text(x, y, q, { 'font-size': 12, 'text-anchor': 'middle', ...o });
  /** A measure: a thin line from a to b with a stroke at each end, and its words at the side. `off` moves the words from the middle. */
  function dim(a, b, q, off = [0, -6], o = {}) {
    const u = far(a, b) < 1e-6 ? [1, 0] : unit(sub(b, a)); const n = [-u[1] * 4, u[0] * 4]; const m = mix(a, b, 0.5);
    return seg(a, b, { 'stroke-width': 0.9, ...o }) + [a, b].map((c) => seg(add(c, n), add(c, n, -1), { 'stroke-width': 0.9, ...o })).join('') + (q ? small(m[0] + off[0], m[1] + off[1], esc(q), Math.abs(off[0]) > 6 ? { 'text-anchor': off[0] > 0 ? 'start' : 'end' } : {}) : '');
  }
  const arc = (c, r, from, to, o = {}) => trace(curve((a) => polar(c, a, r), from, to, 40), o);
  /** A small standing figure of a person, `h` high, feet at (x, y). */
  const person = (x, y, h, c = 'currentColor') => circle(x, y - h * 0.86, h * 0.14, { fill: c, stroke: 'none' }) + tag('rect', { x: at(x - h * 0.13), y: at(y - h * 0.7), width: at(h * 0.26), height: at(h * 0.38), rx: at(h * 0.08), fill: c }) + path(`M ${at(x - h * 0.2)} ${at(y - h * 0.66)} L ${at(x - h * 0.24)} ${at(y - h * 0.36)} M ${at(x + h * 0.2)} ${at(y - h * 0.66)} L ${at(x + h * 0.24)} ${at(y - h * 0.36)} M ${at(x - h * 0.07)} ${at(y - h * 0.36)} L ${at(x - h * 0.07)} ${at(y)} M ${at(x + h * 0.07)} ${at(y - h * 0.36)} L ${at(x + h * 0.07)} ${at(y)}`, { stroke: c, 'stroke-width': at(h * 0.085), 'stroke-linecap': 'round' });

  const sup = (n) => (n === 1 ? '' : String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));
  const said1 = (list, and = 'y') => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} ${and} ${list[list.length - 1]}`);
  /** Words on a drawing, with a pale edge so that they are read over a line. */
  const label = (x, y, q, o = {}) => text(x, y, esc(q), { 'font-size': 12, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'paint-order': 'stroke', ...o });
  /** A round mark with its letter or number. */
  const badge = (x, y, q, o = {}) => circle(x, y, 8.5, { fill: '#fff', 'stroke-width': 1.2, ...o }) + small(x, y + 4.2, q, { 'font-size': 11.5 });
  /** Between the points of a list, by straight lines: the height at `x` of a slope given by its corners. */
  const along = (list, x) => { if (x <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i += 1) if (x <= list[i][0]) return list[i - 1][1] + ((list[i][1] - list[i - 1][1]) * (x - list[i - 1][0])) / (list[i][0] - list[i - 1][0]); return list[list.length - 1][1]; };
  /** A colour between two others, each given as red, green and blue. */
  const blend = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
  /** The same chance every time: numbers from 0 to 1, one after another, from a beginning. */
  const dice = (seed) => { let v = seed % 2147483647 || 1; return () => { v = (v * 48271) % 2147483647; return v / 2147483647; }; };
  /** A number between two others, 0 at the first and 1 at the second. */
  const part = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const LANGS = ['es-MX'];
  /** The book is in Spanish; the summary and the names of the plates are given in English too. */
  function FIG(spec) {
    const sliders = spec.sliders ?? []; const selects = spec.selects ?? []; const checks = spec.checks ?? []; const steps = spec.steps;
    const list = [...sliders, ...(steps ? [{ key: 'step', min: 0, max: steps.max, step: 1, at: steps.at ?? steps.max }] : [])];
    const [w, h] = spec.size;
    const one = (q, t) => (Array.isArray(q) ? q[t.lang === 'en' ? 0 : 1] : q);
    const words = { en: { back: 'Back', next: 'Next', again: 'From the start', run: 'Run', stop: 'Stop' }, 'es-MX': { back: 'Atrás', next: 'Siguiente', again: 'Desde el principio', run: 'Mover', stop: 'Parar' } };
    const texts = Object.fromEntries(LANGS.map((lang) => [lang, { lang, title: spec.title, ...words[lang], count: (k, n) => `${Math.ceil(k)} / ${n}` }]));
    const draw = (s, t) => [spec.draw(spec.place(s, t.lang), s, t.lang)].flat(4).filter(Boolean).join('');
    const measured = (s, t) => { const p = spec.place(s, t.lang); return spec.measure ? spec.measure(p, s, t.lang) : p; };
    return {
      spec, about: spec.about, size: spec.size, minHeightPx: Math.ceil((448 * h) / w + 56 + 46 * (sliders.length + selects.length + checks.length + (steps ? 1 : 0)) + 8), says: true,
      defaults: Object.fromEntries([...list, ...selects, ...checks].map((c) => [c.key, c.at])),
      parameters: { ...Object.fromEntries(list.map((c) => [c.key, { type: 'number', min: c.min, max: c.max, default: c.at, step: c.step ?? 1 }])), ...Object.fromEntries(selects.map((c) => [c.key, { type: 'enum', values: c.values, default: c.at }])), ...Object.fromEntries(checks.map((c) => [c.key, { type: 'boolean', default: c.at }])) },
      glide: list.map((c) => c.key), glideMs: spec.glideMs ?? 700, text: texts, draw,
      say: (s, t) => one(spec.say(measured(s, t), s), t),
      rows: (s, t) => spec.rows(measured(s, t), s).map((r) => Object.fromEntries(spec.table.map((q, i) => [one(q, t), one(r[i], t)]))),
      controls: [
        ...selects.map((c) => ({ type: 'select', key: c.key, label: (t) => one(c.label, t), options: (t) => c.values.map((v, i) => [v, one(c.names[i], t)]), when: c.when, also: c.also })),
        ...sliders.map((c) => ({ type: 'range', key: c.key, min: c.min, max: c.max, step: c.step ?? 1, when: c.when, label: (t, s) => one(typeof c.label === 'function' ? c.label(s) : c.label, t), value: (t, s) => (c.tell ? String(one(c.tell(s[c.key], s), t)) : String(s[c.key])) })),
        ...checks.map((c) => ({ type: 'check', key: c.key, label: (t) => one(c.label, t), when: c.when })),
        ...(steps ? [{ type: 'steps', key: 'step', max: steps.max, everyMs: steps.everyMs ?? 1300, words: (t) => t }] : []),
      ],
      summary: { en: spec.summary[0], 'es-MX': spec.summary[1] }, plates: spec.plates.map(([id, params, en, es]) => ({ id, params, label: { en, 'es-MX': es } })),
    };
  }

  // ---- The transit of 1874, as he saw it, and the bodies in it ----
  /** Hours of mean time at Nogue-no-yama, counted from noon of 9 December: his six moments. */
  const hms = (h, m, s) => h + m / 60 + s / 3600;
  const HIS = [hms(-1, 4, 7.0), hms(-1, 29, 24.6), hms(-1, 30, 25.6), hms(3, 21, 1.4), hms(3, 21, 45.4), hms(3, 47, 55.5)];
  /** Those of Jimenez at the Bluff, in the time of the Bluff. */
  const OTHER = [hms(-1, 3, 59.0), hms(-1, 29, 50.0), hms(-1, 30, 43.5), hms(3, 21, 20.9), hms(3, 21, 50.9), hms(3, 48, 4.0)];
  const EAST = 4.95; // seconds of time from one camp to the other
  /** Half the breadth of the Sun and of Venus on that day, in seconds of arc; the least distance of their centres; the speed of Venus across the Sun, in seconds of arc in an hour. */
  const SUN = 959.63 / 0.98474; const VENUS = 8.34 / 0.26437; const LEAST = 829; const SPEED = 241.3; const MID = (HIS[0] + HIS[5] + HIS[1] + HIS[4]) / 4;
  /** Where Venus is, in seconds of arc from the centre of the Sun: to the west and to the north. Its way climbs 14.7 degrees to the north. */
  const CLIMB = 14.7;
  const venusAt = (t) => { const w = (t - MID) * SPEED; const c = Math.cos(CLIMB * RAD); const n = Math.sin(CLIMB * RAD); return [w * c - LEAST * n, w * n + LEAST * c]; };
  /** A clock: hours counted from noon. */
  const clock = (t, sec = false) => { const s = Math.round(((t + 24) % 24) * (sec ? 3600 : 60)); const h = Math.floor(s / (sec ? 3600 : 60)); const m = sec ? Math.floor((s % 3600) / 60) : s % 60; const civil = (h + 12) % 24; return `${civil}:${String(m).padStart(2, '0')}${sec ? `:${String(s % 60).padStart(2, '0')}` : ''}`; };
  const fixed = (v, d = 1) => v.toFixed(d);
  const left = (x, y, q, o = {}) => text(x, y, q, { 'font-size': 12.5, ...o });
  const GOLDEN = { fill: '#f2c14e', 'fill-opacity': 0.55, stroke: '#b08a00', 'stroke-width': 1.4 };
  const BLACK = { fill: 'currentColor', stroke: 'none' };
  const bar = (x, y, w, h, c, o = {}) => box(x, y, Math.max(0, w), h, { fill: c, 'fill-opacity': 0.55, stroke: c, 'stroke-width': 1, ...o });

  /** Land by its outlines, in tenths of a degree, longitudes counted eastward from Greenwich. From Natural Earth, public domain. */
  const EARTH = [[1432,-120,1464,-190,1532,-260,1529,-314,1495,-378,1464,-391,1449,-379,1414,-384,1393,-354,1382,-356,1381,-342,1369,-352,1378,-326,1356,-349,1342,-325,1311,-315,1165,-350,1150,-343,1157,-317,1133,-262,1142,-263,1140,-219,1210,-196,1261,-140,1296,-151,1306,-124,1327,-121,1320,-112,1365,-120,1355,-149,1402,-177,1422,-109],[216,786,249,778,224,773,202,785],[2619,-719,2644,-721,2630,-726,2577,-721],[1519,-43,1521,-55,1505,-63,1484,-58],[965,811,979,808,972,802,916,803],[977,802,1001,798,994,788,931,795],[1029,793,1053,785,994,780],[1400,758,1453,756,1421,757,1431,750,1381,748,1370,753,1376,760],[1733,-349,1761,-376,1785,-377,1757,-414,1738,-394,1749,-371],[1731,-413,1744,-411,1731,-439,1683,-464,1665,-460,1670,-451,1710,-429,1725,-406],[1260,93,1266,72,1255,57,1235,78,1220,69,1223,80],[1211,186,1225,171,1218,142,1238,129,1201,149],[1335,-7,1350,-33,1379,-15,1453,-44,1478,-63,1470,-69,1486,-91,1508,-102,1438,-80,1411,-92,1389,-82,1373,-49,1338,-31,1329,-41,1320,-28,1339,-21,1310,-14],[1249,10,1203,4,1207,-14,1234,-8,1214,-19,1229,-44,1216,-48,1209,-36,1203,-29,1197,-57,1188,-32,1203,10],[1074,-60,1125,-69,1143,-86,1065,-74,1053,-67],[965,52,1035,5,1047,-26,1056,-25,1058,-57,1045,-58,955,48,953,56],[1168,67,1193,54,1171,36,1190,10,1179,11,1153,-39,1103,-30,1089,9,1096,20,1112,14],[678,762,566,733,538,737,553,744,612,763],[553,733,564,732,553,719,576,707,536,710,514,719],[1428,544,1447,488,1430,491,1433,466,1418,465,1417,523],[1438,441,1458,434,1432,420,1405,426,1412,418,1398,424,1414,433,1417,454],[1412,414,1420,394,1404,352,1368,351,1357,335,1354,347,1340,345,1310,343,1383,372],[495,-124,505,-154,472,-248,440,-250,439,-209,444,-162,471,-154],[2009,-798,1958,-793,1971,-787],[2897,-797,2883,-792,2906,-787,2933,-784],[-452,-788,-435,-789,-435,-802,-523,-801,-491,-780,-446,-780,-439,-785],[2899,-692,2917,-709,2908,-725,2847,-716,2901,-711,2879,-692],[2908,-527,2947,-548,2891,-544,2910,-544,2895,-532],[2782,232,2858,203,2832,199,2782,227,2751,219],[209,802,271,801,229,792,183,799],[168,799,214,787,167,766,140,775,169,779,137,780,167,786,132,782,107,798,163,790],[2328,506,2366,487,2339,494,2321,501],[2880,197,2917,186,2889,181,2855,184,2876,186,2866,197],[-31,585,-41,576,-18,575,-38,561,17,525,3,508,-56,501,-38,515,-53,519,-27,533,-30,550,-49,547,-46,559,-57,553,-52,568,-61,567,-50,586],[-72,551,-55,545,-63,522,-98,523,-88,527,-99,526,-89,532,-101,543],[1802,689,1859,662,1863,671,1902,661,1885,655,1872,657,1867,643,1809,664,1800,651],[-155,662,-136,650,-183,635,-227,638,-216,646,-240,649,-224,652,-245,655,-229,664,-211,653],[2734,710,2752,710,2741,720,2757,728,2745,731,2778,737,2797,728,2791,719,2831,727,2857,720,2850,712,2885,715,2874,708,2893,711,2886,701,2915,706,2899,700,2933,692,2907,689,2960,676,2958,651,2946,658,2956,663,2913,662,2937,648,2956,637,2949,626,2911,637,2937,619,2867,646,2822,644,2827,655,2864,655,2856,662,2878,673,2867,684,2834,687,2843,693,2809,706,2791,697,2712,705,2729,710,2702,715,2708,731,2749,738,2733,728,2750,714],[2905,830,2960,828,2960,818,2814,791,2856,787,2783,775,2817,766,2704,765,2732,772,2722,778,2767,776,2750,783,2732,788,2782,790,2735,803,2795,796,2770,803,2831,814,2749,805,2767,811,2684,817],[-640,598,-606,551,-574,546,-603,533,-574,542,-557,522,-601,503,-640,503,-640,460,-610,453,-636,445,-640,454,-640,105,-619,107,-629,105,-608,94,-616,86,-592,81,-572,55,-544,59,-518,46,-499,14,-510,1,-527,-16,-509,-9,-493,-17,-496,-27,-473,-6,-447,-17,-447,-32,-400,-29,-355,-51,-350,-84,-389,-128,-392,-177,-410,-220,-487,-254,-488,-286,-520,-321,-506,-304,-513,-300,-542,-347,-578,-345,-582,-325,-585,-343,-567,-370,-582,-384,-623,-388,-640,-429],[2657,718,2698,683,2720,688,2726,672,2751,688,2745,698,2787,691,2774,684,2786,672,2774,666,2752,670,2762,662,2733,665,2740,661,2725,653,2686,659,2730,651,2698,636,2663,641,2693,631,2668,624,2650,591,2668,587,2672,569,2776,551,2791,511,2811,512,2803,547,2835,564,2815,587,2827,600,2819,624,2905,610,2893,600,2907,593,2898,588,2916,587,2910,579,2940,584,2952,603,2960,598,2960,503,2890,485,2900,477,2853,450,2946,493,2957,484,2933,480,2953,477,2960,445,2939,438,2959,450,2954,459,2898,438,2890,423,2901,417,2860,412,2841,372,2841,395,2837,381,2830,389,2837,371,2827,373,2845,358,2833,362,2842,358,2830,355,2836,348,2785,311,2796,253,2763,299,2737,305,2698,304,2706,290,2652,298,2622,275,2622,220,2642,188,2685,185,2698,211,2732,214,2711,159,2766,152,2761,113,2779,89,2809,95,2832,79,2848,108,2884,124,2884,90,2900,122,2919,105,2960,107,2960,-411,2948,-411,2960,-429,2924,-461,2942,-479,2910,-500,2905,-516,2916,-524,2887,-539,2876,-534,2888,-528,2869,-532,2885,-526,2860,-526,2875,-523,2849,-507,2862,-509,2854,-480,2866,-481,2843,-467,2860,-454,2862,-466,2873,-446,2877,-415,2860,-410,2868,-369,2885,-327,2896,-184,2841,-146,2787,-47,2803,-26,2790,-22,2799,8,2829,39,2822,81,2806,90,2792,72,2744,99,2725,134,2566,183,2462,316,2451,319,2454,302,2506,235,2500,229,2450,277,2460,284,2425,333,2394,346,2375,375,2385,381,2363,389,2355,428,2368,462,2353,484,2374,471,2371,494,2323,512,2330,528,2319,518,2315,539,2297,537,2304,555,2279,556,2284,562,2261,585,2122,612,2083,592,2086,607,2109,609,2104,615,2015,561,1967,548,2025,575,2032,591,1979,586,1981,607,1961,598,1946,605,1964,609,1938,617,1956,632,1991,637,1991,648,1939,646,1919,657,1998,664,1932,684,2035,714,2247,687,2320,706,2345,694,2354,702,2450,689,2460,684,2449,678,2499,680,2527,664,2520,678,2542,686,2517,686,2625,676,2613,684,2622,685,2640,682,2642,666,2666,694,2639,698,2635,711],[2600,739,2628,738,2616,729,2636,726,2608,714,2573,728,2599,729,2585,735],[2751,653,2797,638,2765,641,2728,636,2742,658],[2805,737,2839,729,2807,728,2792,734],[2623,765,2620,750,2581,759],[2566,793,2604,786,2608,779,2589,782,2551,784,2566,787,2546,793],[2681,811,2750,793,2694,781,2658,790,2687,794,2632,801],[2657,769,2711,755,2797,756,2806,749,2797,746,2769,746,2685,747,2669,764,2631,767],[2444,774,2405,760,2376,764],[2517,761,2544,759,2530,749,2445,751,2424,753,2449,757,2428,756,2444,764],[2668,742,2696,739,2660,721,2648,720,2644,737],[2626,696,2647,688,2611,689],[2455,726,2500,730,2522,716,2518,731,2535,732,2555,711,2590,701,2570,694,2471,685,2435,694,2484,703,2416,710,2447,715,2418,714,2416,725],[2403,741,2446,734,2394,715,2360,717,2342,720,2362,738,2353,743],[-555,515,-568,496,-536,493,-529,470,-593,477],[-300,836,-217,827,-299,821,-213,821,-231,808,-114,815,-202,800,-190,792,-217,777,-183,769,-226,767,-195,758,-222,751,-193,745,-223,743,-205,735,-276,731,-220,729,-267,727,-220,717,-215,705,-272,716,-257,712,-291,704,-222,701,-323,684,-346,664,-402,656,-416,643,-406,637,-429,627,-421,619,-433,605,-481,607,-503,625,-515,640,-503,642,-517,642,-501,647,-519,642,-525,653,-511,658,-534,660,-512,669,-535,661,-524,669,-539,671,-506,675,-537,675,-515,681,-534,683,-509,687,-503,700,-545,707,-510,710,-537,724,-556,716,-547,729,-585,757,-640,762,-640,810],[2960,762,2906,763,2919,767,2889,771,2937,775,2908,775,2873,784,2942,792,2958,801,2928,803,2960,810],[-570,-634,-617,-650,-623,-659,-610,-663,-640,-666,-640,-685,-610,-712,-623,-720,-600,-730,-620,-731,-607,-743,-640,-752,-640,-815,-622,-816,-640,-823,-605,-822,-627,-825,-610,-834,-236,-800,-362,-785,-289,-764,-183,-754,-146,-739,-164,-734,-115,-724,-124,-714,-103,-709,-5,-717,131,-701,265,-710,326,-700,335,-687,389,-702,402,-688,466,-673,484,-680,485,-670,537,-659,570,-665,562,-673,696,-678,691,-699,673,-703,686,-704,665,-731,673,-733,793,-681,1027,-659,1095,-669,1131,-658,1156,-668,1140,-674,1354,-661,1437,-669,1446,-671,1440,-679,1471,-684,1539,-683,1622,-710,1704,-714,1702,-726,1684,-724,1695,-731,1665,-729,1677,-734,1648,-734,1654,-746,1609,-753,1628,-758,1625,-770,1640,-782,1670,-787,1617,-785,1586,-804,1636,-821,1613,-825,1800,-844,1800,-900,-640,-900,-640,-652],[2960,-666,2944,-681,2960,-685,2960,-756,2828,-766,2871,-777,2784,-778,2821,-787,2762,-780,2791,-795,2838,-794,2803,-800,2849,-809,2960,-815,2939,-820,2960,-823,2960,-900,1800,-900,1800,-844,2035,-852,1858,-828,2006,-835,2070,-824,2035,-812,2119,-809,2094,-804,2118,-798,2016,-776,2143,-775,2103,-764,2246,-747,2454,-739,2467,-745,2459,-750,2488,-742,2498,-745,2486,-752,2612,-753,2571,-738,2611,-736,2569,-727,2712,-727,2778,-739,2796,-729,2830,-738,2907,-732,2932,-721,2913,-694,2930,-692,2925,-671,2960,-652],[180,593,162,586,160,562,129,554,106,598,82,581,56,586,64,595,52,596,70,605,51,596,50,610,76,612,49,619,114,638,96,638,183,695,247,710,410,677,412,668,387,661,319,672,374,638,369,652,398,646,422,665,441,660,433,687,459,685,467,678,449,674,465,668,538,690,597,684,609,698,685,683,691,690,669,696,666,711,694,730,716,729,728,727,719,715,736,685,715,667,690,668,721,663,751,689,789,676,776,678,777,689,738,692,743,706,731,714,748,728,757,713,790,710,760,719,785,724,831,717,822,706,831,701,835,717,806,736,867,731,876,738,858,746,870,752,995,758,989,765,1040,777,1139,759,1051,728,1103,740,1130,739,1137,726,1141,736,1225,729,1245,738,1291,731,1293,721,1277,724,1310,707,1327,719,1400,715,1391,723,1408,729,1587,709,1609,685,1632,697,1705,688,1705,701,1800,690,1800,651,1745,647,1782,644,1791,623,1770,628,1704,600,1637,600,1620,581,1632,578,1633,562,1567,510,1560,567,1637,609,1654,624,1644,627,1602,606,1603,619,1571,617,1543,598,1552,592,1426,592,1353,549,1377,543,1373,535,1398,543,1415,522,1401,484,1355,438,1318,433,1276,398,1294,371,1292,352,1265,343,1266,378,1247,381,1256,387,1244,400,1212,387,1218,410,1178,391,1193,371,1227,374,1192,348,1219,318,1200,319,1219,309,1202,302,1221,299,1196,254,1165,229,1135,231,1103,203,1086,219,1067,210,1056,190,1088,154,1094,126,1051,86,1050,101,1000,134,993,93,1032,53,1043,14,1013,29,983,82,989,117,977,166,969,174,954,157,942,160,940,194,906,236,902,218,879,224,870,214,803,157,798,103,775,81,733,165,728,222,707,207,690,223,705,231,688,231,664,256,614,251,573,258,567,271,537,267,490,305,477,294,508,248,515,259,513,243,541,242,564,264,566,245,598,223,551,170,439,126,423,174,346,281,350,296,342,278,325,299,395,155,434,124,425,115,449,104,508,120,514,104,480,45,392,-47,408,-148,346,-197,355,-241,328,-256,323,-286,271,-335,185,-343,145,-224,118,-180,138,-111,123,-61,131,-59,87,-6,100,2,97,41,61,43,37,66,-20,48,-83,46,-125,74,-151,120,-168,125,-154,135,-175,148,-161,175,-171,209,-159,238,-129,279,-102,294,-92,326,-59,358,-19,351,97,373,111,369,103,337,189,303,216,329,291,308,345,316,362,368,275,367,262,400,334,420,414,414,414,427,366,452,392,473,352,464,364,451,339,444,318,472,275,425,290,410,226,405,226,389,240,381,227,375,232,364,211,379,231,382,212,383,194,403,196,418,136,458,123,454,124,442,185,402,169,405,161,379,157,400,88,444,33,432,-21,368,-56,360,-69,373,-90,370,-92,432,-20,433,-5,450,-17,472,-47,485,4,494,55,533,98,536,81,556,86,571,106,577,99,545,146,536,212,549,217,576,244,573,235,592,301,599,214,606,215,632,254,650,224,659,174,625,173,607,190,598]];

  // Where the Sun stands overhead at the outer contacts, worked out from the hours noted at Yokohama. Declination of the Sun on 9 December 1874, 22.8 degrees south.
  const DOWN = -22.83; const LONG = (9 + 18 / 60 + 33.72 / 3600) * 15; const NOON = (t) => LONG - (t + 7.6 / 60) * 15; const HEAD = NOON(HIS[0]); const TAIL = NOON(HIS[5]);
  const up = (lon, lat, sun) => Math.asin(Math.sin(lat * RAD) * Math.sin(DOWN * RAD) + Math.cos(lat * RAD) * Math.cos(DOWN * RAD) * Math.cos((lon - sun) * RAD)) / RAD;
  const TOWNS = { yokohama: ['Yokohama', 139.64, 35.45], mexico: ['México', 260.87, 19.43], cairo: ['El Cairo', 31.24, 30.04], sidney: ['Sydney', 151.2, -33.87], honolulu: ['Honolulu', 202.14, 21.31], londres: ['Londres', 0, 51.5], kerguelen: ['Kerguelen', 69.2, -49.3] };
  const horizon = (sun) => (lon) => Math.atan(-Math.cos((lon - sun) * RAD) / Math.tan(DOWN * RAD)) / RAD; // the latitude where the Sun is on the horizon
  const FIGURE = FIG({
    about: 'Where the transit of 1874 could be seen: the half of the Earth lit at its beginning, the half lit at its end, and what they share.',
    size: [400, 306], title: 'Dónde se vio el paso de 1874',
    selects: [{ key: 'town', values: Object.keys(TOWNS), at: 'yokohama', label: 'Lugar', names: Object.values(TOWNS).map((q) => q[0]) }],
    place(s) { const q = TOWNS[s.town]; const a = up(q[1], q[2], HEAD); const b = up(q[1], q[2], TAIL); return { q, a, b, what: (a > 0 ? 1 : 0) + (b > 0 ? 2 : 0) }; },
    claims: (p) => [['the Sun is up on this side of the line', p.a > 0 ? 1 : 0, p.q[2] < horizon(HEAD)(p.q[1]) ? 1 : 0], ['and at the end', p.b > 0 ? 1 : 0, p.q[2] < horizon(TAIL)(p.q[1]) ? 1 : 0], ['height at noon by the short way', up(HEAD, p.q[2], HEAD), 90 - Math.abs(p.q[2] - DOWN), 1e-6], ['between the two, as many degrees as the hours', (HEAD - TAIL) / 15, HIS[5] - HIS[0], 1e-9]],
    draw(p) {
      const k = 1.033; const x = (l) => 14 + (l + 64) * k; const y = (b) => 124 - b * 1.02; const T = y(84); const B = y(-90); const o = [box(14, T, 372, B - T, { fill: SEA, stroke: 'none' })];
      EARTH.forEach((q) => { const pts = []; for (let i = 0; i < q.length; i += 2) pts.push([x(q[i] / 10), y(q[i + 1] / 10)]); o.push(poly(pts, { fill: LAND, stroke: '#a08d67', 'stroke-width': 0.5 })); });
      const night = (sun, col, dash) => { const f = horizon(sun); const line = curve((l) => [x(l), clamp(y(f(l)), T, B)], -64, 296, 90); o.push(poly([[x(-64), T], ...line, [x(296), T]], { fill: '#2b2f3a', 'fill-opacity': 0.3, stroke: 'none' }), trace(line, { stroke: col, 'stroke-width': 2, ...(dash ? { 'stroke-dasharray': '6 4' } : {}) })); }; night(HEAD, HI, false); night(TAIL, WATER, true); [[HEAD, HI], [TAIL, WATER]].forEach(([s, c]) => o.push(circle(x(s), y(DOWN), 5, { fill: GOLD, stroke: c, 'stroke-width': 2 })));
      const P = [x(p.q[1]), y(p.q[2])]; Object.values(TOWNS).forEach((q) => o.push(spot([x(q[1]), y(q[2])], 2))); o.push(circle(...P, 5, { fill: 'currentColor', stroke: '#fff', 'stroke-width': 1.6 }), label(P[0], P[1] + (p.q[2] > 45 ? 20 : -11), p.q[0], { 'font-weight': 600 }));
      o.push(small(14, 20, 'día y noche en la Tierra, el 9 de diciembre de 1874', { 'text-anchor': 'start' })); o.push(seg([14, 252], [38, 252], { stroke: HI, 'stroke-width': 2 }), small(44, 256, 'al empezar el paso', { 'text-anchor': 'start' }), seg([196, 252], [220, 252], { stroke: WATER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }), small(226, 256, 'al terminar', { 'text-anchor': 'start' })); o.push(circle(20, 276, 5, { fill: GOLD, stroke: GOLD }), small(32, 280, 'donde el Sol está en lo más alto', { 'text-anchor': 'start' }), small(14, 299, 'Bajo la raya hay día; encima, noche.', { 'text-anchor': 'start' })); return o;
    },
    say: (p) => `${p.q[0]}: ${['no se vio nada; era de noche', 'se vio sólo el principio', 'se vio sólo el fin', 'se vio entero'][p.what]}.`,
    table: ['Lugar', 'Altura del Sol al empezar', 'Al terminar'], rows: () => Object.values(TOWNS).map(([q, a, b]) => [q, `${fixed(up(a, b, HEAD), 0)}°`, `${fixed(up(a, b, TAIL), 0)}°`]),
    summary: ['A map of the whole Earth with day and night at the beginning of the transit of 1874 and at its end. Below each line it is day. Where both are day, in the east of Asia, Australia and the southern Indian Ocean, the whole transit could be seen; under one only, its beginning or its end. In Mexico it was night: whoever wished to see it had to go to the other side of the world. The lines are worked out from the hours noted at Yokohama.', 'Un mapa de toda la Tierra, con el día y la noche al empezar el paso de 1874 y al terminar. Debajo de cada raya es de día. Donde es de día en las dos, en el oriente de Asia, Australia y el sur del océano Índico, se pudo ver todo el paso; donde lo es en una sola, el principio o el fin. En México era de noche: quien quisiera verlo tenía que ir al otro lado del mundo. Las rayas se calculan con las horas apuntadas en Yokohama.'],
    plates: [['desde-yokohama', { town: 'yokohama' }, 'Yokohama: the whole transit.', 'Yokohama: todo el paso.'], ['desde-mexico', { town: 'mexico' }, 'Mexico: night.', 'México: de noche.'], ['desde-el-cairo', { town: 'cairo' }, 'Cairo: only the end.', 'El Cairo: sólo el fin.']],
  });

  // ---- The channel. The same shape as `acceptFigureChannel` in the figure kit, in plain JavaScript. ----

  function acceptFigureChannel(scope, handlers) {
    const listener = (event) => {
      const { data, source, ports } = event;
      if (source !== scope.parent || ports.length !== 1) return;
      if (data?.type !== 'nauta-press:figure-channel' || data.protocol !== 1) return;
      scope.removeEventListener('message', listener);
      const port = ports[0];
      const send = (method, params) => port.postMessage({ jsonrpc: '2.0', method, params });
      const channel = {
        resize: (params) => send('host:resize', params),
        stateChanged: (params) => send('figure:stateChanged', params),
        captureReady: (params) => send('figure:captureReady', params),
        navigateRef: (params) => send('host:navigateRef', params),
      };
      port.onmessage = ({ data: message }) => {
        if (message?.jsonrpc !== '2.0') return;
        if (message.method === 'figure:init') handlers.onInit(message.params, channel);
        else if (message.method === 'figure:setState') handlers.onSetState(message.params, channel);
      };
    };
    scope.addEventListener('message', listener);
  }

  // ---- What every figure of these editions shares: controls, steps, motion and the report to the page. ----

  const root = document.documentElement;
  const drawing = document.getElementById('drawing');
  const controls = document.getElementById('controls');
  // What the figure says of its state, in the reader's language. A plate serves every language, so it carries letters and no words.
  const said = document.createElement('p');
  said.id = 'said';
  if (FIGURE.says) drawing.after(said);
  const state = { ...FIGURE.defaults };
  let lang = root.lang in FIGURE.text ? root.lang : Object.keys(FIGURE.text)[0];
  let t = FIGURE.text[lang];
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let capturing = false;
  let channel = null;
  let playing = 0;
  let frame = 0;
  const widgets = [];

  const top = (key) => (FIGURE.max?.[key] ? FIGURE.max[key](state) : Infinity);
  function settle() {
    for (const key of Object.keys(FIGURE.max ?? {})) state[key] = Math.min(state[key], top(key));
  }

  function draw(seen = state, phase = 1) {
    drawing.innerHTML = FIGURE.draw(seen, t, phase, FIGURE.from);
    drawing.setAttribute('aria-label', FIGURE.say(state, t));
    if (FIGURE.says) said.textContent = FIGURE.say(state, t);
  }

  function show() {
    draw();
    for (const w of widgets) w();
    if (FIGURE.fits) fit();
  }

  /** For a figure whose controls come and go: it asks the page for the height that its content takes. */
  function fit() {
    if (!channel) return;
    const [w, h] = FIGURE.size;
    drawing.style.maxHeight = `${Math.round(h * 1.3)}px`;
    delete root.dataset.tight;
    const parts = [...drawing.parentElement.children].filter((e) => e !== drawing);
    const tall = Math.ceil(Math.min((drawing.clientWidth * h) / w, h * 1.3) + parts.reduce((sum, e) => sum + e.offsetHeight, 0) + 8);
    if (Math.abs(tall - innerHeight) > 4) channel.resize({ heightPx: tall });
    // A page gives a figure its least height, except in a guide on a small screen: there the drawing and its steps come first.
    if (innerHeight < FIGURE.minHeightPx) root.dataset.tight = '';
  }

  function report(announce) {
    channel?.stateChanged({
      params: { ...state },
      tableRows: FIGURE.rows(state, t),
      ...(announce ? { liveAnnouncement: FIGURE.say(state, t) } : {}),
    });
  }

  /** Moves to a new state: at once, or drawing what lies between when the reader has not asked for stillness. */
  function go(changes, announce = true) {
    const before = { ...state };
    Object.assign(state, changes);
    settle();
    cancelAnimationFrame(frame);
    const glide = (FIGURE.glide ?? []).filter((k) => typeof state[k] === 'number' && before[k] !== state[k]);
    if (still || capturing || glide.length === 0) show();
    else {
      for (const w of widgets) w();
      const start = performance.now();
      const long = FIGURE.glideMs ?? 700;
      const tick = (now) => {
        // The first frame can carry a time from just before the start: a motion never goes back beyond where it began.
        const p = Math.min(1, Math.max(0, now - start) / long);
        const e = 1 - (1 - p) ** 3;
        const seen = { ...state };
        for (const k of glide) seen[k] = before[k] + (state[k] - before[k]) * e;
        draw(p < 1 ? seen : state, p);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    report(announce);
  }

  function stop() {
    clearInterval(playing);
    playing = 0;
  }

  const el = (name, props = {}, ...inside) => {
    const e = Object.assign(document.createElement(name), props);
    e.append(...inside);
    return e;
  };

  const MAKE = {
    range(c) {
      const words = el('span');
      const input = el('input', { type: 'range', min: String(c.min), step: String(c.step ?? 1) });
      input.oninput = () => { stop(); cancelAnimationFrame(frame); state[c.key] = Number(input.value); settle(); show(); report(false); };
      input.onchange = () => report(true);
      widgets.push(() => {
        input.max = String(Math.min(c.max ?? Infinity, top(c.key)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t, state);
        input.setAttribute('aria-valuetext', c.value ? c.value(t, state) : String(state[c.key]));
      });
      return el('label', { className: 'range' }, words, input);
    },
    select(c) {
      const words = el('span');
      const input = el('select');
      input.onchange = () => { stop(); go({ [c.key]: input.value, ...(typeof c.also === 'function' ? c.also(input.value) : c.also ?? {}) }); };
      widgets.push(() => {
        const list = c.options(t);
        if (input.options.length !== list.length || input.options[0].textContent !== list[0][1]) input.replaceChildren(...list.map(([value, label]) => el('option', { value }, label)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t);
      });
      return el('label', {}, words, input);
    },
    check(c) {
      const words = el('span');
      const input = el('input', { type: 'checkbox' });
      input.onchange = () => { stop(); go({ [c.key]: input.checked }); };
      widgets.push(() => { input.checked = state[c.key]; words.textContent = c.label(t); });
      return el('label', {}, input, words);
    },
    steps(c) {
      const back = el('button', { type: 'button' });
      const next = el('button', { type: 'button' });
      const run = el('button', { type: 'button' });
      const count = el('span', { className: 'count' });
      const last = () => Math.min(c.max ?? Infinity, top(c.key));
      back.onclick = () => { stop(); if (state[c.key] > 0) go({ [c.key]: Math.ceil(state[c.key]) - 1 }); };
      next.onclick = () => { stop(); go({ [c.key]: state[c.key] >= last() ? 0 : Math.floor(state[c.key]) + 1 }); };
      run.onclick = () => {
        if (playing) { stop(); show(); report(true); return; }
        const forward = () => {
          if (state[c.key] >= last()) { stop(); show(); report(true); return; }
          go({ [c.key]: Math.floor(state[c.key]) + 1 }, false);
        };
        if (state[c.key] >= last()) go({ [c.key]: 0 }, false);
        playing = setInterval(forward, c.everyMs ?? 1100);
        forward();
      };
      widgets.push(() => {
        back.textContent = c.words(t).back;
        next.textContent = state[c.key] >= last() ? c.words(t).again : c.words(t).next;
        run.textContent = playing ? c.words(t).stop : c.words(t).run;
        back.setAttribute('aria-disabled', String(state[c.key] <= 0));
        run.hidden = still;
        count.textContent = c.words(t).count(state[c.key], last());
      });
      return el('div', { className: 'steps' }, back, next, run, count);
    },
    list(c) {
      const box = el('ol', { className: 'list' });
      widgets.push(() => {
        const items = c.items(t, state);
        while (box.children.length > items.length) box.lastChild.remove();
        items.forEach((item, i) => {
          if (!box.children[i]) {
            const b = el('button', { type: 'button' });
            b.onclick = () => { stop(); const to = c.to(state, i); if (to) go(to); };
            box.append(el('li', {}, b));
          }
          const b = box.children[i].firstChild;
          b.textContent = item.words;
          b.setAttribute('aria-pressed', String(item.taken));
        });
      });
      return box;
    },
    note(c) {
      const words = el('p', { className: 'note' });
      widgets.push(() => { words.textContent = c.when && !c.when(state) ? '' : c.text(t, state); });
      return words;
    },
    act(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { stop(); const to = c.to(state); if (to) go(to); };
      widgets.push(() => { b.textContent = c.label(t, state); b.setAttribute('aria-disabled', String(!c.to(state))); });
      return b;
    },
    goto(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { const to = c.to(state); if (to) channel?.navigateRef({ targetNodeId: to }); };
      widgets.push(() => { b.hidden = !channel || !c.to(state); b.textContent = c.label(t, state); });
      return b;
    },
  };

  function write() {
    document.title = t.title;
    root.lang = lang;
  }

  controls.append(...FIGURE.controls.map((c) => {
    const made = MAKE[c.type](c);
    if (c.when) widgets.push(() => { made.hidden = !c.when(state); });
    return made;
  }));
  FIGURE.wire?.({ drawing, state, go, stop, show, report: () => report(true), still: () => still });
  write();
  show();

  acceptFigureChannel(window, {
    onInit(params, opened) {
      channel = opened;
      if (params.locale in FIGURE.text) lang = params.locale;
      t = FIGURE.text[lang];
      capturing = params.mode === 'capture';
      still = still || params.reducedMotion === true;
      root.dataset.theme = params.theme;
      Object.assign(state, params.initialParams);
      settle();
      write();
      show();
      if (FIGURE.fits) { fit(); addEventListener('resize', fit); }
      else channel.resize({ heightPx: document.querySelector('main').scrollHeight });
      report(false);
    },
    onSetState(params) {
      stop();
      go(params.params, !capturing);
      if (capturing && params.stepId) channel.captureReady({ plateId: params.stepId, svgMarkup: new XMLSerializer().serializeToString(drawing) });
    },
  });

})();
