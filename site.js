// The portfolio on the monitor. Ordinary HTML, so it can be read, copied, linked to and found.
import { me, work, hello } from './content.js';
import { FACETS, W3, H3 } from './gl.js';
export const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v); e.append(...kids); return e; };
// what people do here, sent as page views because Vercel's free plan has no custom events. Each step counts once a visit. No cookies
const told = new Set(); export const tell = path => { if (!told.has(path)) { told.add(path); window.va?.('pageview', { route: path, path }); } };
if (location.hostname === 'heyprashant.com') { window.va = function () { (window.vaq ||= []).push(arguments); }; document.head.append(el('script', { src: '/_vercel/insights/script.js', 'data-disable-auto-track': '1' })); }
tell('/');
const out = (text, href, cls = '') => el('a', { href, target: '_blank', rel: 'me noopener', className: cls }, text);
const h2 = (id, text) => el('h2', { id: id + '-h' }, text), part = (id, title, ...kids) => { const s = el('section', { id }, h2(id, title), ...kids); s.setAttribute('aria-labelledby', id + '-h'); return s; };

// ---- folded paper: the creases of an unfolded paper plane, laid over a box of any size
export const LEAN = 1.22, WHITE = FACETS.map(f => `rgb(${[253, 252, 250].map(v => Math.round(v * f))})`);   // how far the sheet is turned when it covers the screen
export const cover = (w, h, lean = LEAN) => { const c = Math.cos(lean), s = Math.sin(lean); let k = 0; for (const [x, y] of [[w, h], [-w, h]]) k = Math.max(k, Math.abs(x * c + y * s) / W3, Math.abs(-x * s + y * c) / H3); return k * 1.01; };
function facets(w, h, pal, lean = LEAN) {
  const k = cover(w, h, lean), c = Math.cos(lean), s = Math.sin(lean), at = (x, y) => `${(w / 2 + (x * c - y * s) * k).toFixed(1)},${(h / 2 - (x * s + y * c) * k).toFixed(1)}`, A = [0, H3 / 2], ray = i => [Math.sin(i * Math.PI / 8) * 9, H3 / 2 - Math.cos(i * Math.PI / 8) * 9];
  let o = ''; for (let i = 0; i < 8; i++) { const m = i < 4 ? 1 : -1, a = ray(i % 4), b = ray(i % 4 + 1); o += `<polygon fill="${pal[i]}" stroke="${pal[i]}" points="${at(...A)} ${at(a[0] * m, a[1])} ${at(b[0] * m, b[1])}"/>`; }
  return `<svg class="folds" aria-hidden="true" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${o}<polygon fill="#000" opacity=".012" points="${at(-.27, 9)} ${at(.27, 9)} ${at(.27, -9)} ${at(-.27, -9)}"/></svg>`;
}
// the robots who make the planes. In the morning scene one more plane leaves every so often (not for people who prefer less motion)
const tall = innerHeight > innerWidth, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function scene(name, w, h, alt, way) {
  const pic = el('img', { alt, width: w, height: h }), box = el('div', { className: 'scene ' + name }, pic), anim = (tag, a) => `<${tag} dur="12s" begin="2s" repeatCount="indefinite" ${a}/>`;
  if (way && !calm) box.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g opacity="0"><path d="M20 0-14-12-7 0-14 9Z"/><path d="M20 0-7 0"/>${anim('animateMotion', `path="${way}" rotate="auto" calcMode="spline" keyTimes="0;.62;1" keyPoints="0;1;1" keySplines=".25 .1 .5 1;0 0 1 1"`)}${anim('animate', 'attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.04;.4;.6;1"')}</g></svg>`);
  return { box, show() { pic.src ||= name + '.webp'; } };
}
const row = ([where, role, title, text]) => el('article', {}, el('p', { className: 'where' }, el('b', {}, where), role), el('div', {}, el('h3', {}, title), el('p', {}, text)));
export function site(root, { back, again }) {
  const nav = el('nav', {}, ...[['work', 'Work'], ['hello', 'Hello']].map(([h, t]) => el('a', { href: '#' + h }, t))); nav.setAttribute('aria-label', 'Sections');
  const bar = el('header', {}, el('a', { href: '#home', className: 'me' }, me.name), nav, el('button', { type: 'button', className: 'back', onclick: back }, 'Look around'));
  const work_ = 'Pencil drawing: small robots on the clouds at dawn, folding, checking and launching paper planes. One is asleep.', dawn = tall ? scene('dawn-tall', 852, 980, work_, 'M600 350C690 325 740 270 800 205S880 130 930 100') : scene('dawn', 1453, 556, work_, 'M1000 205C1090 180 1150 175 1230 130S1390 50 1500 20'), dusk = scene('dusk', 1462, 594, 'Pencil drawing: the same robots at dusk, sitting side by side on a cloud, waving as one paper plane glides past the moon.');
  const home = el('section', { id: 'home' }, el('div', { className: 'intro' }, el('h1', {}, me.name), el('p', {}, me.intro)), dawn.box);
  const jobs = part('work', work.title, el('p', { className: 'lead' }, work.lead), ...work.rows.map(row));
  const bye = part('hello', 'Say hello', el('div', { className: 'bye' }, el('ul', {}, ...hello.map(([a, h, who]) => { const l = out('', h); l.append(el('span', {}, a), el('b', {}, who)); l.onclick = () => tell('/click-' + a.toLowerCase()); return el('li', {}, l); })), el('p', { className: 'ends' }, el('button', { type: 'button', onclick: back }, 'Look around my desk'), el('button', { type: 'button', onclick: again }, 'Fly in again'))), dusk.box);
  root.replaceChildren(bar, home, jobs, bye);
  const fold = () => { const w = root.clientWidth, h = home.offsetHeight + bar.offsetHeight; if (!w) return; home.querySelector('.folds')?.remove(); home.insertAdjacentHTML('afterbegin', facets(w, h, WHITE)); home.firstChild.style.cssText = `top:${-bar.offsetHeight}px;height:${h}px`; }; new ResizeObserver(fold).observe(root); fold();
  root.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); show(a.hash.slice(1)); });
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, show = (id, now) => { const s = id && root.querySelector('#' + CSS.escape(id)); if (!s) return false; if (root.scrollHeight > root.clientHeight + 4) root.scrollTo({ top: (s.getBoundingClientRect().top - root.getBoundingClientRect().top) * root.offsetHeight / root.getBoundingClientRect().height + root.scrollTop - bar.offsetHeight + (id === 'home' ? 0 : 1), behavior: quiet || now ? 'instant' : 'smooth' }); else s.scrollIntoView(); return true; };
  const mark = () => { let on = ''; for (const s of root.querySelectorAll('section')) if (s.offsetTop - root.scrollTop < root.clientHeight * .45) on = s.id; for (const a of nav.children) a.hash === '#' + on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }; root.addEventListener('scroll', mark, { passive: true });
  // a row counts as read once its heading has been on screen for a second, so scrolling straight past doesn't count
  const opened = () => { tell('/2-reached-portfolio'); const io = new IntersectionObserver(es => { for (const { target: h, intersectionRatio } of es) { clearTimeout(h.wait); if (intersectionRatio > .9) h.wait = setTimeout(tell, 1000, h.step); } }, { root: root.scrollHeight > root.clientHeight + 4 ? root : null, rootMargin: `-${bar.offsetHeight}px 0px -25% 0px`, threshold: .9 }); [...jobs.querySelectorAll('h3'), bye.querySelector('h2')].forEach((h, i) => { h.step = i < work.rows.length ? `/${i + 3}-read-${work.rows[i][0].toLowerCase()}` : `/${i + 3}-reached-hello`; io.observe(h); }); };
  return { show, bar, opened, pictures() { dawn.show(); dusk.show(); } };
}
