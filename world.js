// The park, the street, the house and the room: one place, in metres. Every drawing is listed here with where it stands.
import { atlas } from './atlas.js';
import { N } from './gl.js';
export const FRONT = -108, FLOOR = 5.5, WALL = FRONT - 4.6, DESK = FLOOR + 1.05, WINDOW = 7.05;         // the open window, and the room behind it. The desk is raised to standing height
export const GLASS = { w: .95, h: .95 / 1.749, x: 0, y: DESK + .435, z: WALL + .30 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ratio = n => atlas[n][3] / atlas[n][4], items = [];
// h: height. back: distance used for the drawing order. near: closer than this it fades out of the way
const put = (n, x, y, z, h, o = {}) => { const it = { n, x, y, z, h, w: h * ratio(n), kind: 0, near: 1.4, ...o }; items.push(it); return it; };
const shade = (x, y, z, w, d, k = .5, o = {}) => items.push({ kind: 2, x, y, z, w, flat: d, k, near: .1, soft: [1, 0, 0], back: 900, tint: [.42, .47, .36], ...o });
const box = (x, y, z, w, h, tint, o = {}) => items.push({ kind: 3, x, y, z, w, h, tint, near: .15, ...o });
const tree = (n, x, z, h, o) => { put(n, x, 0, z, h, o); shade(x + h * .10, .02, z + .2, h * ratio(n) * 1.05, h * .34, .62); }, who = (n, x, z, h, o) => { const it = put(n, x, 0, z, h, o); shade(x, .03, z + .05, h * ratio(n) * .9, h * .30, .6, { of: it, off: h * .07 }); return it; };
// a drawn cycle: which drawing to show, how many a second
const cycle = (o, name, order, t, fps) => { o.n = name + order[Math.floor(t * fps) % order.length]; };
const walk = z => 3.6 * Math.sin(z * .045 + 1.1) * Math.min(1, Math.max(0, (-60 - z) / -32 + 1));

// ---- the lawn, and what is far away
items.push({ kind: 1, x: 0, y: 0, z: 34, w: 280, flat: 215, back: 1000, near: .1 });
for (const [n, x, z, h] of [['tower1', -74, -205, 74], ['tower2', -44, -232, 72], ['site', -108, -215, 88], ['flats', -22, -190, 40], ['glass', 46, -214, 68], ['tower2', 78, -240, 84], ['tower1', 112, -222, 74], ['flats', 26, -186, 36], ['site', 66, -192, 56], ['flats', -140, -196, 46], ['glass', 148, -230, 70]]) put(n, x, 0, z, h, { near: 8 });
for (let i = -3; i < 4; i++) put('viaduct', i * 58.6, 0, -140, 10.25, { near: 6 });
put('train', 0, 9.05, -139.5, 5.2, { near: 6, move: (t, o) => { o.x = ((t * 11 + 40) % 260) - 130; } });
for (const [n, x, z, h] of [['neem', -36, -124, 11], ['peepal', 33, -126, 12], ['gulmohar', -52, -120, 8], ['neem', 54, -122, 11], ['ashoka', -24, -121, 12], ['ashoka', -20, -123, 11], ['ashoka', 23, -122, 12], ['palm', 19, -120, 12]]) tree(n, x, z, h);

// ---- the house he works from, and its street
put('villa', 0, -.05, FRONT, 11.65, { near: .12, w: 11.65 * ratio('villa') });
{ const v = items.at(-1); v.x = -(672 - 176 - 1005 / 2) / 1005 * v.w; }                                  // the window stands on the centre line
tree('ashoka', -12.5, -106.5, 10); tree('ashoka', 13.2, -106.5, 10.5); tree('palm', -17, -106, 11); tree('bush', 16.5, -104.5, 2.4); tree('bush', -9.6, -104.2, 1.7); tree('hedge', -20, -104, 1.8); tree('hedge', 21, -104, 1.8);
who('car', 0, -100.4, 2.1, { move: (t, o) => { o.x = -34 + (t - 8) * 6.5; } }); who('auto', 0, -95.6, 2.5, { move: (t, o) => { o.x = -25 + (t - 8) * 4.4; } }); who('cyclist', 0, -94.2, 2.5, { move: (t, o) => { o.x = 1.5 + (t - 8) * 2.6; } });

// ---- the pond. Drawn from straight above and laid flat, so it stays in the ground from every angle. Places in it are parts of its width and depth
const POND = { x: -10, z: -21.5, w: 15.5, d: 15.5 * 605 / 1103 }, at = (u, v) => [POND.x + (u - .5) * POND.w, POND.z + v * POND.d];
items.push({ kind: 0, n: 'pond', x: POND.x, y: .015, z: POND.z + POND.d, w: POND.w, flat: POND.d, back: 800, near: .3 });
[[.004, .585], [.026, .77], [.07, .87], [.135, .94], [.20, .975], [.28, .965], [.35, .925], [.65, .92], [.71, .965], [.77, .98], [.84, .95], [.91, .89], [.96, .80], [.99, .68], [.992, .57], [.985, .46], [.915, .22], [.84, .12], [.71, .04], [.56, .01], [.40, .02], [.28, .07], [.16, .17], [.08, .27], [.026, .42]].forEach(([u, v], i) => { const [x, z] = at(u, v), h = (.34 + .30 * v) * (1 + .35 * Math.sin(i * 2.4)); shade(x + .05, .02, z + .10, h * 2.2, h * .8, .7, { back: 798 }); put('stone' + (1 + i * 3 % 5), x, -.03, z, h, { flip: i % 2 }); });
for (const [n, u, v, h, go] of [['duck1', .36, .52, .62, .16], ['duck2', .84, .70, .66, -.14], ['duck3', .20, .66, .56, .03], ['duck2', .74, .46, .58, -.10], ['duck1', .54, .30, .50, .13]]) { const [x, z] = at(u, v), it = put(n, x, .0, z, h, { move: (t, o) => { o.x = x + go * t; o.y = .01 * Math.sin(t * 2 + u * 9); } }); shade(x, .025, z + .08, h * 2.4, .42, .55, { of: it, back: 799, tint: [.20, .32, .34] }); }
{ const [x, z] = at(.555, .90), [x2, z2] = at(.455, .925); who('feedboy', x, z, 1.55); who('feedgirl', x2, z2, 1.5); }
{ const [x, z] = at(.05, .20), [x2, z2] = at(.93, .14), [x3, z3] = at(.12, .10); tree('reeds', x, z, 2); tree('reeds', x2, z2, 1.7); tree('reeds', x3, z3, 1.8); }
tree('gulmohar', -23.5, -31, 9.5); tree('peepal', -14, -38.5, 11); tree('bush', -9.5, -34, 2.1); tree('neem', -29, -14, 11.5);
who('couple', 4.9, -21.5, 2.15);

// ---- the playground
{ const H = 4, s = H / 323, x = 10.4, z = -30, F = put('frame', x, 0, z, H), beam = (382 - 88) * s; for (const k of [-1.75, 1.75]) shade(x + k, .02, z, 1.6, 1.0, .5);
  const hung = (n, dx, kx, ph, a) => { const it = put(n, x + dx, 0, z, 2.95, { back: -z - .05, move: (t, o) => { o.turn = Math.sin(t * 1.9 + ph) * a; } }); it.hang = [x + dx, beam, kx, 1]; shade(x + dx + .2, .025, z + .1, 1.3, .6, .5); };
  hung('swinggirl', -1.05, .19, 0, .34); hung('swingboy', .95, .72, 1.9, .22); }
{ const x = 14.6, z = -22.8; put('pivot', x, 0, z, 1); shade(x, .02, z + .05, 3.8, .8, .5); const it = put('plank', x, 0, z + .02, 2.4, { move: (t, o) => { o.turn = -.093 + Math.sin(t * 1.5) * .15; } }); it.hang = [x, .86, .5, .374]; }
who('slide', 18.4, -34, 4.2); who('dome', 25, -40, 4.1); tree('neem', 23, -25, 10.5); tree('gulmohar', 13.4, -43.5, 9); tree('bush', 5.6, -35, 1.9); tree('ashoka', 28, -31, 11); tree('hedge', 20, -44.5, 1.6);

// ---- one ball of a cricket match, timed for when the plane goes past
const step = (t, times) => { let i = 0; while (i < times.length && t >= times[i]) i++; return i; }, BAT = -8.6, over = t => t - 6.1;
who('bowl0', 0, -54, 2.35, { move: (t, o) => { const p = over(t); o.x = -16.6 + Math.min(p, 1) * 2.2; o.n = 'bowl' + (p < 0 ? Math.floor(t * 7) % 2 : step(p, [.18, .36, .54, .68, .92])); } });
who('bat0', BAT, -54, 2.5, { flip: 1, move: (t, o) => { o.n = 'bat' + step(over(t), [.45, .85, 1.08, 1.22, 1.40]); } }); put('stumps', BAT + 1.35, 0, -54.05, 1.15);
put('ball', 0, 0, -53.95, .17, { move: (t, o) => { const p = over(t), a = clamp((p - .70) / .36), b = clamp((p - 1.06) / .22), c = Math.max(0, p - 1.30); o.gone = p < .70 || p > 3.2; o.x = p < 1.06 ? mix(-13.2, BAT - 3, a) : p < 1.30 ? mix(BAT - 3, BAT - .75, b) : BAT - .75 - c * 9; o.y = p < 1.06 ? mix(2.15, .06, a * a) : p < 1.30 ? mix(.06, .62, b) : .62 + 9 * c - 4.9 * c * c; if (o.y < 0) o.gone = 1; } });

// ---- a run, a kite, a walk, a dog
who('girl0', 0, -43, 2, { move: (t, o) => { o.x = .3 + (t - 6) * 3; cycle(o, 'girl', [0, 1, 2, 3], t, 8.5); } });
const boy = who('boy0', 0, -50, 2.2, { move: (t, o) => { o.x = 5.4 + (t - 7) * 2.5; cycle(o, 'boy', [0, 1, 2, 3], t + .1, 8); } }), kite = put('kite', 0, 0, -50, 2, { move: (t, o) => { o.x = boy.x + 5.2 + Math.sin(t * .7) * .7; o.y = 8.4 + Math.sin(t * 1.1) * .45; o.turn = Math.sin(t * .9) * .12; } });
items.push({ kind: 3, string: 1, x: 0, y: 0, z: -50.02, w: 1, h: 1, tint: [.35, .35, .36], near: .5 });
who('woman7', 0, -31.5, 2.25, { move: (t, o) => { o.x = 1.9 + (t - 5) * 1.35; cycle(o, 'woman', [7, 2, 1, 4, 5, 6], t, 7); } }); who('dogman0', 0, -64, 2.35, { move: (t, o) => { o.x = 1.6 + (t - 7.5) * 1.4; cycle(o, 'dogman', [0, 1, 2, 3], t, 6.5); } }); who('gardener', -9.5, -78, 2.3); tree('bush', -13.4, -79, 1.9); tree('bush', 11.5, -80, 2.2);
tree('peepal', -21, -62, 12); tree('neem', 19.5, -60, 11.5); tree('gulmohar', 15, -76, 9); tree('neem', -18, -84, 10.5); tree('palm', 10.5, -86, 10); tree('palm', -10.5, -87, 9.5); tree('ashoka', 23, -86, 11); tree('hedge', -15, -71, 1.5); tree('hedge', 13.5, -70, 1.5);
tree('neem', 14.5, -5, 11.5); tree('gulmohar', 21, 4, 10); tree('hedge', 12, -12, 1.5); tree('bush', 8.6, 2, 2); tree('palm', -14, 3, 11); tree('ashoka', -19, 8, 11);
for (const z of [-62, -84]) put('post', walk(z) + 4, 0, z, 4.4, { near: 1 }); for (const z of [-30, -84]) put('post', walk(z) - 4, 0, z, 4.4, { near: 1 });
// tufts, so the lawn is more than a tint
{ let q = 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 120; i++) { const z = 14 - rnd() * 104, x = (rnd() - .5) * 60, h = .32 + rnd() * .38; if (Math.abs(x - walk(z)) < 2.1 || x > -19 && x < -1 && z < -11 && z > -24) continue; put(i % 9 ? 'reeds' : 'bush', x, -.02, z, i % 9 ? h : h * 1.5, { flip: i % 2, near: 1.8 }); } }
for (const [n, x, y, z, k] of [['bird1', -6, 17, -62, 0], ['bird2', -3.4, 18.2, -63, 1], ['bird3', -8.8, 18.8, -64, 2], ['bird1', 21, 20, -80, 3], ['bird2', 24, 19, -80, 4]]) put(n, x, y, z, 1.25, { move: (t, o) => { o.x = x + t * 1.1; o.y = y + Math.sin(t * .9 + k) * .4; } });
const parkEnd = items.length;

// ---- his room. Everything is where it is seen from every angle: nothing is moved between views
const R = WALL, D = R + .43, on = (n, x, z, h, id = 0, o = {}) => { const w = h * ratio(n) * (o.foot ?? .8); shade(x + h * .07, DESK + .002, z + .02, w * 1.25, .20, .85, { back: 300 + z, soft: [1, 0, 0], tint: [.13, .10, .08] }); return put(n, x, DESK - .004, z, h, { near: .22, id, face: .75, ...o }); }, wall = (n, x, y, h, id = 0, z = .03) => { const w = h * ratio(n), round = n === 'panel'; shade(x + .02, y - .05, R + .004, w + (round ? .16 : .10), 0, round ? .9 : .62, { h: h + (round ? .12 : .08), soft: round ? [1, 0, 0] : [0, .30, .22], tint: [.30, .27, .25], back: null }); return put(n, x, y, R + z, h, { near: .3, id }); };
// a real room: 4.7 m wide, 2.75 m high, a wall on each side
const RW = 4.7, RH = 2.75, X0 = RW / 2, DEEP = 4.6, mid = R + DEEP / 2, shell = o => items.push({ kind: 4, near: .02, bz: R - 2, free: 1, tint: [0, 0, 0], ...o });
items.push({ kind: 5, x: 0, y: FLOOR, z: FRONT - .02, w: RW, flat: DEEP, near: .02, bz: R - 3 }); shell({ x: 0, y: FLOOR + RH, z: FRONT - .02, w: RW, flat: DEEP, tint: [2, 0, 0] }); shell({ x: 0, y: FLOOR, z: R, w: RW, h: RH }); for (const e of [-1, 1]) shell({ x: e * X0, y: FLOOR, z: mid, w: DEEP, h: RH, side: e, tint: [1, 0, 0] });
box(0, FLOOR, R + .006, RW, .09, [.93, .91, .88], { bz: R - 1.9 }); for (const e of [-1, 1]) box(e * (X0 - .004), FLOOR, mid, DEEP, .09, [.90, .88, .85], { side: e, bz: R - 1.9, free: 1, near: .05 });
for (const e of [-1, 1]) put('curtain', e * 1.42, FLOOR + .16, FRONT - .16, 2.42, { flip: e < 0, near: .42 });
['vata', 'pitta', 'kapha'].forEach((n, i) => { wall(n, (i - 1) * .50, DESK + .83, .47); put('light', (i - 1) * .50, DESK + 1.305, R + .07, .098, { near: .3 }); });
const plank = (x, y, w) => { shade(x + .02, y - .13, R + .004, w + .04, 0, .62, { h: .15, soft: [0, .12, .95], tint: [.30, .27, .25], back: null }); box(x, y - .028, R + .12, w, .028, [.62, .47, .33]); items.push({ kind: 3, x, y: y - .028, z: R + .12, w, flat: .12, tint: [.42, .31, .22], near: .2, bz: R + .119 }); }, stand = (n, x, y, h, o = {}) => put(n, x, y - .006, R + .09, h, { near: .3, ...o });
plank(1.36, DESK + .84, .94); stand('succulent', 1.03, DESK + .84, .17); stand('agave', 1.21, DESK + .84, .19); stand('books', 1.44, DESK + .84, .21); stand('robot', 1.69, DESK + .84, .18); wall('panel', 1.36, DESK + 1.13, .32).flip = 1; wall('panel', -1.10, DESK + .86, .42);
// bookcase in the left corner, a plant in the right one
const CX = -1.93, CW = 2.02 * ratio('case'); shade(CX + .1, FLOOR + .004, R + .42, CW + .5, .5, .9, { soft: [0, .2, .5], tint: [.25, .20, .17], back: null, bz: R - 1 }); shade(CX + CW / 2 + .12, FLOOR, R + .004, .34, 0, .7, { h: 2.0, soft: [0, .9, .1], tint: [.30, .27, .25], back: null, bz: R - 1 }); box(CX + CW / 2, FLOOR, R + .14, .28, 2.0, [.60, .47, .32], { side: 1, bz: R - .9 }); put('case', CX, FLOOR, R + .28, 2.02, { near: .3, bz: R - .8 });
shade(1.96, FLOOR + .004, R + .56, .85, .5, .9, { tint: [.25, .20, .17], back: null, bz: R - 1 }); put('fig', 1.94, FLOOR, R + .42, 1.62, { near: .3, bz: R - .8 });
// the desk: top, front edge, two legs
const DW = 2.86, DF = .84; shade(0, FLOOR + .004, R + DF + .05, DW + .3, .95, .9, { soft: [0, .15, .4], tint: [.25, .20, .17], back: null, bz: R - 1 });
for (const e of [-1, 1]) { const x = e * (DW / 2 - .32); box(x, FLOOR + .012, R + .80, .09, .03, [.14, .14, .15], { bz: R - .5 }); items.push({ kind: 3, x, y: FLOOR + .042, z: R + .80, w: .09, flat: .68, tint: [.24, .24, .26], near: .15, bz: R - .51 }); put('column', x, FLOOR + .04, R + .46, DESK - FLOOR - .08, { near: .15, bz: R - .4 }); }
box(0, DESK - .10, R + .46, DW - .62, .05, [.18, .18, .19], { bz: R - .45 });
items.push({ kind: 0, n: 'wood', x: 0, y: DESK, z: R + DF, w: DW, flat: DF - .02, near: .12, back: null, bz: R + .02 }); box(0, DESK - .042, R + DF, DW, .043, [.27, .19, .15], { bz: R + .021 });
shade(0, DESK + .001, R + DF - .055, 1.13, .47, .8, { soft: [0, .06, .10], tint: [.12, .08, .06], bz: R + .022, back: null }); items.push({ kind: 0, n: 'mat', x: 0, y: DESK + .003, z: R + DF - .07, w: 1.08, flat: 1.08 / ratio('mat'), near: .12, back: null, bz: R + .023 }, { kind: 0, n: 'notebook', x: -.78, y: DESK + .003, z: R + DF - .06, w: .17, flat: .17 / ratio('notebook'), near: .12, back: null, bz: R + .023 });
shade(0, DESK + .002, GLASS.z + .12, .62, .28, .9, { soft: [1, 0, 0], tint: [.12, .10, .09], back: null, bz: R + .024 }); shade(.03, DESK + .12, R + .005, 1.12, 0, .8, { h: .66, soft: [0, .14, .2], tint: [.30, .27, .25], back: null });
export const spots = {};
on('bonsai', -1.17, R + .26, .46, 0, { foot: .6 }); spots.lamp = on('lamp', -.76, R + .34, .38, 2); on('mouse', .405, R + .56, .078, 0, { foot: .95 }); put('control', .76, DESK - .084, R + DF + .002, .044, { near: .15 }); on('pens', -.555, R + .20, .185); spots.printer = on('printer', .90, R + .30, .46, 3, { face: .45 }); on('phones', 1.27, R + .27, .27); spots.mug = on('mug', .71, R + .66, .115, 4, { foot: .55 });
{ const m = atlas.monitor, k = GLASS.w / (668 / 705 * 1), h = k / ratio('monitor'); put('monitor', GLASS.x + ((129 + 705 / 2) - 481) / 705 * k, GLASS.y - GLASS.h / 2 - (667 - 536) / 568 * h, GLASS.z, h, { near: .1, id: 1, face: 0 }); items.push({ kind: 6, x: GLASS.x, y: GLASS.y - GLASS.h / 2, z: GLASS.z + .001, w: GLASS.w, h: GLASS.h, near: .05 }); }
// the chair, rolled back from the raised desk
shade(-.16, FLOOR + .004, R + 1.66, .95, .75, .95, { tint: [.22, .18, .15], back: null, bz: R - 1 }); put('chair', -.2, FLOOR, R + 1.36, 1.2, { near: .2 });
export const LAMP = [spots.lamp.x, DESK + .20, spots.lamp.z], count = items.length;

// what the camera sees this instant, farthest first
const data = new Float32Array(items.length * N), order = [], depth = new Float32Array(items.length); items.forEach((it, i) => { it.i = i; });
export function look(cam, t) {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), r = [cy, 0, -sy], b = [sy * cp, -sp, cy * cp], u = [sy * sp, cp, cy * sp], inside = cam.eye[2] < FRONT - .1; order.length = 0;
  items.forEach((it, i) => { if (inside && i < parkEnd) return; if (!it.flat && it.z > cam.eye[2] - .04 && !it.free) return; it.move?.(t, it); if (it.gone) return; if (it.of) it.x = it.of.x + (it.off ?? 0); depth[i] = it.back != null ? it.back + (it.back < 200 ? cam.eye[2] : 0) : cam.eye[2] - (it.bz ?? it.z); if (it.back > 299 && it.back < 700 || it.kind === 2 && i >= parkEnd && it.back > 100) depth[i] = cam.eye[2] - (R + .025); order.push(it); });
  order.sort((a, c) => depth[c.i] - depth[a.i] || a.i - c.i);
  let o = 0; for (const it of order) {
    let { x, y, z, w, h } = it, R_, U = [0, h, 0], f = it.flip ? -1 : 1; const face = it.face ?? 1, a = cam.yaw * (it.kind === 0 && !it.flat && z > FRONT + .1 || it.face ? face : 0); R_ = [w * Math.cos(a), 0, -w * Math.sin(a)];
    if (it.flat) U = [0, 0, -it.flat];
    if (it.side) R_ = [0, 0, it.side * w];
    if (it.turn != null) { const c = Math.cos(it.turn), s = Math.sin(it.turn); R_ = [w * c, w * s, 0]; U = [-h * s, h * c, 0]; if (it.hang) { const k = it.hang[2] - .5; const v = it.hang[3]; x = it.hang[0] - R_[0] * k - U[0] * v; y = it.hang[1] - R_[1] * k - U[1] * v; } }
    if (it.string) { const hx = boy.x + .32 * boy.w, hy = .85 * boy.h, tx = kite.x, ty = kite.y + .58 * kite.h, dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy); x = hx; y = hy; U = [dx, dy, 0]; R_ = [-dy / L * .022, dx / L * .022, 0]; }
    const A = it.n ? atlas[it.n] : [it.flat ? 1 : 0, 0, 0, 0, 0], T = it.tint ?? [0, 0, 0], P = it.part ?? [0, 0, 1, 1]; let [ux, uy, uw, uh] = [A[1] + A[3] * P[0], A[2] + A[4] * P[1], A[3] * P[2], A[4] * P[3]]; if (f < 0) { ux += uw; uw = -uw; }
    data.set([x, y, z, ...R_, ...U, ux, uy, uw, uh, A[0], it.id ?? 0, it.kind, it.near, T[0], T[1], T[2], it.k ?? 1, ...(it.soft ?? [0, 0, 0])], o); o += N;
  }
  return { eye: cam.eye, look: [...r, ...u, ...b], data, n: order.length };
}
