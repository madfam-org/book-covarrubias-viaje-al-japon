// The way of the commission from Mexico to Yokohama in 1874, day by day.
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
  const COAST = [[1173,84,1195,111,1197,105],[1225,116,1231,113,1221,106,1219,118],[1231,91,1224,97,1230,108,1236,108],[1246,113,1250,112,1250,102],[1252,125,1257,111,1254,111,1243,126],[1207,135,1215,131,1212,122,1203,134],[2980,491,2955,499,2971,497],[1885,636,1913,633,1904,630,1884,634],[1939,604,1944,599,1939,598,1926,602],[1965,550,1969,547,1953,544,1955,549],[2827,185,2838,179,2829,179,2817,183],[2939,184,2944,184,2942,181,2932,180,2928,180,2928,185],[2071,578,2076,575,2060,568,2062,570,2056,571,2055,576,2063,573,2062,579],[2076,584,2080,582,2075,581,2066,581],[2264,563,2278,555,2274,555,2280,552,2280,547,2275,549,2263,558,2268,559,2263,560],[2250,574,2253,562,2248,568,2242,573],[2253,582,2259,580,2260,575,2254,571],[2243,582,2250,580,2247,578,2251,575,2248,576,2241,574,2234,580],[2273,541,2278,540,2275,537,2282,538,2280,533,2275,532,2269,539],[2282,532,2280,529,2289,522,2275,531],[2962,465,2978,465,2975,460,2970,463,2959,464,2956,467,2960,471],[1260,93,1266,72,1262,63,1257,73,1255,57,1242,62,1242,74,1235,78,1234,74,1226,78,1220,69,1223,80,1234,87,1238,81,1242,82,1249,90,1255,90,1255,98],[1211,186,1223,185,1225,171,1214,153,1218,142,1222,139,1226,143,1231,138,1233,141,1238,138,1235,136,1241,130,1241,126,1238,129,1225,139,1226,132,1218,139,1206,138,1209,146,1206,149,1204,145,1201,149,1198,163,1204,161,1206,185],[1168,67,1172,69,1177,64,1175,59,1180,61,1180,57,1193,54,1183,50,1186,44,1177,43,1178,37,1175,36,1171,36,1181,23,1178,20,1120,20,1120,29,1130,32,1140,46,1154,50,1154,54],[1428,544,1433,516,1447,488,1438,493,1430,491,1426,477,1433,466,1426,467,1421,459,1418,465,1422,512,1417,523,1418,533,1425,534,1423,543],[1438,441,1447,439,1454,443,1451,437,1458,434,1440,429,1432,420,1419,426,1405,426,1403,423,1412,418,1401,414,1398,424,1404,433,1414,433,1417,454],[1412,414,1420,394,1410,381,1406,362,1409,357,1404,352,1398,349,1398,357,1388,346,1387,351,1382,346,1371,346,1368,351,1365,347,1369,343,1357,335,1351,340,1354,347,1340,345,1323,343,1321,338,1309,340,1310,343,1329,355,1358,355,1368,374,1373,375,1369,371,1372,368,1383,372,1398,389,1400,407,1404,412,1411,409,1412,412,1408,413],[1344,343,1347,338,1342,332,1336,335,1328,328,1325,332,1320,333,1329,341],[1312,336,1317,336,1315,333,1320,329,1313,314,1307,310,1308,317,1303,313,1302,318,1306,326,1302,332,1303,327,1298,326,1296,333,1307,339],[1210,226,1207,220,1201,231,1208,247,1215,253,1219,250],[2782,232,2802,229,2858,203,2832,199,2823,199,2829,205,2819,208,2813,216,2782,222,2782,227,2751,219,2760,227],[2328,506,2345,503,2366,487,2359,484,2349,488,2352,492,2345,489,2339,494,2321,501,2325,506,2317,508],[2880,197,2900,197,2908,193,2904,191,2917,186,2913,182,2889,181,2886,176,2879,182,2861,180,2855,184,2876,186,2873,194,2866,197],[1636,586,1638,590,1647,590],[1486,453,1469,444,1474,449],[1462,445,1465,444,1456,438],[2044,190,2040,197,2042,203,2052,195],[1934,539,1937,537,1923,533],[1853,520,1847,520,1856,523,1859,521],[2953,640,2955,633,2948,638,2953,629,2948,629,2949,626,2921,637,2923,634,2913,635,2940,622,2937,619,2887,631,2880,634,2886,636,2873,640],[2713,640,2692,636,2663,640,2690,634,2693,631,2676,628,2681,626,2674,625,2675,622,2668,624,2671,622,2652,605,2650,591,2657,587,2657,583,2659,587,2668,587,2676,573,2672,569,2694,572,2743,556,2746,551,2776,551,2777,530,2784,524,2782,522,2793,518,2796,514,2791,511,2799,513,2807,508,2803,513,2807,516,2811,512,2810,518,2816,523,2810,540,2803,547,2822,553,2835,564,2831,578,2815,587,2823,597,2827,596,2824,608,2818,608,2825,616,2819,619,2821,624,2854,621,2863,625,2884,616,2886,612,2905,610,2903,601,2893,600,2903,599,2907,593,2898,588,2916,587,2916,582,2910,579,2920,585,2923,580,2936,588,2940,584,2945,595,2950,594,2946,598,2953,603,2956,602,2952,600,2957,601,2966,592,2960,591,2971,588,2965,583,2974,585,2967,580,2980,579,2975,575,2980,574,2980,567,2975,568,2980,566,2980,502,2935,502,2903,482,2890,485,2901,482,2900,477,2853,450,2895,470,2912,484,2945,493,2957,489,2957,484,2933,480,2953,477,2947,471,2952,471,2955,462,2972,456,2980,458,2980,450,2957,446,2945,435,2939,438,2939,445,2956,453,2959,450,2966,454,2951,454,2957,458,2954,459,2941,452,2929,452,2930,448,2919,444,2912,446,2898,438,2890,423,2901,417,2888,415,2886,418,2885,414,2860,408,2860,412,2859,398,2851,389,2845,395,2849,400,2845,398,2850,384,2841,372,2843,380,2837,387,2841,395,2834,393,2837,381,2828,384,2830,389,2827,384,2837,379,2829,382,2837,376,2832,375,2837,371,2827,373,2840,369,2845,358,2841,367,2842,361,2833,362,2842,358,2838,354,2830,355,2835,353,2830,350,2836,348,2826,347,2821,339,2792,324,2785,311,2799,268,2795,252,2789,251,2783,260,2782,267,2773,275,2776,279,2772,278,2773,289,2763,299,2747,297,2737,305,2698,304,2697,301,2706,300,2703,296,2710,292,2706,290,2698,295,2698,291,2687,293,2681,298,2677,296,2662,300,2652,294,2652,298,2647,290,2638,285,2634,287,2636,285,2628,281,2626,273,2622,275,2629,260,2621,226,2627,216,2622,220,2641,188,2655,182,2676,187,2685,185,2693,194,2696,210,2730,216,2732,210,2723,196,2721,183,2720,188,2717,184,2717,166,2711,159,2757,158,2768,150,2761,113,2769,100,2778,90,2786,88,2810,95,2822,91,2832,79,2831,86,2844,95,2848,108,2852,111,2856,108,2859,113,2867,113,2884,124,2889,120,2880,116,2884,107,2879,98,2884,90,2889,97,2885,110,2902,115,2897,119,2900,122,2904,115,2916,112,2919,105,2938,106,2949,101,2963,105,2957,106,2980,107,2971,105,2977,98,2980,99,2980,20,2814,20,2829,39,2825,42,2826,66,2816,81,2819,84,2822,81,2819,85,2806,90,2795,82,2800,75,2792,72,2789,79,2787,76,2783,81,2764,85,2763,92,2748,102,2749,96,2744,99,2743,111,2723,129,2727,129,2725,134,2715,132,2686,140,2651,164,2638,157,2622,160,2551,193,2543,204,2547,206,2548,215,2542,226,2519,251,2506,257,2507,265,2478,290,2470,312,2451,319,2454,302,2484,267,2493,243,2506,235,2500,229,2479,248,2476,262,2450,277,2459,277,2460,284,2443,298,2425,333,2394,346,2375,375,2379,375,2377,380,2385,381,2370,380,2363,389,2356,404,2359,415,2355,428,2360,462,2368,462,2359,463,2362,470,2353,484,2372,481,2369,474,2375,479,2374,473,2370,471,2374,471,2378,480,2368,491,2371,494,2361,495,2364,497,2361,502,2359,498,2353,500,2351,509,2349,505,2339,505,2335,511,2323,512,2333,517,2321,517,2326,524,2333,521,2328,525,2330,528,2319,518,2319,529,2308,535,2321,533,2313,536,2315,539,2304,533,2297,537,2304,542,2296,544,2304,555,2300,551,2300,559,2295,547,2290,552,2293,553,2290,561,2279,556,2284,562,2265,572,2264,576,2269,576,2265,578,2268,579,2260,581,2261,585,2252,585,2246,594,2249,582,2241,584,2238,590,2238,588,2230,590,2239,585,2234,582,2202,595,2205,600,2207,596,2210,598,2206,600,2196,597,2186,601,2159,600,2151,603,2153,607,2141,605,2134,607,2137,611,2121,609,2122,612,2114,608,2117,607,2114,605,2120,605,2116,600,2106,601,2083,592,2090,598,2081,598,2086,607,2109,609,2099,612,2104,615,2070,603,2073,600,2058,592,2066,588,2016,564,2015,561,1985,556,1967,548,1983,559,1997,558,1997,563,2025,575,2024,581,2028,582,2025,584,2032,591,2018,586,2015,589,2019,590,2012,590,2010,584,1996,591,1979,586,1984,591,1976,603,1981,607,1974,600,1961,598,1946,605,1964,609,1949,609,1951,611,1938,616,1952,625,1956,632,1969,631,1989,636,1991,640],[2793,527,2780,531,2789,532],[2780,630,2770,622,2763,623,2766,629],[2793,640,2797,638,2790,635,2771,640,2757,636,2746,631,2742,637,2728,636,2734,640],[2811,563,2802,558,2805,564],[1785,640,1785,636,1796,628,1791,623,1770,628,1729,615,1704,600,1685,606,1663,599,1664,605,1650,598,1635,599,1620,581,1632,578,1628,572,1633,562,1628,561,1630,565,1627,565,1621,561,1617,555,1621,548,1601,542,1600,531,1585,530,1581,518,1567,510,1556,552,1560,567,1568,573,1568,578,1583,580,1621,605,1637,609,1642,623,1654,625,1633,626,1631,616,1624,617,1602,606,1604,610,1598,610,1603,619,1571,617,1543,598,1541,595,1552,592,1513,589,1522,593,1496,598,1487,593,1423,592,1352,548,1368,546,1368,538,1377,543,1373,541,1378,539,1373,535,1385,540,1385,535,1387,543,1397,543,1414,533,1408,531,1415,522,1405,508,1401,484,1351,435,1332,427,1318,433,1299,418,1297,409,1276,398,1274,393,1293,373,1295,357,1292,352,1277,350,1273,345,1272,348,1265,343,1263,347,1268,359,1262,368,1270,369,1266,378,1254,377,1247,381,1256,387,1252,388,1254,395,1237,399,1212,387,1218,394,1213,395,1223,405,1218,410,1212,409,1190,392,1178,391,1177,384,1189,380,1193,371,1208,378,1227,374,1223,368,1202,362,1192,348,1203,343,1209,327,1218,319,1200,319,1207,320,1218,312,1202,302,1221,299,1215,295,1219,296,1219,291,1215,292,1216,283,1207,280,1201,267,1196,268,1199,263,1191,261,1196,260,1196,254,1178,245,1181,242,1174,236,1143,223,1135,231,1135,222,1120,218,1120,640]];

  // Place, longitude east, latitude, days counted from the 18th of September 1874 at Mexico, the day as he gives it.
  const STOPS = [['México', 260.87, 19.43, 0, '18 de septiembre'], ['Veracruz', 263.87, 19.2, 6, '24 de septiembre'], ['La Habana', 277.65, 23.13, 10, '28 de septiembre'], ['La Habana', 277.65, 23.13, 12, '30 de septiembre'], ['Filadelfia', 284.84, 39.95, 18, '6 de octubre'], ['New York', 286, 40.71, 19, '7 de octubre'], ['Omaha', 264.06, 41.26, 22, '10 de octubre'], ['Sherman', 254.6, 41.13, 23, '11 de octubre'], ['San Francisco', 237.58, 37.77, 26, '14 de octubre'], ['San Francisco', 237.58, 37.77, 31, '19 de octubre'], ['Yokohama', 139.64, 35.45, 51, '9 de noviembre']];
  const MONTHS = (d) => { if (d >= 42.5) { return `${Math.floor(d) - 42 + 0} de noviembre`; } const q = 18 + Math.floor(d); return q <= 30 ? `${q} de septiembre` : `${q - 30} de octubre`; };
  const FIGURE = FIG({
    about: 'The way of the commission from Mexico to Yokohama in 1874, day by day.',
    size: [400, 290], title: 'De México a Yokohama',
    sliders: [{ key: 'day', min: 0, max: 51, step: 0.5, at: 51, label: 'Días de viaje', tell: (v) => num(v) }],
    place(s) { let i = 0; while (i < STOPS.length - 2 && s.day >= STOPS[i + 1][3]) i += 1; const [a, b] = [STOPS[i], STOPS[i + 1]]; const k = (s.day - a[3]) / (b[3] - a[3]); return { day: s.day, i, k, lon: a[1] + (b[1] - a[1]) * k, lat: a[2] + (b[2] - a[2]) * k, from: a, to: b }; },
    claims: (p) => [['twenty days on the Pacific', STOPS[10][3] - STOPS[9][3], 20], ['some five degrees a day', (STOPS[9][1] - STOPS[10][1]) / 20, 5, 0.03], ['256 miles a day are 11 an hour', 256 / 24, 11, 0.04], ['twenty-seven days to San Francisco, counted with the first', STOPS[8][3] + 1, 27], ['every day falls between two stops', p.k >= 0 && p.k <= 1 ? 1 : 0, 1], ['the day dropped is not counted', 51 + 1, 13 + 31 + 9 - 1]],
    draw(p) {
      const x = (l) => 14 + (l - 120) * 2.13; const y = (b) => 246 - (b - 0) * 3.05; const o = [box(8, 40, 384, 210, { fill: SEA, stroke: 'none' })]; COAST.forEach((q) => { const pts = []; for (let i = 0; i < q.length; i += 2) pts.push([clamp(x(q[i] / 10), 8, 392), clamp(y(q[i + 1] / 10), 40, 250)]); o.push(poly(pts, { fill: LAND, stroke: '#a08d67', 'stroke-width': 0.6 })); });
      o.push(seg([x(180), 40], [x(180), 250], { ...DOTS, 'stroke-width': 1.2 }), small(x(180), 266, '180°'), seg([8, y(23.44)], [392, y(23.44)], { ...DOTS, 'stroke-opacity': 0.5 }), small(14, y(23.44) + 14, 'trópico', { 'text-anchor': 'start', 'font-size': 11 }));
      const pt = (q) => [x(q[1]), y(q[2])]; for (let i = 0; i < STOPS.length - 1; i += 1) { if (far(pt(STOPS[i]), pt(STOPS[i + 1])) < 1) continue; const land = [0, 5, 6, 7].includes(i); const st = { stroke: land ? 'currentColor' : HI, 'stroke-width': 2 }; if (i < p.i) o.push(seg(pt(STOPS[i]), pt(STOPS[i + 1]), st)); else if (i === p.i) { o.push(seg(pt(STOPS[i]), [x(p.lon), y(p.lat)], st), seg([x(p.lon), y(p.lat)], pt(STOPS[i + 1]), { ...st, ...DOTS })); } else o.push(seg(pt(STOPS[i]), pt(STOPS[i + 1]), { ...st, ...DOTS })); }
      const words = { México: [-6, 16, 'end'], 'La Habana': [42, 17, 'end'], 'New York': [22, -9, 'end'], Omaha: [0, 18, 'middle'], 'San Francisco': [-6, -9, 'end'], Yokohama: [8, -7, 'start'] }; STOPS.forEach((q, i) => { if (i && STOPS[i - 1][0] === q[0]) return; o.push(spot(pt(q), 2.4)); const w = words[q[0]]; if (w) o.push(label(pt(q)[0] + w[0], pt(q)[1] + w[1], q[0], { 'text-anchor': w[2], 'font-size': 12 })); });
      o.push(circle(x(p.lon), y(p.lat), 6, { fill: HI, stroke: '#fff', 'stroke-width': 1.6 })); o.push(label(14, 24, p.day >= 51 ? '9 de noviembre de 1874' : `${MONTHS(p.day)} de 1874`, { 'text-anchor': 'start', 'font-weight': 600 })); o.push(seg([14, 282], [40, 282], { stroke: HI, 'stroke-width': 2 }), small(46, 286, 'por mar', { 'text-anchor': 'start' }), seg([118, 282], [144, 282], { 'stroke-width': 2 }), small(150, 286, 'por ferrocarril', { 'text-anchor': 'start' })); return o;
    },
    say(p) { const w = p.i === 2 || p.i === 8 ? `Espera en ${p.from[0] === 'La Habana' ? 'La Habana' : 'San Francisco'}.` : p.day >= 51 ? 'Llega a Yokohama, un mes antes del tránsito.' : p.k === 0 ? `En ${p.from[0]}.` : `Entre ${p.from[0]} y ${p.to[0]}.`; const h = (p.lon - 360) / 15; return `${w} La hora del lugar va ${fixed(Math.abs(h > -12 ? h : h + 24))} h ${h > -12 ? 'atrás' : 'adelante'} de la de Greenwich.`; },
    table: ['Lugar', 'Fecha'], rows: () => STOPS.map(([q, , , , d], i) => [i && STOPS[i - 1][0] === q ? `Sale de ${q}` : i === 0 ? `Sale de ${q}` : q, d]),
    summary: ['A map of the North Pacific and of North America. The commission left Mexico on 18 September 1874, sailed from Veracruz on the 24th to Havana and Philadelphia, where it was held in quarantine, crossed the United States by railway from New York to San Francisco, waited five days for a ship, and sailed almost due west for twenty days to Yokohama, where it cast anchor on 9 November. The slider moves along the way by days; between two stops the pace is taken as even. The coasts are drawn from Natural Earth.', 'Un mapa del Pacífico Norte y de la América del Norte. La comisión salió de México el 18 de septiembre de 1874; se embarcó en Veracruz el 24 para La Habana y Filadelfia, donde la detuvo la cuarentena; cruzó los Estados Unidos en ferrocarril, de New York a San Francisco; esperó allí cinco días, y navegó casi derecho al oeste veinte días, hasta Yokohama, donde ancló el 9 de noviembre. El control avanza por días; entre dos lugares el paso se toma parejo. Las costas son de Natural Earth.'],
    plates: [['todo-el-camino', { day: 51 }, 'The whole way.', 'Todo el camino.'], ['en-el-ferrocarril', { day: 23 }, 'Across the United States by railway.', 'Por los Estados Unidos, en ferrocarril.'], ['en-el-pacifico', { day: 42 }, 'In the middle of the Pacific, on the night of the 180th degree.', 'En medio del Pacífico, la noche del grado 180.']],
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
