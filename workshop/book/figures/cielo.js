//== venus-ante-el-sol
/** The angle between north and the zenith at the Sun: latitude of the camp, declination of the Sun, hour. */
const tilt = (t) => { const H = (t + 0.127) * 15 * RAD; const p = 35.4486 * RAD; const d = -22.8 * RAD; return Math.atan2(Math.sin(H), Math.tan(p) * Math.cos(d) - Math.sin(d) * Math.cos(H)); };
const FIGURE = FIG({
  about: 'Venus on the face of the Sun as seen from Nogue-no-yama on 9 December 1874, minute by minute.',
  size: [400, 344], title: 'Venus ante el Sol, vista desde Yokohama',
  sliders: [{ key: 'min', min: -60, max: 230, at: 60, label: 'Hora', tell: (v) => clock(v / 60) }],
  selects: [{ key: 'up', values: ['north', 'zenith'], at: 'north', label: 'Arriba queda', names: ['el norte', 'lo alto del cielo'] }],
  place(s) { const t = s.min / 60; const v = venusAt(t); const a = s.up === 'zenith' ? tilt(t) : 0; const k = 142 / SUN; const put = ([w, n]) => { const c = Math.cos(a); const q = Math.sin(a); return [200 + (w * c + n * q) * k, 164 - (n * c - w * q) * k]; }; return { t, v, put, k, a, gone: Math.hypot(...v), up: s.up }; },
  claims(p) {
    const at4 = (h, want) => [`distance at ${h.toFixed(2)}`, Math.hypot(...venusAt(h)), want, 0.012];
    return [at4(HIS[0], SUN + VENUS), at4(HIS[1], SUN - VENUS), at4(HIS[4], SUN - VENUS), at4(HIS[5], SUN + VENUS), ['least distance from the outer contacts', Math.sqrt((SUN + VENUS) ** 2 - ((SPEED * (HIS[5] - HIS[0])) / 2) ** 2), 829.9, 0.004], ['least distance from the inner contacts', Math.sqrt((SUN - VENUS) ** 2 - ((SPEED * (HIS[4] - HIS[1])) / 2) ** 2), 829.9, 0.015], ['the turn keeps the distance', far(p.put(p.v), [200, 164]) / p.k, p.gone, 1e-9]];
  },
  draw(p) {
    const o = []; const north = p.put([0, SUN * 1.075]); const way = (h) => p.put(venusAt(h)); o.push(circle(200, 164, SUN * p.k, GOLDEN)); o.push(trace([way(HIS[0] - 0.35), way(HIS[5] + 0.35)], DOTS));
    [HIS[0], HIS[1], HIS[4], HIS[5]].forEach((h, i) => { const q = way(h); o.push(circle(q[0], q[1], VENUS * p.k, { 'stroke-width': 0.9 })); const far1 = way(h + [-0.32, 0.32, -0.32, 0.32][i]); const dx = far1[0] - q[0]; o.push(''); });
    const v = p.put(p.v); if (p.gone < SUN * 1.24) o.push(circle(v[0], v[1], VENUS * p.k, { ...BLACK }));
    o.push(arrow(p.put([0, SUN * 0.72]), p.put([0, SUN * 0.94]), { 'stroke-width': 1.2 }), label(...add(p.put([0, SUN * 0.62]), [0, 4]), 'N'), spot([200, 164], 1.6));
    const one = way(HIS[0]); const four = way(HIS[5]);
    o.push(small(clamp(one[0] - 20, 44, 356), one[1] - 14, clock(HIS[0])), small(clamp(four[0] + 20, 44, 356), four[1] - 14, clock(HIS[5])));
    o.push(small(200, 330, 'El punto negro es Venus, en su tamaño frente al Sol.')); return o;
  },
  say: (p) => { const r = p.gone; const where = r > SUN + VENUS ? (p.t < 0 ? 'Venus no ha tocado todavía el Sol.' : 'Venus ya salió del Sol.') : r > SUN - VENUS ? (p.t < MID ? 'Venus está entrando.' : 'Venus está saliendo.') : 'Venus está toda dentro.'; return `${clock(p.t)}. ${where} Su centro queda a ${fixed(r / 60)} minutos de arco del centro del Sol.`; },
  table: ['Momento', 'Hora en Nogue-no-yama', 'Distancia de los centros'], rows: () => [['Primer contacto exterior', HIS[0]], ['Primer contacto interior', HIS[1]], ['Mitad del paso', MID], ['Segundo contacto interior', HIS[4]], ['Segundo contacto exterior', HIS[5]]].map(([q, h]) => [q, clock(h, true), `${fixed(Math.hypot(...venusAt(h)) / 60)}′`]),
  summary: ['The disc of the Sun with the straight way of Venus across its northern part, from left to right. Venus is a black point thirty times narrower than the Sun. It touches the edge at 11:04 in the morning, is wholly inside at 11:29, comes nearest to the centre at about 1:26, touches the edge again at 3:21 and is gone at 3:48. With the zenith upwards instead of north, the whole picture turns as the hours pass.', 'El disco del Sol y el camino recto de Venus por su parte norte, de izquierda a derecha. Venus es un punto negro treinta veces más angosto que el Sol. Toca el borde a las 11:04 de la mañana, queda toda dentro a las 11:29, pasa más cerca del centro hacia la 1:26 de la tarde, vuelve a tocar el borde a las 3:21 y se va a las 3:48. Si arriba queda lo alto del cielo y no el norte, todo el dibujo gira con las horas.'],
  plates: [['mitad-del-paso', { min: 86 }, 'The middle of the transit.', 'La mitad del paso.'], ['entrada', { min: -44 }, 'Venus entering, at 11:16 in the morning.', 'Venus entra, a las 11:16 de la mañana.'], ['salida', { min: 215 }, 'Venus leaving, at 3:35 in the afternoon.', 'Venus sale, a las 3:35 de la tarde.'], ['como-se-ve', { min: 86, up: 'zenith' }, 'The same moment with the zenith upwards, as the eye sees it.', 'El mismo momento con lo alto del cielo arriba, como lo ve el ojo.']],
});
//== los-contactos
const NAMES4 = ['primer contacto exterior', 'primer contacto interior', 'segundo contacto interior', 'segundo contacto exterior']; const PICK = [0, 1, 4, 5];
const near = (i) => (OTHER[PICK[i]] - HIS[PICK[i]]) * 3600 - EAST;
const FIGURE = FIG({
  about: 'The edge of the Sun and Venus at each of the four contacts, with the moments noted by the two observers.',
  size: [400, 330], title: 'Los cuatro contactos',
  selects: [{ key: 'which', values: ['1', '2', '3', '4'], at: '2', label: 'Contacto', names: NAMES4 }],
  sliders: [{ key: 'sec', min: -240, max: 240, step: 5, at: 0, label: 'Segundos antes o después', tell: (v) => (v > 0 ? `+${v}` : String(v)) }],
  place(s) {
    const i = Number(s.which) - 1; const out = i === 0 || i === 3; const coming = i < 2; const sum = out ? SUN + VENUS : SUN - VENUS; const half = Math.sqrt(sum ** 2 - LEAST ** 2); const pace = (SPEED / 3600) * (half / sum); // seconds of arc of nearing in a second of time
    const gap = (coming ? -1 : 1) * pace * s.sec; const d = sum + gap; return { i, out, coming, pace, d, gap: out ? d - sum : sum - d, sec: s.sec, diff: near(i) };
  },
  claims: (p) => { const h = (p.coming ? -1 : 1) * Math.sqrt((p.out ? SUN + VENUS : SUN - VENUS) ** 2 - LEAST ** 2) / SPEED; const d = (t) => Math.hypot((h + t / 3600) * SPEED, LEAST); const list = [0, 1, 2, 3, 4, 5].map((k) => (OTHER[k] - HIS[k]) * 3600 - EAST); return [['the pace, by the way of Venus', Math.abs(d(1) - d(-1)) / 2, p.pace, 1e-3], ['mean of the six differences, with their signs', list.reduce((t, v) => t + v, 0) / 6, 6.5, 0.01], ['mean without signs', list.reduce((t, v) => t + Math.abs(v), 0) / 6, 10.83, 0.005]]; },
  draw(p) {
    const o = []; const k = 1.42; const cx = 200; const edge = 120; const c = edge + (p.d - SUN) * k * -1; const R = SUN * k;
    // the Sun below, its edge at `edge`; Venus above or below it
    o.push(path(`M 14 ${at(edge + R - Math.sqrt(R * R - 186 * 186))} A ${at(R)} ${at(R)} 0 0 1 386 ${at(edge + R - Math.sqrt(R * R - 186 * 186))} L 386 230 L 14 230 Z`, GOLDEN)); o.push(circle(cx, c, VENUS * k, { ...BLACK, 'fill-opacity': c < edge - VENUS * k + 1 ? 0.25 : 0.88 }));
    o.push(label(60, 216, 'el Sol'), label(cx + 92, clamp(c + 4, 24, 216), 'Venus'), seg([cx + VENUS * k + 2, clamp(c, 20, 212)], [cx + 74, clamp(c, 20, 212)], { 'stroke-width': 0.9 }));
    // the clock below
    const x = (v) => 200 + v * 5; const y = 266; o.push(seg([x(-34), y], [x(34), y])); [-30, -20, -10, 0, 10, 20, 30].forEach((v) => o.push(seg([x(v), y - 4], [x(v), y + 4]), small(x(v), y + 18, v > 0 ? `+${v}` : String(v), { 'font-size': 11 })));
    o.push(circle(x(0), y, 5, { fill: HI, stroke: HI }), small(x(0), y + 33, 'Díaz Covarrubias', { fill: HI }), box(x(p.diff) - 5, y - 5, 10, 10, { fill: WATER, stroke: WATER }), small(clamp(x(p.diff), 60, 340), y - 13, 'Jiménez', { fill: WATER }), ''); o.push(small(200, 320, 'segundos de reloj, contados desde el primero de los dos observadores')); return o;
  },
  say: (p) => { const g = Math.abs(p.gap); const w = p.sec === 0 ? `A las ${clock(HIS[PICK[p.i]], true)} anotó el ${NAMES4[p.i]}.` : `A ${Math.abs(p.sec)} segundos del ${NAMES4[p.i]} los bordes se apartan sólo ${fixed(g)}″.`; return `${w} Jiménez lo vio ${fixed(Math.abs(p.diff))} s ${p.diff > 0 ? 'después' : 'antes'}.`; },
  table: ['Momento', 'Díaz Covarrubias, en Nogue-no-yama', 'Jiménez, en el Bluff', 'Diferencia, quitados 4.95 s'], rows: () => ['Primer contacto exterior', 'Primer contacto interior', 'Ruptura del ligamento', 'Formación del ligamento', 'Segundo contacto interior', 'Segundo contacto exterior'].map((q, i) => [q, clock(HIS[i], true), clock(OTHER[i], true), `${fixed((OTHER[i] - HIS[i]) * 3600 - EAST)} s`]),
  summary: ['A piece of the edge of the Sun, much enlarged, and the black disc of Venus at the chosen contact. A slider moves the time from four minutes before to four minutes after: the edges part by less than four hundredths of a second of arc in each second of time. Below, a line of seconds shows when each of the two Mexican observers noted that contact. After allowing for the distance between their camps they differ by 0.6 to 20 seconds.', 'Un trozo del borde del Sol, muy aumentado, y el disco negro de Venus en el contacto escogido. Un control mueve la hora desde cuatro minutos antes hasta cuatro después: los bordes se apartan menos de cuatro centésimos de segundo de arco en cada segundo de reloj. Abajo, una línea de segundos muestra cuándo anotó ese contacto cada uno de los dos observadores mexicanos. Descontada la distancia entre sus campos, difieren de 0.6 a 20 segundos.'],
  plates: [['primero-exterior', { which: '1' }, 'First outer contact: Venus touches the Sun.', 'Primer contacto exterior: Venus toca el Sol.'], ['primero-interior', { which: '2' }, 'First inner contact: Venus is wholly inside.', 'Primer contacto interior: Venus queda toda dentro.'], ['segundo-interior', { which: '3' }, 'Second inner contact.', 'Segundo contacto interior.'], ['segundo-exterior', { which: '4' }, 'Second outer contact: the end.', 'Segundo contacto exterior: el fin.']],
});
//== el-ligamento
const PACE = (SPEED / 3600) * (Math.sqrt((SUN - VENUS) ** 2 - LEAST ** 2) / (SUN - VENUS)); const LASTED = (HIS[2] - HIS[1]) * 3600;
const FIGURE = FIG({
  about: 'The dark ligament between Venus and the edge of the Sun: where the bright thread is too thin to be seen, the eye sees black.',
  size: [400, 296], title: 'El ligamento negro',
  sliders: [{ key: 'sec', min: -20, max: 100, step: 1, at: 20, label: 'Segundos después del contacto', tell: (v) => String(v) }, { key: 'thin', min: 0.5, max: 3, step: 0.1, at: 2, label: 'Lo más delgado que se distingue', tell: (v) => `${fixed(v)}″` }],
  place(s) { const g = PACE * s.sec; const bend = 1 / VENUS - 1 / SUN; const half = s.thin > g ? Math.sqrt((2 * (s.thin - g)) / bend) : 0; return { g, thin: s.thin, half, sec: s.sec, ends: s.thin / PACE }; },
  claims(p) {
    const c = SUN - VENUS - p.g; // from the centre of the Sun to that of Venus
    const gap = (x) => Math.sqrt(SUN ** 2 - x ** 2) - (c + Math.sqrt(VENUS ** 2 - x ** 2)); return [['the thread at the side of the ligament, by the two circles', p.half ? gap(p.half) : p.thin, p.thin, 0.09], ['the thread that he could see', PACE * LASTED, 1.95, 0.02], ['when it breaks', p.ends * PACE, p.thin]];
  },
  draw(p) {
    const o = []; const k = 3.6; const cx = 200; const top = 74; const R = SUN * k; const r = VENUS * k; const sun = (x) => top + R - Math.sqrt(R * R - x * x); const cy = top + p.g * k + r; const side = 186;
    o.push(path(`M 14 ${at(sun(side))} A ${at(R)} ${at(R)} 0 0 1 386 ${at(sun(side))} L 386 262 L 14 262 Z`, GOLDEN));
    const bottom = Math.min(262, cy + r); const yy = 262 - cy; const cut = Math.abs(yy) < r ? Math.sqrt(r * r - yy * yy) : 0; o.push(cy + r > 262 ? path(`M ${at(cx - cut)} 262 A ${at(r)} ${at(r)} 0 1 1 ${at(cx + cut)} 262 Z`, { ...BLACK, 'fill-opacity': 0.9 }) : circle(cx, cy, r, { ...BLACK, 'fill-opacity': 0.9 }));
    if (p.half) { const h = Math.min(p.half * k, r * 0.98); const low = (x) => cy - Math.sqrt(r * r - x * x); const a = curve((x) => [cx + x, sun(x)], -h, h, 24); const b = curve((x) => [cx + x, low(x) + 1], h, -h, 24); o.push(poly([...a, ...b], { ...BLACK, 'fill-opacity': 0.9 })); }
    o.push(small(200, 40, p.half ? 'el borde del Sol y Venus parecen unidos' : 'el hilo de luz ya se ve entero'), label(52, 246, 'el Sol'), text(cx, 214, 'Venus', { 'font-size': 14, 'text-anchor': 'middle', fill: '#fff' })); o.push(seg([330, 24], [330 + 10 * k, 24], { 'stroke-width': 2 }), small(330 + 5 * k, 17, '10″')); o.push(small(200, 284, 'Donde el hilo de luz es más delgado que lo que se distingue, se ve negro.')); return o;
  },
  say: (p) => (p.sec < 0 ? 'Venus no está todavía toda dentro del Sol.' : p.half ? `A los ${p.sec} s el hilo de luz mide ${fixed(p.g)}″ y no se distingue: un ligamento negro une los bordes.` : `A los ${p.sec} s el hilo mide ${fixed(p.g)}″: el ligamento se rompió a los ${fixed(p.ends, 0)} s.`),
  table: ['Qué', 'Cuánto'], rows: (p) => [['Ancho del hilo de luz', `${fixed(Math.max(0, p.g))}″`], ['Ancho del ligamento', `${fixed(2 * p.half)}″`], ['Se rompe a los', `${fixed(p.ends, 0)} s`], ['En Nogue-no-yama tardó', `${fixed(LASTED, 0)} s`], ['En el Bluff tardó', `${fixed((OTHER[2] - OTHER[1]) * 3600, 0)} s`]],
  summary: ['Venus just inside the edge of the Sun, much enlarged. The thread of light between the two edges grows by three hundredths of a second of arc each second. Where it is thinner than the least thing the eye can tell apart, the figure draws it black: a dark neck joins the planet to the edge, narrows as time passes and breaks. At Nogue-no-yama 61 seconds passed between the contact and the break, as if he could not see a thread thinner than two seconds of arc.', 'Venus apenas dentro del borde del Sol, muy aumentada. El hilo de luz entre los dos bordes crece tres centésimos de segundo de arco en cada segundo de reloj. Donde es más delgado que lo menos que el ojo distingue, la figura lo pinta de negro: un cuello oscuro une el planeta con el borde, se angosta con el tiempo y se rompe. En Nogue-no-yama pasaron 61 segundos del contacto a la ruptura, como si no pudiera verse un hilo de menos de dos segundos de arco.'],
  plates: [['ligamento', { sec: 20 }, 'Twenty seconds after the contact: the ligament.', 'Veinte segundos después del contacto: el ligamento.'], ['a-punto-de-romperse', { sec: 56 }, 'Near the break.', 'A punto de romperse.'], ['roto', { sec: 80 }, 'The thread of light is whole.', 'El hilo de luz está entero.']],
});
//== distancia-inaccesible
const FIGURE = FIG({
  about: 'His example of the Plaza Mayor: the distance to the flagstaff found from a base and two angles, and what an error in the angles does.',
  size: [400, 330], title: 'Una distancia que no se puede pisar',
  sliders: [{ key: 'base', min: 10, max: 180, step: 5, at: 100, label: 'Base medida en el portal', tell: (v) => `${v} m` }, { key: 'err', min: -2, max: 2, step: 0.25, at: 1, label: 'Error en cada ángulo', tell: (v) => `${v > 0 ? '+' : ''}${num(v)}°` }],
  place(s) { const D = 200; const a = [-s.base / 2, 0]; const b = [s.base / 2, 0]; const true1 = Math.atan2(D, s.base / 2) / RAD; const seen = true1 + s.err; const got = seen < 89.95 ? (s.base / 2) * Math.tan(seen * RAD) : Infinity; const top = [0, Math.min(got, 1e6)]; return { D, base: s.base, err: s.err, a, b, true1, seen, open: seen >= 89.95, got: Math.min(got, 1e6), top, angle: 180 - 2 * true1 }; },
  claims: (p) => { const q = p.open ? null : cross(p.a, [Math.cos(p.seen * RAD), Math.sin(p.seen * RAD)], p.b, [-Math.cos(p.seen * RAD), Math.sin(p.seen * RAD)]); return [['where the two sights meet', q ? q[1] : p.got, p.got, 1e-6], ['by the law of sines', (p.base * Math.sin(p.true1 * RAD) ** 2) / Math.sin(p.angle * RAD), p.D, 1e-9]]; },
  draw(p) {
    const k = 0.92; const y0 = 284; const put = ([x, y]) => [200 + x * k, y0 - y * k]; const o = []; const A = put(p.a); const B = put(p.b); const F = put([0, p.D]);
    o.push(box(40, y0 + 6, 320, 10, { ...WASH }), small(48, y0 + 32, 'portal de los Mercaderes', { 'text-anchor': 'start' })); o.push(seg(A, B, BOLD), small(B[0] + 10, y0, `base, ${p.base} m`, { 'text-anchor': 'start' }));
    o.push(seg(A, F, { 'stroke-width': 1.2 }), seg(B, F, { 'stroke-width': 1.2 })); o.push(seg(F, add(F, [0, -26]), { 'stroke-width': 2 }), poly([add(F, [0, -26]), add(F, [22, -20]), add(F, [0, -13])], { fill: LEAF, stroke: LEAF }), small(F[0] + 28, F[1] - 6, 'el asta, a 200 m', { 'text-anchor': 'start' }));
    if (p.err) { const reach = Math.min(p.got, 294); const f = p.open ? 294 : reach; const end = (q, dir) => put([q[0] + dir * (f / Math.tan(p.seen * RAD)), f]); o.push(seg(A, end(p.a, 1), { ...MARK, 'stroke-dasharray': '6 4' }), seg(B, end(p.b, -1), { ...MARK, 'stroke-dasharray': '6 4' })); if (p.got < 294) { const q = put([0, p.got]); o.push(circle(q[0], q[1], 5, MARK)); } }
    return o;
  },
  say: (p) => (p.err === 0 ? `Con ángulos exactos salen ${fixed(p.D, 0)} m. En el asta, las dos visuales forman ${fixed(p.angle)}°: ésa es la paralaje.` : p.open ? 'Con ese error las dos visuales ya no se cortan: la base es demasiado corta.' : `Con un error de ${num(Math.abs(p.err))}° por ${p.err > 0 ? 'exceso' : 'defecto'} salen ${p.got > 9999 ? 'más de 10 000' : fixed(p.got, 0)} m en lugar de 200.`),
  table: ['Base', 'Paralaje', 'Con un grado de más salen'], rows: () => [20, 50, 100, 180].map((b) => { const t = Math.atan2(200, b / 2) / RAD; return [`${b} m`, `${fixed(180 - 2 * t)}°`, t + 1 < 90 ? `${fixed((b / 2) * Math.tan((t + 1) * RAD), 0)} m` : 'no se cortan']; }),
  summary: ['A base measured along the arcade of the Mercaderes, and the two lines of sight from its ends to the flagstaff, two hundred metres away. If both angles are taken a little too large, the sights meet too far; if too small, too near. With a base of a hundred metres an error of one degree gives 215 metres instead of 200. With a base of twenty it gives 305, and with a shorter one the sights no longer meet.', 'Una base medida en el portal de los Mercaderes y las dos visuales que van de sus extremos al asta-bandera, a doscientos metros. Si los dos ángulos se toman algo mayores, las visuales se cortan más lejos; si menores, más cerca. Con una base de cien metros, un grado de error da 215 metros en lugar de 200. Con una de veinte da 305, y con una más corta las visuales ya no se cortan.'],
  plates: [['base-larga', { base: 100, err: 1 }, 'A base of 100 metres and an error of one degree.', 'Una base de 100 metros y un error de un grado.'], ['base-corta', { base: 25, err: 1 }, 'A base of 25 metres and the same error.', 'Una base de 25 metros y el mismo error.'], ['sin-error', { base: 100, err: 0 }, 'The angles without error.', 'Los ángulos sin error.']],
});
//== paralaje-del-sol
const EARTH = 6378.2; const LEAGUE = 4.19; const away = (p) => EARTH / Math.sin((p / 3600) * RAD) / LEAGUE / 1e6; // millions of Mexican leagues
const FOUND = [['Encke, 1769', 8.58], ['Powalky, 1769', 8.86], ['la mayor que cita', 8.96], ['hoy', 8.794]];
const FIGURE = FIG({
  about: 'The parallax of the Sun is the angle under which the radius of the Earth would be seen from the Sun; from it follows the distance.',
  size: [400, 292], title: 'La paralaje y la distancia del Sol',
  sliders: [{ key: 'par', min: 8.5, max: 9, step: 0.01, at: 8.6, label: 'Paralaje del Sol', tell: (v) => `${fixed(v, 2)}″` }],
  place: (s) => ({ par: s.par, d: away(s.par), km: away(s.par) * LEAGUE }),
  claims: (p) => [['36 and a half million leagues at 8.6', away(8.6), 36.5, 0.002], ['the small angle rule', (EARTH * 206264.806) / p.par / LEAGUE / 1e6, p.d, 1e-6], ['three or four tenths of a second are a million and a half leagues', away(8.58) - away(8.94), 1.5, 0.03], ['today: 149.6 million kilometres', away(8.794) * LEAGUE, 149.6, 0.001]],
  draw(p) {
    const o = []; const y = 84; const sx = 354 - (9 - p.par) * 0; o.push(circle(52, y, 26, { fill: WATER, 'fill-opacity': 0.18, stroke: WATER }), spot([52, y], 2), seg([52, y], [52, y - 26], { 'stroke-width': 2.4 }), small(30, y - 30, 'la Tierra', { 'text-anchor': 'middle' }), label(62, y - 8, 'r', { 'font-style': 'italic', 'font-family': SERIF, 'font-size': 14 }));
    o.push(circle(sx, y, 11, GOLDEN), small(sx, y - 18, 'el Sol'), seg([52, y], [sx, y]), seg([52, y - 26], [sx, y])); const a = Math.atan2(26, sx - 52) / RAD; o.push(arc([sx, y], 96, 180 - a, 180, { ...MARK }), small(sx - 104, y + 18, `paralaje, ${fixed(p.par, 2)}″`), small(203, y + 40, `${fixed(p.d)} millones de leguas`, { 'font-size': 14, 'font-weight': 600 }));
    const x = (v) => 40 + (v - 8.5) * 640; const h = 204; o.push(seg([x(8.5), h], [x(9), h])); [8.5, 8.6, 8.7, 8.8, 8.9, 9].forEach((v) => o.push(seg([x(v), h - 4], [x(v), h + 4]), small(x(v), h + 32, `${fixed(v)}″`)));
    [[-46, 'middle'], [-24, 'middle'], [-46, 'middle'], [-46, 'middle']].forEach(([dy, an], i) => { const [q, v] = FOUND[i]; const yy = h + dy; o.push(seg([x(v), yy + 5], [x(v), h], { stroke: i === 3 ? LEAF : 'currentColor', 'stroke-width': 1.2 }), small(x(v), yy, q, { 'text-anchor': an, 'font-size': 11.5 })); });
    o.push(poly([[x(p.par), h + 3], [x(p.par) - 6, h + 18], [x(p.par) + 6, h + 18]], { fill: HI, stroke: HI, 'fill-opacity': 0.9 })); o.push(small(200, 272, 'El triángulo está exagerado: a escala, el Sol quedaría a 23 500 radios.')); return o;
  },
  say: (p) => `Con ${fixed(p.par, 2)}″ el Sol está a ${fixed(p.d)} millones de leguas mexicanas, o ${fixed(p.km, 0)} millones de kilómetros.`,
  table: ['Valor', 'Paralaje', 'Distancia en millones de leguas'], rows: () => FOUND.map(([q, v]) => [q, `${v}″`, fixed(away(v))]),
  summary: ['A right-angled triangle from the Earth to the Sun: its short side is the radius of the Earth and the angle at the Sun is the parallax. The smaller the angle, the farther the Sun. At 8.6 seconds of arc the distance is thirty-six and a half million Mexican leagues. A scale marks the values that he quotes, from 8.58 to 8.96, and today’s, 8.794, which gives 149.6 million kilometres.', 'Un triángulo rectángulo de la Tierra al Sol: el lado corto es el radio de la Tierra y el ángulo en el Sol es la paralaje. Cuanto menor el ángulo, más lejos el Sol. Con 8.6 segundos de arco la distancia es de treinta y seis millones y medio de leguas mexicanas. Una escala marca los valores que él cita, de 8.58 a 8.96, y el de hoy, 8.794, que da 149.6 millones de kilómetros.'],
  plates: [['ocho-seis', { par: 8.6 }, 'The parallax accepted from the transits of the 18th century.', 'La paralaje aceptada desde los tránsitos del siglo XVIII.'], ['de-hoy', { par: 8.79 }, 'The value of today.', 'El valor de hoy.'], ['mayor', { par: 8.96 }, 'The greatest that he quotes.', 'La mayor que él cita.']],
});
//== dos-cuerdas
const SHIFT = (par, h) => par * (1 / 0.26437 - 1 / 0.98474) * h; // seconds of arc, for a station h radii of the Earth off the middle
const lasts = (d) => (2 * Math.sqrt((SUN - VENUS) ** 2 - d ** 2)) / SPEED;
const FIGURE = FIG({
  about: 'Halley’s method: two observers, one to the north and one to the south, see Venus cross the Sun along two chords of different length.',
  size: [400, 384], title: 'Dos cuerdas en el Sol',
  sliders: [{ key: 'north', min: 0, max: 0.9, step: 0.05, at: 0.55, label: 'Observador del norte, en radios de la Tierra', tell: (v) => fixed(v, 2) }, { key: 'south', min: 0, max: 0.9, step: 0.05, at: 0.65, label: 'Observador del sur, en radios de la Tierra', tell: (v) => fixed(v, 2) }],
  selects: [{ key: 'big', values: ['1', '5'], at: '5', label: 'Separación de las cuerdas', names: ['a escala', 'cinco veces mayor'] }],
  place(s) { const a = SHIFT(8.794, s.north); const b = SHIFT(8.794, s.south); const dn = LEAST - a; const ds = LEAST + b; return { n: s.north, s: s.south, a, b, dn, ds, tn: lasts(dn), ts: lasts(ds), apart: a + b, big: Number(s.big), more: (lasts(dn) - lasts(ds)) * 60 }; },
  claims(p) { const c = (q) => { const t = lasts(q) / 2; return Math.hypot(t * SPEED, q); }; const Dv = 0.26437; const Ds = 0.98474; const e = p.n + p.s; const back = e ? p.apart / e / ((Ds - Dv) / (Dv * Ds)) : 8.794; return [['the chords end on the edge', c(p.dn), SUN - VENUS, 1e-9], ['the parallax found again from the two chords', back, 8.794, 1e-9], ['as similar triangles', (e * (Ds - Dv)) / Dv, (p.apart / 8.794) * Ds, 1e-9], ['his 2.7, the sizes of the two triangles', (Ds - Dv) / Dv, 2.7, 0.012]]; },
  draw(p) {
    const o = []; const c = [200, 128]; const k = 106 / SUN; o.push(circle(...c, SUN * k, GOLDEN)); const chord = (d, col, q) => { const dd = LEAST + (d - LEAST) * p.big; const half = Math.sqrt(Math.max(0, (SUN) ** 2 - dd ** 2)); const y = c[1] - dd * k; o.push(seg([c[0] - half * k, y], [c[0] + half * k, y], { stroke: col, 'stroke-width': 2.4 })); return y; };
    const ys = chord(p.ds, HI); const yn = chord(p.dn, WATER); o.push(small(318, clamp(Math.max(yn + 8, ys + 16), 40, 130), 'vista del norte', { fill: WATER, 'text-anchor': 'start', 'font-size': 11.5 }), small(318, clamp(ys - 1, 14, 100), 'vista del sur', { fill: HI, 'text-anchor': 'start', 'font-size': 11.5 })); o.push(label(200, 176, 'el Sol'));
    // the plan from the side: the Earth at the left, Venus, the Sun at the right
    const y0 = 292; const xE = 46; const xV = 128; const xS = 352; const r = 22; const lift = (h) => y0 - h * r; o.push(circle(xE, y0, r, { fill: WATER, 'fill-opacity': 0.12 }), small(xE, y0 + 42, 'la Tierra'), box(xS - 4, y0 - 62, 8, 124, { ...GOLDEN }), small(xS, y0 + 80, 'el Sol')); const nP = [xE, lift(p.n)]; const sP = [xE, lift(-p.s)]; const V = [xV, y0]; const on = (q) => mix(q, V, (xS - xE) / (xV - xE)); const nS = on(nP); const sS = on(sP); const cl = (q, a) => (Math.abs(a[1] - y0) > 82 ? mix(q, a, 82 / Math.abs(a[1] - y0)) : a);
    o.push(seg(nP, cl(nP, nS), { stroke: WATER, 'stroke-width': 1.8 }), seg(sP, cl(sP, sS), { stroke: HI, 'stroke-width': 1.8 }), spot(nP, 4), spot(sP, 4), circle(...V, 5, BLACK), small(xV, y0 - 14, 'Venus'), small(xE - 0, y0 - 42, 'norte', { 'font-size': 11.5 })); return o;
  },
  say: (p) => (p.apart < 0.01 ? 'Sin distancia entre los observadores no hay dos cuerdas.' : `Las dos cuerdas quedan a ${fixed(p.apart)}″ una de otra. El paso dura ${fixed(p.more)} minutos más para el observador del norte.`),
  table: ['Observador', 'Distancia de la cuerda al centro', 'Duración entre contactos interiores'], rows: (p) => [['Del norte', p.dn, p.tn], ['Del sur', p.ds, p.ts]].map(([q, d, t]) => [q, `${fixed(d)}″`, `${Math.floor(t)} h ${fixed((t % 1) * 60)} min`]),
  summary: ['Above, the Sun with the two chords along which Venus is seen to pass. The observer in the north sees it lower, nearer to the centre, along a longer chord. Below, from the side: the lines from the two observers cross at Venus and end on the Sun in the opposite order, 2.7 times farther apart than on the Earth. The chords are only some thirty seconds of arc apart, but the times of passing differ by many minutes. The turning of the Earth is left out.', 'Arriba, el Sol con las dos cuerdas por las que se ve pasar a Venus. El observador del norte la ve más abajo, más cerca del centro, por una cuerda más larga. Abajo, de lado: las visuales de los dos observadores se cruzan en Venus y terminan en el Sol en orden contrario, 2.7 veces más separadas que en la Tierra. Las cuerdas se apartan apenas unos treinta segundos de arco, pero las duraciones difieren en muchos minutos. No se cuenta el giro de la Tierra.'],
  plates: [['dos-cuerdas', {}, 'The two chords, with their distance five times enlarged.', 'Las dos cuerdas, con su separación aumentada cinco veces.'], ['a-escala', { big: '1' }, 'The same chords to scale.', 'Las mismas cuerdas a escala.'], ['muy-lejos', { north: 0.9, south: 0.9 }, 'Two observers as far apart as can be.', 'Dos observadores lo más lejos posible.']],
});
//== el-error-de-la-hora
const RATE = 1500 / 9;
const FIGURE = FIG({
  about: 'How an error in the time of a contact passes to the parallax, by his own numbers.',
  size: [400, 270], title: 'Lo que pesa un segundo',
  sliders: [{ key: 'sec', min: 0, max: 30, step: 0.5, at: 11, label: 'Error en la diferencia de duraciones', tell: (v) => `${num(v)} s` }],
  place: (s) => ({ sec: s.sec, e: s.sec / RATE }),
  claims: (p) => [['his 167', RATE, 167, 0.003], ['his second and two thirds', 0.01 * RATE, 1.67, 0.003], ['by the rule of three', (9 * p.sec) / 1500, p.e, 1e-9], ['half a second of arc is thirteen seconds of time', 0.5 / (60 / (26 * 60)), 13, 1e-9]],
  draw(p) {
    const o = []; const x = (v) => 56 + v * 10.6; const y = (v) => 214 - v * 860; o.push(seg([x(0), y(0)], [x(31), y(0)]), seg([x(0), y(0)], [x(0), y(0.2)])); [0, 5, 10, 15, 20, 25, 30].forEach((v) => o.push(seg([x(v), y(0)], [x(v), y(0) + 4]), small(x(v), y(0) + 18, String(v)))); [0.05, 0.1, 0.15].forEach((v) => o.push(seg([x(0) - 4, y(v)], [x(0), y(v)]), small(x(0) - 8, y(v) + 4, `${fixed(v, 2)}″`, { 'text-anchor': 'end' })));
    o.push(box(x(0), y(0.01), x(1.67) - x(0), y(0) - y(0.01), { fill: LEAF, 'fill-opacity': 0.5, stroke: LEAF }), seg([x(0), y(0)], [x(30), y(30 / RATE)], BOLD)); 
    o.push(seg([x(p.sec), y(0)], [x(p.sec), y(p.e)], { ...MARK, 'stroke-dasharray': '5 4' }), seg([x(0), y(p.e)], [x(p.sec), y(p.e)], { ...MARK, 'stroke-dasharray': '5 4' }), circle(x(p.sec), y(p.e), 5, { fill: HI, stroke: HI })); o.push(label(x(16), y(0.004), 'lo que se deseaba: 0.01″', { 'text-anchor': 'start', fill: LEAF, 'font-size': 11.5 })); o.push(small(x(31), y(0) + 38, 'segundos de reloj', { 'text-anchor': 'end' }), small(x(0) + 6, y(0.2) + 4, 'error en la paralaje', { 'text-anchor': 'start' })); return o;
  },
  say: (p) => `Un error de ${num(p.sec)} s en la diferencia de duraciones deja un error de ${fixed(p.e, 3)}″ en la paralaje.`,
  table: ['Error de la hora', 'Error de la paralaje'], rows: () => [1.67, 5, 11, 13, 20, 30].map((v) => [`${v} s`, `${fixed(v / RATE, 3)}″`]),
  summary: ['A straight line: across, the error in the difference of the two durations, in seconds of time; upwards, the error that it leaves in the parallax. With a difference of 1,500 seconds and a parallax of nine, he finds that they stand as 167 to one. To have the parallax to a hundredth of a second of arc, the times must be good to 1.67 seconds. He and Jimenez differed by eleven seconds on the average.', 'Una recta: a lo ancho, el error en la diferencia de las dos duraciones, en segundos de reloj; a lo alto, el error que deja en la paralaje. Con una diferencia de 1500 segundos y una paralaje de nueve, él halla que están como 167 a uno. Para tener la paralaje hasta el centésimo de segundo de arco, las horas han de ser buenas hasta 1.67 segundos. Él y Jiménez difirieron en unos once, en promedio.'],
  plates: [['once-segundos', { sec: 11 }, 'Eleven seconds, the mean difference of the two observers.', 'Once segundos, la diferencia media de los dos observadores.'], ['lo-que-hacia-falta', { sec: 1.5 }, 'What was needed for the hundredth of a second.', 'Lo que hacía falta para el centésimo de segundo.'], ['trece-segundos', { sec: 13 }, 'Thirteen seconds, his estimate for half a second of arc.', 'Trece segundos, lo que él calcula para medio segundo de arco.']],
});
//== cada-ocho-anos
// The least distance of Venus from the centre of the Sun at the conjunctions of December, in minutes of arc, north positive: 1874 and 1882 as observed since, and the same step before and after.
const YEARS = [[1866, 38.3], [1874, 13.8], [1882, -10.6], [1890, -35.1]]; const HALF = SUN / 60;
const NEXT = [[1761, 6], [1769, 6], [1874, 12], [1882, 12], [2004, 6], [2012, 6], [2117, 12], [2125, 12]];
const FIGURE = FIG({
  about: 'Why the transits of Venus come in pairs, eight years apart, and then not for more than a century.',
  size: [400, 336], title: 'Dos pasos, y luego un siglo',
  sliders: [{ key: 'k', min: 0, max: 3, at: 1, label: 'Diciembre de', tell: (v) => String(YEARS[Math.round(v)][0]) }],
  place(s) { const f = clamp(s.k, 0, 3); const i = Math.min(2, Math.floor(f)); const d = YEARS[i][1] + (YEARS[i + 1][1] - YEARS[i][1]) * (f - i); const year = YEARS[Math.round(f)][0]; return { d, year, on: Math.abs(YEARS[Math.round(f)][1]) < HALF, near: YEARS[Math.round(f)][1] }; },
  claims: (p) => [['the two of the pair cross the Sun', YEARS.filter((q) => Math.abs(q[1]) < HALF).length, 2], ['the change in eight years', YEARS[1][1] - YEARS[2][1], 24.4, 0.01], ['five returns of Venus are eight years', (5 * 584) / 365, 8, 1e-9], ['two changes are more than the breadth of the Sun', 2 * 24.4 > 2 * HALF ? 1 : 0, 1], ['his 105 and 121 years', NEXT[2][0] - NEXT[1][0] + (NEXT[4][0] - NEXT[3][0]), 105 + 122], ['pairs are eight years apart', NEXT.filter((q, i) => i % 2 && q[0] - NEXT[i - 1][0] === 8).length, 4]],
  draw(p) {
    const o = []; const k = 2.05; const c = [200, 128]; o.push(circle(...c, HALF * k, GOLDEN), label(200, 132, 'el Sol')); const u = [Math.cos(14.7 * RAD), -Math.sin(14.7 * RAD)]; const nrm = [-Math.sin(14.7 * RAD), -Math.cos(14.7 * RAD)];
    YEARS.forEach(([y, d]) => { const m = add(c, nrm, d * k); const on = Math.abs(d) < HALF; o.push(seg(add(m, u, -150), add(m, u, 142), { 'stroke-width': y === p.year ? 2.4 : 1, stroke: on ? HI : 'currentColor', ...(on ? {} : { 'stroke-dasharray': '4 4' }) })); const q = add(m, u, 150); o.push(small(clamp(q[0] + 24, 0, 372), clamp(q[1] + 4, 14, 230), String(y), { 'font-weight': y === p.year ? 700 : 400 })); });
    const v = add(c, nrm, p.d * k); o.push(circle(...v, 4, BLACK));
    const x = (y) => 30 + ((y - 1750) * 340) / 390; const h = 284; o.push(seg([x(1750), h], [x(2140), h])); NEXT.forEach(([y, m], i) => { o.push(circle(x(y), h, 4.5, { fill: m === 6 ? WATER : HI, stroke: m === 6 ? WATER : HI }), small(x(y) + (i % 2 ? 7 : -7), h + (i % 2 ? 22 : -12), String(y), { 'font-size': 11 })); }); o.push(small(200, 326, 'rojo, los de diciembre; azul, los de junio')); return o;
  },
  say: (p) => (p.on ? `En ${p.year} Venus cruza el Sol, a ${fixed(Math.abs(p.near))}′ de su centro por el ${p.near > 0 ? 'norte' : 'sur'}.` : `En ${p.year} Venus pasa a ${fixed(Math.abs(p.near))}′ del centro, fuera del Sol, por el ${p.near > 0 ? 'norte' : 'sur'}: no hay tránsito.`),
  table: ['Año', 'Mes', 'Años desde el anterior'], rows: () => NEXT.map(([y, m], i) => [String(y), m === 6 ? 'junio' : 'diciembre', i ? String(y - NEXT[i - 1][0]) : '—']),
  summary: ['The way of Venus past the Sun in December of 1866, 1874, 1882 and 1890. After eight years the Earth and Venus meet again at nearly the same place, but Venus passes some 24 minutes of arc farther south. The Sun is 32 minutes wide, so two of these ways cross it and never three. Below, on a line of years from 1750 to 2140, the transits stand in pairs: 1761 and 1769, 1874 and 1882, 2004 and 2012, 2117 and 2125.', 'El camino de Venus junto al Sol en diciembre de 1866, 1874, 1882 y 1890. A los ocho años la Tierra y Venus se encuentran otra vez casi en el mismo lugar, pero Venus pasa unos 24 minutos de arco más al sur. El Sol mide 32 minutos de ancho: dos de esos caminos lo cruzan, nunca tres. Abajo, en una línea de años de 1750 a 2140, los tránsitos van por pares: 1761 y 1769, 1874 y 1882, 2004 y 2012, 2117 y 2125.'],
  plates: [['de-1874', { k: 1 }, 'December of 1874: Venus crosses in the north.', 'Diciembre de 1874: Venus cruza por el norte.'], ['de-1882', { k: 2 }, 'December of 1882: Venus crosses in the south.', 'Diciembre de 1882: Venus cruza por el sur.'], ['de-1890', { k: 3 }, 'December of 1890: Venus passes outside the Sun.', 'Diciembre de 1890: Venus pasa fuera del Sol.']],
});
