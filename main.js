import { board, V, Q, W3, H3 } from './gl.js';
import { pace } from './pace.js';
import { me, cv, printing } from './content.js';
import { site, el, cover, LEAN } from './site.js';
import { look, GLASS, LAMP, DESK, WALL, WINDOW, FRONT, spots } from './world.js';
const $ = id => document.getElementById(id), root = document.documentElement, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (t, a, b) => { t = clamp((t - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.min(innerWidth, innerHeight) < 700, film = location.hash === '#film', timing = location.hash === '#fps';
const remember = v => { try { return timing ? null : v ? localStorage.setItem('flight', v) : localStorage.getItem('flight'); } catch { return null; } };
if (matchMedia('(pointer: coarse)').matches) $('fold').textContent = 'Tap to fold it';
let stepBack = () => {}, flyAgain = () => {}; const screen_ = $('site'), S_ = site(screen_, { back: () => stepBack(), again: () => flyAgain() });
const wrap = (x, s, w) => { const o = []; let l = ''; for (const a of s.split(' ')) { if (x.measureText(l + ' ' + a).width > w && l) { o.push(l); l = a; } else l = l ? l + ' ' + a : a; } o.push(l); return o; };
const page = f => { const c = document.createElement('canvas'); c.width = 2896; c.height = 4096; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(2, 2); x.fillStyle = '#fff'; x.fillRect(0, 0, 1448, 2048); x.fillStyle = '#000'; f(x); return c; };
// the flight. How fast is decided once: one gentle start, one steady glide, one long slowing down. Where to look is decided by how far along we are, never by the clock
const ROAD = [[20, .2, 12.8, -6, -18], [4, .4, 10.4, -8, -16], [-10, .7, 8, -5, -12.5], [-26, .2, 6, 1, -8], [-42, -1.4, 5.1, 3, -5], [-60, -2.2, 4.9, 2, -3], [-78, -1.2, 5.3, 1, -1.5], [-92, 0, 6.4, 0, 0], [-103, 0, WINDOW, 0, 0], [-112, 0, WINDOW + .08, 0, -1]], END = 20.8, HZ = 120;
const SPEED = t => ease(t, .7, 4) * (1 - ease(t, 11.6, 16.6)), RUN = (() => { const o = [0]; for (let i = 1; i <= END * HZ; i++) o.push(o[i - 1] + SPEED(i / HZ)); return o.map(v => 18.5 - v / o.at(-1) * (18.5 - FRONT + 1.1)); })();
const road = t => { const z = RUN[Math.min(RUN.length - 1, Math.round(t * HZ))]; let i = 0; while (i < ROAD.length - 2 && ROAD[i + 1][0] > z) i++; const a = ROAD[i], b = ROAD[i + 1], u = clamp((a[0] - z) / (a[0] - b[0])); return [mix(a[1], b[1], u), mix(a[2], b[2], u), z, mix(a[3], b[3], u), mix(a[4], b[4], u)]; };
start().catch(e => { console.error(e); root.classList.add('plain'); S_.pictures(); });
async function start() {
  const B = board($('c'), small); if (!B) throw Error('no WebGL2');
  const serif = '"Times New Roman",Tinos,"Liberation Serif",serif', Z = small ? 1.42 : 1.36;
  const front = B.page(page(x => { let y = 170; const px = (w, n) => `${w} ${n * Z}px ${serif}`, t = (s, f, dy) => { x.font = f; for (const l of wrap(x, s, 1148)) { x.fillText(l, 150, y); y += dy * Z; } }; x.textAlign = 'center'; x.font = px(700, 70); x.fillText(me.name, 724, y); y += 58 * Z; x.font = px(400, 37); x.fillText(me.line, 724, y); y += 46 * Z; x.fillText(small ? 'x.com/prshntagrwl' : cv.contact, 724, y); y += 70 * Z; x.textAlign = 'left';
    for (const [h, rows] of cv.parts) { x.font = px(700, 36); x.fillText(h.toUpperCase(), 150, y); y += 16; x.fillRect(150, y, 1148, 2); y += 48; for (const [a, b] of rows) { if (a) t(a, px(700, 37), 46); if (b) t(b, px(400, 36), 46); y += 40; } y += 84; } }));
  // ---- sizes. "full" is where the page sits when you are reading it, "far" is the monitor seen from the desk
  let W = 1, H = 1, level = 0, track = null, was = '', full = {}, far = {}, phone = false, f = 1; const GR = GLASS.w / GLASS.h;
  const SHARP = small ? [3, 2.5, 2] : [1.5, 1.25, 1], size = () => { W = innerWidth; H = innerHeight; B.size(W, H, Math.min(devicePixelRatio, SHARP[level]), !small && !level); if (was === W + 'x' + H) return; was = W + 'x' + H; phone = W < 760 || W / H < 1; f = H * (W < H ? .80 : 1.02);
    if (phone) full = { x: 0, y: 0, w: W, h: H }; else { const w = Math.min(W * .92, H * .86 * GR), h = w / GR; full = { x: Math.round((W - w) / 2), y: Math.round((H - h) * .42), w: Math.round(w), h: Math.round(h) }; }
    const w = phone ? Math.min(W * .5, H * .5) : Math.min(H * .45, W * .28), h = w / GR; far = { x: W / 2 - w / 2, y: H * (phone ? .46 : .53) - h / 2, w, h };
    Object.assign(screen_.style, { left: full.x + 'px', top: full.y + 'px', width: full.w + 'px', height: full.h + 'px' }); screen_.style.setProperty('--sh', full.h + 'px'); root.classList.toggle('phone', phone); if (phone) for (const o of document.querySelectorAll('.spot')) o.style.transform = ''; track = film_(); }; addEventListener('resize', size); size();
  // ---- the clock starts with a click
  let T = 0, going = false, now = 0, idle = 0, arrived = false, back = false, away = 0, lampTo = 0, lamp = 0, over = 0, hit = 0, jump = false, ready = 0, failed = false, skipTo = 0; const ptr = { x: 0, y: 0, px: -1, py: -1 }, steer = { x: 0, y: 0 }, hold = { x: 0, on: false }, hot = new Float32Array(6);
  const fly = () => { if (!going) { going = true; $('fold').classList.add('gone'); $('c').style.cursor = ''; } }, land = now_ => { fly(); if (now_) { T = END; S_.pictures(); } else skipTo = 15.2; };
  $('fold').onclick = e => { jump = e.detail === 0; fly(); }; $('skip').onclick = e => { jump = e.detail === 0; land(); };
  for (const n of ['wheel', 'touchmove']) addEventListener(n, e => { if (T < END && (n === 'touchmove' || Math.abs(e.deltaY) > 4)) fly(); }, { passive: true }); addEventListener('keydown', e => { if (!going && ['ArrowDown', 'PageDown', ' '].includes(e.key) && e.target === document.body) { e.preventDefault(); fly(); } });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / W * 2 - 1; ptr.y = 1 - e.clientY / H * 2; ptr.px = e.clientX; ptr.py = e.clientY; } else if (hold.on) { const d = (e.clientX - hold.x) / W; hold.x = e.clientX; ptr.x = clamp(ptr.x + d * 3, -1, 1); } }, { passive: true }); addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { hold.on = true; hold.x = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { hold.on = false; });
  $('again').onclick = flyAgain = () => { if (calm) return; shut(); back = false; away = 0; screen_.scrollTop = 0; T = 0; skipTo = 0; going = false; $('fold').classList.remove('gone'); $('fold').focus({ preventScroll: true }); };
  stepBack = () => { back = true; shut(); setTimeout(() => $('in').focus({ preventScroll: true }), 60); }; const comeIn = () => { back = false; shut(); screen_.focus({ preventScroll: true }); };
  $('in').onclick = comeIn;
  // ---- things on the desk
  const shut = () => { $('card').hidden = true; }, print = () => { $('card').hidden = !$('card').hidden; }, light = () => { lampTo = lampTo ? 0 : 1; $('lamp').setAttribute('aria-pressed', !!lampTo); };
  $('card').append(el('h2', {}, printing[0]), el('p', {}, printing[1])); $('print').onclick = print; $('lamp').onclick = light; addEventListener('keydown', e => { if (e.key !== 'Escape' || !arrived) return; if (!$('card').hidden) shut(); else back ? comeIn() : stepBack(); });
  for (const [id, n] of [['in', 1], ['lamp', 2], ['print', 3]]) { $(id).onpointerenter = $(id).onfocus = () => { over = n; }; $(id).onpointerleave = $(id).onblur = () => { over = 0; }; }
  $('c').addEventListener('click', () => { if (!going) return fly(); if (arrived && back) ({ 1: comeIn, 2: light, 3: print }[hit] ?? shut)(); });
  if (film || calm || S_.show(location.hash.slice(1), true) || remember()) land(true);
  const X = [1, 0, 0], Y = [0, 1, 0], Zx = [0, 0, 1], cot = 1 / Math.tan(.2618);
  function shot(T, near) {
    const k = road(T), turn = ease(T, 14.6, 17.9), w = far.w * (full.w / far.w) ** near, s = w / GLASS.w, m = Math.abs(full.w - far.w) < 1 ? near : (w - far.w) / (full.w - far.w), sx = mix(far.x + far.w / 2, full.x + full.w / 2, m), sy = mix(far.y + far.h / 2, full.y + full.h / 2, m);
    const e = [GLASS.x - (sx - W / 2) / s, GLASS.y + .19 * (1 - near), GLASS.z + f / s], shift = (H / 2 - sy) / f - (GLASS.y - e[1]) / (f / s), swing = Math.sin(Math.PI * clamp((T - 14.4) / 3.5)) ** 2 * .55, x = mix(k[0], e[0], turn) + swing, z = mix(k[2], e[2], turn);
    return [x, mix(k[1], e[1], turn), z, mix(-k[3] * Math.PI / 180, Math.atan2(x - GLASS.x, z - GLASS.z) * .9, ease(T, 14, 15.8)) * (1 - ease(T, 16.2, 17.9)), k[4] * Math.PI / 180 * (1 - turn), shift * turn];
  }
  function film_() { const raw = Array.from({ length: END * HZ + 1 }, (_, i) => shot(i / HZ, ease(i / HZ, 17.2, 20))), R = 48, w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-(((i - R) / R * 2.4) ** 2) / 2)), sum = w.reduce((a, b) => a + b); return raw.map((_, i) => raw[0].map((_, n) => { let v = 0; for (let j = -R; j <= R; j++) v += raw[clamp(i + j, 0, raw.length - 1)][n] * w[j + R]; return v / sum; })); }
  function draw(t, dt) {
    const r = film ? () => 1 : k => 1 - Math.exp(-dt * k); steer.x += (ptr.x - steer.x) * r(4); steer.y += (ptr.y - steer.y) * r(4); const A = W / H, tall = A < 1, D = { hot, lampAt: LAMP, haze: 210 };
    away += ((back ? 1 : 0) - away) * r(4.5); if (Math.abs(away - (back ? 1 : 0)) < .0005) away = back ? 1 : 0; const near = ease(T, 17.2, 20) * (1 - away * away * (3 - 2 * away));
    const exact = shot(T, near), i = Math.min(T * HZ, track.length - 1), j = Math.floor(i), k = ease(T, END - 1.1, END - .5), V6 = exact.map((e, n) => mix(mix(track[j][n], track[Math.min(j + 1, track.length - 1)][n], i - j), e, k)), sway = .5 * (1 - ease(T, 10, 14.5)) + .05 * ease(T, 17, 18.5) * (1 - near);
    const eye = [V6[0] + steer.x * sway, V6[1] + steer.y * sway * .45, V6[2]], yaw = V6[3], pitch = V6[4], oy = V6[5], hgt = phone ? mix(far.h, full.h, near) : far.w * (full.w / far.w) ** near / GR;
    const C = { eye, yaw, pitch }, L = T > .6 ? look(C, T) : null; if (L) L.lens = [2 * f / W, 2 * f / H, 0, 2 * oy * f / H];
    const see = p => { const d = V.add(p, eye, -1), l = [0, 1, 2].map(i => { const q = [[Math.cos(yaw), 0, -Math.sin(yaw)], [Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch)], [Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]][i]; return d[0] * q[0] + d[1] * q[1] + d[2] * q[2]; }); return [W / 2 + l[0] / -l[2] * f, H / 2 - (l[1] / -l[2] + oy) * f, f / -l[2]]; };
    const c = see([GLASS.x, GLASS.y, GLASS.z]), scr = { w: GLASS.w * c[2], h: GLASS.h * c[2], x: 0, y: 0 }; scr.x = c[0] - scr.w / 2; scr.y = c[1] - scr.h / 2;
    D.world = ease(T, 1.3, 5.2); if (T >= 5.2) D.world = 1; D.park = ease(T, 2.2, 5); D.on = ease(T, 16.2, 17.3); D.glass = [scr.x / W, scr.y / H, (scr.x + scr.w) / W, (scr.y + scr.h) / H]; D.quiet = 1 - ease(T, .1, .8); D.ctr = [.5, .5]; D.inside = 0; D.edge = 1 - near;
    // ---- the paper: folds, flies where you point, then goes for the monitor and opens on it
    let P = null; if (T < END - .02 || phone && near < 1) {
      const fo = [ease(T, .15, .75), ease(T, .6, 1.15), ease(T, 1.05, 1.6), ease(T, 1.45, 2.05)], off = ease(T, .5, 2.6), un = ease(T, 18.1, 19.7), go = ease(T, 13.4, 17.7), fit = Math.max(H3 / .92, W3 / .92 / A) / 2 * cot, lift = going ? 0 : idle;
      const wx = Math.sin(t * .55) * .012 + Math.sin(t * .27) * .018, wy = Math.sin(t * .7 + 1) * .010, fx = .5 + off * (wx + (tall ? .0 : -.03) + Math.sin(T * .62) * .06 + steer.x * .20 * (1 - go)), fy = .5 + off * (.13 + wy + Math.sin(T * .9) * .025 - steer.y * .13 * (1 - go)), z0 = mix(fit, tall ? 14 : 10.6, off), size0 = H3 * cot * H / 2 / z0;
      const big = mix(size0 * (scr.h * .60 / size0) ** go, H3 * cover(scr.w, phone ? hgt : scr.h), un), px = mix(fx * W, c[0], ease(T, 14.0, 17.7)), py = mix(fy * H, c[1] + scr.h * .07 * (1 - un), ease(T, 13.8, 17.7)), z = H3 * cot * H / 2 / big, bank = Math.cos(T * .62) * .05 + steer.x * .10;
      let q = Q.mul(Q.axis(X, ease(T, .1, .7) * -.18), Q.axis(Y, ease(T, .1, 1) * .22)); q = Q.slerp(q, Q.mul(Q.mul(Q.axis(Zx, -bank * 1.2), Q.axis(Y, mix(-.14, -.12, go) - bank)), Q.axis(X, mix(-1.12, -.98, go) + steer.y * .06 * (1 - go))), off); q = Q.mul(q, Q.axis(Y, off * (Math.sin(t * .6) * .035 - bank * 1.3) * (1 - go))); q = Q.slerp(q, Q.axis(Zx, LEAN), un);
      P = { fold: [Math.min(fo[0] + lift * .06, 1) * (1 - ease(un, .5, 1)), fo[1] * (1 - ease(un, .32, .85)), fo[2] * (1 - ease(un, .12, .6)), fo[3] * (1 - ease(un, 0, .32))], q, at: [(px / W * 2 - 1) * z * A / cot, (1 - py / H * 2) * z / cot, -z], pj: [cot / A, cot], map: front, flat: Math.max(1 - ease(T, .1, .7), un), open: ease(T, 17.2, 18.4) }; D.inside = ease(T, 18.0, 18.4);
    }
    const done = T >= END - .05; if (done !== arrived) { arrived = done; if (done) { remember('1'); if (jump) { jump = false; screen_.focus({ preventScroll: true }); } } else { back = false; shut(); } }
    // ---- the real page, exactly on the drawn glass
    const seen = ease(T, 20.0, 20.6) * (phone ? ease(near, .9, 1) : 1), live = arrived && !back && near > .97; screen_.style.opacity = seen; screen_.style.visibility = seen > 0 ? 'visible' : 'hidden'; screen_.classList.toggle('live', live); screen_.inert = !live; screen_.style.transform = near > .9995 ? '' : `translate(${scr.x - full.x}px,${scr.y - full.y}px) scale(${scr.w / full.w},${scr.h / full.h})`;
    // ---- a step back from the screen
    const looking = arrived && back && away > .6; hit = 0; if (looking && ptr.px >= 0) { const on = (n, x, y0, y1, z, hw) => { const a = see([x - hw, y1, z]), b = see([x + hw, y0, z]); if (ptr.px > a[0] && ptr.px < b[0] && ptr.py > a[1] && ptr.py < b[1]) hit = n; }; on(1, GLASS.x, GLASS.y - GLASS.h / 2, GLASS.y + GLASS.h / 2, GLASS.z, GLASS.w / 2); on(2, spots.lamp.x, DESK, DESK + .38, spots.lamp.z, .13); on(3, spots.printer.x, DESK, DESK + .46, spots.printer.z, .21); on(4, spots.mug.x, DESK, DESK + .12, spots.mug.z, .06); }
    $('c').style.cursor = !going || hit && hit < 4 ? 'pointer' : ''; for (let i = 1; i < 6; i++) hot[i] += ((looking && (over || hit) === i && i > 1 ? 1 : 0) - hot[i]) * r(5); lamp += (lampTo - lamp) * r(1.5); D.lamp = lamp; idle += ((!going && ptr.px >= 0 ? 1 : .35 + .35 * Math.sin(t * 1.4)) - idle) * r(3);
    $('desk').hidden = !looking; if (looking && !phone) for (const [id, x, y, z, dx] of [['in', GLASS.x, GLASS.y - GLASS.h / 2 - .06, GLASS.z, -.5], ['lamp', spots.lamp.x - .02, DESK + .47, spots.lamp.z, -.5], ['print', spots.printer.x, DESK + .56, spots.printer.z, -.5]]) { const p = see([x, y, z]), o = $(id), w = o.offsetWidth; o.style.transform = `translate(${clamp(p[0] + dx * w, 12, W - w - 12)}px,${clamp(p[1] - 22, 8, H - 52)}px)`; }
    $('skip').classList.toggle('gone', !going || T > 15.2); $('again').hidden = calm; B.frame(L, P, D); return C;
  }
  B.hatch().then(() => { ready = Math.max(ready, 1); }).catch(console.error); (small ? [0, 1, 2].reduce((p, i) => p.then(() => B.sheetOf(i)), Promise.resolve()) : Promise.all([0, 1, 2].map(B.sheetOf))).then(() => { const T0 = T; for (const t of [7, 14, 17]) { T = t; draw(0, 0); } T = T0; draw(clock, 0); ready = 2; }).catch(e => { console.error(e); failed = true; land(true); }).then(S_.pictures);
  const ft = [], js = [], readout = timing && document.body.appendChild(el('div', { id: 'f' })); let tick = 0, clock = 0, even = .016;
  const keep = pace(SHARP.length - 1, l => { level = l; size(); });
  function loop(n) { requestAnimationFrame(loop); const raw = (n - now) / 1000, dt = clamp(raw, 0, .05); now = n; even += (dt - even) * .12; clock += even; if (document.hidden) return; if (going && ready === 2 && T > 1.3 && T < END) keep(raw);
    // the paper folds straight away; the flight waits there if the drawings are still on their way
    if (going && T < END) { const stop = ready === 2 || failed ? END : 1.28; if (T < stop) T = Math.min(stop, T + even); if (skipTo && ready === 2) { T = Math.max(T, skipTo); skipTo = 0; } } const a = performance.now(); draw(clock, dt); $('skip').textContent = going && ready < 2 && (T >= 1.28 || skipTo) ? 'Drawing…' : 'Skip to my portfolio';
    if (readout) { ft.push(raw * 1000); js.push(performance.now() - a); if (ft.length > 240) { ft.shift(); js.shift(); } if ((n / 250 | 0) !== tick) { tick = n / 250 | 0; const s = [...ft].sort((x, y) => x - y); readout.textContent = `${Math.round(1000 * ft.length / ft.reduce((x, y) => x + y))} fps, slowest 5% ${s[ft.length * .95 | 0].toFixed(1)} ms, code ${(js.reduce((x, y) => x + y) / js.length).toFixed(1)} ms, ${$('c').width}x${$('c').height}, ${T.toFixed(1)} s`; } } }
  if (calm) root.classList.add('calm'); if (!film) requestAnimationFrame(loop);
  Object.assign(window, { __at: (q, t = 0, o = {}) => { T = q; going = q > 0; if (o.x !== undefined) { ptr.x = o.x; ptr.y = o.y ?? 0; } if (o.px) { ptr.px = o.px; ptr.py = o.py; } back = !!o.back; if (o.lamp !== undefined) lampTo = o.lamp; for (let i = 0; i < 3; i++) draw(t, .016); if (o.to) S_.show(o.to, true); if (o.top !== undefined) screen_.scrollTop = o.top; if (o.card) $('card').hidden = false; }, __ready: () => ready === 2, __T: () => T, __track: () => track });
}
