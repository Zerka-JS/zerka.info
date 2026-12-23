/* La page : langue, nuit, eau, baie de brassage, clavier, casque à brancher.
   Le français est dans le HTML, l'anglais est ici. */
(() => {
'use strict';
const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement, borne = (v, a, b) => Math.min(b, Math.max(a, v));
const sobre = matchMedia('(prefers-reduced-motion: reduce)'), etroit = matchMedia('(max-width: 800px)'), debout = matchMedia('(max-aspect-ratio: 4/5)');
const memoire = { lire(k) { try { return localStorage.getItem(k); } catch { return null; } }, ecrire(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const image = src => new Promise((oui, non) => { const i = new Image(); i.onload = () => oui(i); i.onerror = () => non(new Error(src)); i.src = src; });

/* ---------- Langue ---------- */
const en = {
  'title': 'Rnr.t — Developer and designer', 'skip': 'Skip to content', 'settings': 'Settings', 'sections': 'Sections', 'objects': 'The objects on the desk',
  'nav.projects': 'Projects', 'nav.skills': 'Skills', 'nav.path': 'Journey', 'nav.sound': 'Music',
  'lead': 'Minimalist developer and designer, passionate about audio. I like making tools that are useful, good-looking and intuitive, like REKA, a mixing console for Windows.',
  'hint': 'Each object on the desk leads to a part of the site.', 'hint.water': 'And you can touch the water.',
  'alt.desk': 'A wooden desk in front of the sea, surrounded by plants: RØDE NT1 microphone, UMC204HD audio interface, screen running REKA, keyboard and DT 990 Pro headphones. The name Rnr.t is carved into the wood and filled with water.',
  'reka.what': 'The all-in-one mixing console for Windows, which I’m building with ',
  'reka.how': 'Voicemeeter for the audio, VST plugins for the effects, and a single window to run it all: faders, VU meters, one-click routing, per-app volume and a mic synced with Discord.',
  'reka.facts': 'Written in Python. Works with Voicemeeter Potato and Banana, VST2, VST3 and CLAP. 12 themes, automatic updates.',
  'reka.get': 'Download REKA.exe', 'get': 'Download', 'code': 'See the code', 'visit': 'Visit the site',
  'bar.what': 'A taskbar for Windows 10 and 11 connected to REKA: mini console, mic, headphones, music, weather.',
  'help.what': 'The showcase site and help centre, bilingual, with an interactive mini console.',
  'alt.console': 'The REKA console: six strips with effects, routing and faders, and the Master on the right', 'alt.bar': 'REKA Taskbar: apps, music playing, audio channels, headphones and system',
  'projects.title': 'My other projects', 'p1': 'Python, automation', 'p2.name': 'Discord Protect Bot', 'p3.name': 'Linux extension', 'p3': '2023 to 2024',
  'skills.title': 'What I can do', 's1': 'I know well', 's2': 'I partly know', 's3': 'I also work with', 's4': 'AI tools I use', 'enter': 'Enter', 'prev': 'Previous section', 'next': 'Next section',
  'sound.title': 'In my free time, I make music',
  'alt.gear': 'My gear on the wood: the RØDE NT1 microphone plugged into the Behringer UMC204HD interface, and the beyerdynamic DT 990 Pro headphones',
  'gear.mic': 'My microphone: large-diaphragm condenser.', 'gear.card': 'My audio interface: 2 inputs, 4 outputs.', 'gear.phones': 'My headphones: open-back, coiled cable.',
  'knob.sea': 'Sea volume', 'knob.phones': 'Headphones volume', 'sea.tag': 'Sea', 'phones.tag': 'Headphones', 'plug': 'Plug in the headphones and play Liberty', 'unplug': 'Unplug the headphones',
  'listen': 'Listen to Liberty', 'stop': 'Unplug the headphones', 'plug.how': 'The headphones plug into the PHONES socket: Liberty starts, and the water fills the shape of the track.', 'wave': 'Position in the track', 'off': 'SoundCloud is not responding here. The link below opens the track.',
  'loop.title': 'My name is also a loop', 'loop.how': 'Every hole filled with water is a note. Start the loop, then fill or empty the holes.', 'loop.play': 'Start the loop', 'loop.stop': 'Stop the loop', 'loop.clear': 'Clear', 'loop.reset': 'Bring my name back', 'loop.pads': '16-step drum machine spelling the name Rnr.t',
  'l0': 'Sand', 'l1': 'High E', 'l2': 'C', 'l3': 'A', 'l4': 'E', 'l5': 'Low A', 'l6': 'Kick drum', 'step': 'step',
  'sound.text': 'And when I’m on neither a loop nor code: graphic design, sport and new technology.', 'sc': 'Liberty, on SoundCloud', 'player': 'SoundCloud player: Liberty',
  'path.title': 'My journey', 'x1': 'Apprentice developer', 'x1.when': '2020 to 2022', 'x2': 'Versatile developer', 'x2.when': 'Since 2022', 'x3': 'My goal. I’m still in high school, and I’d like to go there next.',
  'night': 'Switch to night', 'day': 'Back to daylight', 'night.tag': 'Night', 'day.tag': 'Day', 'mute': 'Mute sounds', 'unmute': 'Unmute sounds'
};
const fr = { title: document.title, day: 'Revenir au jour', 'day.tag': 'Jour', unmute: 'Remettre les sons', unplug: 'Débrancher le casque', stop: 'Débrancher le casque', player: 'Lecteur SoundCloud : Liberty', off: 'SoundCloud ne répond pas ici. Le lien ci-dessous ouvre le morceau.', 'loop.stop': 'Arrêter la boucle', l0: 'Sable', l1: 'Mi aigu', l2: 'Do', l3: 'La', l4: 'Mi', l5: 'La grave', l6: 'Grosse caisse', step: 'pas' };
const attribut = e => e.tagName === 'IMG' ? 'alt' : 'aria-label';
$$('[data-t]').forEach(e => fr[e.dataset.t] ??= e.textContent); $$('[data-label]').forEach(e => fr[e.dataset.label] ??= e.getAttribute(attribut(e)));
let langue = memoire.lire('lang') === 'en' ? 'en' : 'fr';
const t = k => (langue === 'en' ? en : fr)[k] ?? fr[k];
const dire = (e, k) => { e.dataset.t = k; e.textContent = t(k); }, nommer = (e, k) => { e.dataset.label = k; e.setAttribute(attribut(e), t(k)); };
function ecrireLangue() {
  racine.lang = langue; document.title = t('title'); $$('[data-t]').forEach(e => dire(e, e.dataset.t)); $$('[data-label]').forEach(e => nommer(e, e.dataset.label));
  const b = $('langue'), autre = langue === 'fr' ? 'en' : 'fr'; b.textContent = autre.toUpperCase(); b.lang = autre; b.setAttribute('aria-label', langue === 'fr' ? 'EN, switch to English' : 'FR, passer en français'); nommerTrous();
}
$('langue').onclick = () => { langue = langue === 'fr' ? 'en' : 'fr'; memoire.ecrire('lang', langue); ecrireLangue(); situer(true); };

/* ---------- L'eau de l'accueil : la mer derrière le bureau, et le nom ---------- */
// Repères de l'image (fractions) et passage de l'image au bureau, en centimètres. Calculés avec la scène.
const VUES = {
  large: {cadre: [0.1375, 0.52889, 0.86094, 0.78769], mer: [0, 0, 1, 0.33982], part: 0.8, cam: [-128, 74], hm: [[1088.16, 0, -544.082], [0, -654.558, 928.85], [0, 2.23437, 1.0]], hb: [[322.808, 0, -161.404], [0, -395.333, 185.518], [0, 2.23437, 1.0]]},
  tel: {cadre: [0.10598, 0.58361, 0.89145, 0.70543], mer: [0, 0, 1, 0.41417], part: 0.717, cam: [-150, 96], hm: [[677.364, 0, -338.682], [0, -1074.29, 1254.24], [0, 3.0648, 1.0]], hb: [[238.918, 0, -119.459], [0, -676.491, 345.299], [0, 3.0648, 1.0]]}
};
const vue = $('vue'); let eau = null, tour = 0;
const forme = () => debout.matches ? 'tel' : 'large';
async function verser() {
  const moi = ++tour, f = forme(); if (eau) { eau.quitter(); eau = null; } const fixe = () => { $('eau-touche').hidden = true; }; if (sobre.matches) return fixe();
  try {
    const [donnees, fond] = await Promise.all([image(`assets/eau-${f}.webp`), image(`assets/fond-${f}.webp`)]); if (moi !== tour) return;
    const toile = document.createElement('canvas'); toile.style.height = VUES[f].part * 100 + '%'; vue.insertBefore(toile, vue.querySelector('.objets'));
    const e = new Mer.Accueil(toile, { ...VUES[f], donnees, fond });
    if (!await e.essayer()) { e.quitter(); return fixe(); } if (moi !== tour) { e.quitter(); return; }
    eau = e; if (nuit()) await nocturne(); eau.nuit = eau.nuitVoulue = +nuit(); eau.dessiner(); toile.classList.add('prete'); eau.lancer(); $('eau-touche').hidden = false;
  } catch { vue.querySelector('canvas')?.remove(); fixe(); /* l'image fixe reste en place */ }
}
const dansImage = e => { const r = vue.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const surNom = ([x, y]) => { const [a, b, c, d] = VUES[forme()].cadre; return x > a && x < c && y > b && y < d; };
let sillage = null;
vue.addEventListener('pointermove', e => {
  if (!eau) return; const p = dansImage(e); if (!surNom(p)) { sillage = null; return; }
  const w = eau.ou(...p); if (sillage && Math.hypot(w[0] - sillage[0], w[1] - sillage[1]) < 3.4) return; sillage = w; eau.goutte(...w);
});
vue.addEventListener('pointerdown', e => { const p = dansImage(e); if (surNom(p)) { eau?.goutte(...eau.ou(...p)); Son.goutte(); } });
debout.addEventListener('change', verser);

/* ---------- Jour et nuit ---------- */
const nuit = () => racine.dataset.lumiere === 'nuit'; let nocturnes = {};
// L'image de nuit n'est demandée que la première fois
async function chercherNuit(f) {
  const i = document.createElement('img'); i.alt = ''; i.className = 'nocturne'; i.dataset.forme = f; i.decoding = 'async'; if (f === 'large') { i.sizes = 'max(100vw, 112svh)'; i.srcset = 'assets/nuit-1600.webp 1600w, assets/nuit.webp 2560w'; }
  i.src = f === 'large' ? 'assets/nuit-1600.webp' : 'assets/nuit-tel.webp'; $('image').after(i);
  const [fond] = await Promise.all([image(`assets/fond-${f}-nuit.webp`), i.decode()]); i.classList.add('prete'); return fond;
}
async function nocturne() { const f = forme(); try { const fond = await (nocturnes[f] ??= chercherNuit(f)); if (f === forme()) eau?.nocturne(fond); } catch { nocturnes[f] = null; } }
async function eclairer(noir) {
  if (noir) racine.dataset.lumiere = 'nuit'; else delete racine.dataset.lumiere;
  for (const b of [$('lampe'), $('globe')]) { b.setAttribute('aria-pressed', noir); nommer(b, noir ? 'day' : 'night'); } dire($('globe').firstElementChild, noir ? 'day.tag' : 'night.tag');
  document.querySelector('meta[name=theme-color]').content = noir ? '#2b1c14' : '#cd9a72';
  if (noir) await nocturne(); for (const s of [eau, rive, flot, bassin]) if (s) { s.nuitVoulue = +nuit(); Mer.reveiller(); }
}
for (const b of [$('lampe'), $('globe')]) b.onclick = () => { const n = !nuit(); memoire.ecrire('lumiere', n ? 'nuit' : 'jour'); Son.relache(); eclairer(n); };
addEventListener('pointermove', e => { if (nuit()) { racine.style.setProperty('--lx', e.clientX + 'px'); racine.style.setProperty('--ly', e.clientY + 'px'); } }, { passive: true });
$('muet').onclick = () => { const v = !Son.coupe; Son.couper(v); $('muet').setAttribute('aria-pressed', v); nommer($('muet'), v ? 'unmute' : 'mute'); };

/* ---------- Baie de brassage : la fiche va dans la prise de la section à l'écran ---------- */
const baie = $('baie'), patch = $('patch'), prises = $$('ol a', baie), cibles = prises.map(a => document.querySelector(a.hash)); let courante = -1, saut = null, voulue = -1;
const ouPrise = i => { const s = prises[i].querySelector('i').getBoundingClientRect(), b = baie.getBoundingClientRect(); return [s.left + s.width / 2 - b.left - patch.offsetWidth * .366, s.top + s.height / 2 - b.top - patch.offsetHeight * .128]; };
const poser = ([x, y], haut = 0, k = 1) => `translate(${x}px,${y - haut}px) scale(${k})`;
function aller(i, direct) {
  const a = courante; courante = i; prises.forEach((p, k) => k === i ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')); if (i < 0) return;
  const b = ouPrise(i), depuis = a < 0 ? b : ouPrise(a), enVol = saut?.playState === 'running' ? getComputedStyle(patch).transform : null; saut?.cancel(); patch.style.transform = poser(b); if (direct || a < 0 || sobre.matches) return;
  const d = Math.min(620, 300 + Math.abs(b[0] - depuis[0]) * .55); saut = patch.animate([{ transform: enVol || poser(depuis) }, { transform: poser(depuis, 26, 1.14), offset: .22 }, { transform: poser(b, 26, 1.14), offset: .76 }, { transform: poser(b) }], { duration: d, easing: 'cubic-bezier(.45,.05,.4,1)' });
}
function situer(direct) {
  const h = innerHeight, y = scrollY, m = y + h * .45; let i = -1; cibles.forEach((c, k) => { if (c.getBoundingClientRect().top + y <= m) i = k; }); if (y + h >= racine.scrollHeight - 4) i = cibles.length - 1;
  if (voulue >= 0) { if (i === voulue) voulue = -1; else if (!direct) i = courante; }
  baie.classList.toggle('sortie', i >= 0); if (i !== courante || direct === true) aller(i, direct === true);
  const b = $('barre'), r = b.parentElement.getBoundingClientRect(); if (r.bottom > -50 && r.top < h + 50) b.style.transform = `translate3d(${-borne((h - r.top) / (h + r.height), 0, 1) * Math.max(0, b.offsetWidth - r.width)}px,0,0)`;
}
let prevu = 0; addEventListener('scroll', () => { prevu ||= requestAnimationFrame(() => { prevu = 0; situer(); }); }, { passive: true });
addEventListener('resize', () => situer(true)); addEventListener('load', () => situer(true)); $('barre').addEventListener('load', () => situer(true));
// Au clic, la fiche file tout droit vers sa prise sans s'arrêter aux sections traversées
prises.forEach((a, i) => a.addEventListener('click', () => { if (i !== courante) { voulue = i; aller(i); setTimeout(Son.branche, 260); setTimeout(() => { voulue = -1; situer(); }, 1400); } }));

/* ---------- Bois : ce qui est posé sonne quand on tape dessus ---------- */
$$('.rondins li').forEach((e, i) => e.addEventListener('pointerdown', () => Son.bois([247, 294, 220][i])));
$$('.planches li').forEach((e, i) => e.addEventListener('pointerdown', () => Son.bois([165, 147, 196][i])));

/* ---------- Clavier : chaque touche s'enfonce ---------- */
const clavier = $('clavier'), touches = $$('dt, dd', clavier); let visibleClavier = false;
// L'image de chaque touche enfoncée est posée sur le clavier, sous le voile de nuit
const creux = new Map(touches.map(e => { const i = document.createElement('i'); clavier.insertBefore(i, clavier.firstChild); return [e, i]; }));
new ResizeObserver(() => {
  const c = clavier.getBoundingClientRect(); for (const [e, i] of creux) { const r = e.getBoundingClientRect(), x = r.left - c.left, y = r.top - c.top; i.style.cssText = `left:${x}px;top:${y}px;width:${r.width}px;height:${r.height}px;background-position:${-x}px ${-y}px;background-size:${c.width}px ${c.height}px`; }
}).observe(clavier);
new IntersectionObserver(([e]) => visibleClavier = e.isIntersecting, { threshold: .4 }).observe(clavier);
const baisser = (e, v) => { e.classList.toggle('bas', v); creux.get(e).className = v ? 'bas' : ''; };
const enfoncer = (e, son = true) => { baisser(e, true); if (son) Son.touche(+e.classList.contains('entree')); }, lever = (e, son) => { if (e.classList.contains('bas')) { baisser(e, false); if (son) Son.relache(); } };
const taper = (e, d = 110) => { enfoncer(e); setTimeout(lever, d, e, true); };
for (const e of touches) {
  e.addEventListener('pointerenter', p => { if (p.pointerType === 'mouse') enfoncer(e, false); }); e.addEventListener('pointerdown', p => { if (p.pointerType === 'mouse') { baisser(e, false); setTimeout(enfoncer, 45, e); } else enfoncer(e); });
  e.addEventListener('pointerleave', () => lever(e)); e.addEventListener('pointercancel', () => lever(e)); e.addEventListener('pointerup', p => { if (p.pointerType !== 'mouse') lever(e, true); });
}
// Entrée lance une vague qui traverse le clavier
function vague() { const c = $('entree').getBoundingClientRect(); for (const e of touches) { const r = e.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - c.left - c.width / 2, (r.top + r.height / 2 - c.top - c.height / 2) * 1.6); setTimeout(taper, 60 + d * .62, e, 150); } }
$('entree').onclick = vague;
// On peut aussi taper sur son propre clavier : la touche dont le mot commence par cette lettre descend
const rang = {};
addEventListener('keydown', e => {
  if (!visibleClavier || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !document.activeElement.matches('body')) return;
  if (e.key === 'Enter') return vague(); if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const l = $$('.fleche a', clavier)[+(e.key === 'ArrowRight')]; taper(l.parentElement); l.click(); return; }
  const l = e.key.toLowerCase(), m = l.length === 1 ? touches.filter(x => x.tagName === 'DD' && x.textContent.toLowerCase().startsWith(l)) : []; if (m.length) taper(m[rang[l] = ((rang[l] ?? -1) + 1) % m.length]);
});

/* ---------- Le casque : une fiche, un câble souple, une prise ---------- */
const table = $('table'), fiche = $('fiche'), trait = $('cable').getContext('2d'); let G, corde = [], etat = 'repos', F = { x: 0, y: 0, a: 0 }, vol = null, main = null, calme = 0, anim = 0;
const COL = -3.4;                       // du milieu de la fiche au départ du câble, en centimètres
function geometrie() {
  const e = etroit.matches, u = e ? [0, 0] : [-1.2, 1.2], k = table.clientWidth / (e ? 26.4 : 56); if (!k) return;
  G = { k, X: e ? 13.2 : 25.5, Y: e ? 17.9 : 14.2, prise: [u[0] + 8.05, u[1] - .72], casque: [u[0] + 6.55, u[1] + .42, .6], sortie: [u[0] + 4.35, u[1] + .02, .98], bout: e ? [-10.6, -14.6] : [3.6, -10.4], dir: e ? [.357, .934] : [-.96, .275], repos: e ? { x: -7.4, y: -8.7, a: .42 } : { x: -1.5, y: -6.15, a: .36 }, long: e ? 27 : 14.5 };
  const ici = (el, [x, y, r]) => { el.style.left = (x + G.X) * k + 'px'; el.style.top = (G.Y - y) * k + 'px'; if (r) el.style.width = el.style.height = r * 2 * k + 'px'; };
  ici($('b-volume'), G.casque); ici($('b-mer'), G.sortie); ici($('prise'), [...G.prise, .98]); fiche.style.setProperty('--k', k + 'px');
  const c = trait.canvas, d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(table.clientWidth * d); c.height = Math.round(table.clientHeight * d); G.d = d;
  if (etat === 'repos') F = { ...G.repos }; else if (etat === 'dedans') F = { x: G.prise[0], y: G.prise[1], a: 0 };
  tirer(true); poserFiche(); dessinerCable();
}
const queue = () => etat === 'dedans' ? [F.x, F.y] : [F.x + Math.sin(F.a) * COL * (F.k ?? 1), F.y + Math.cos(F.a) * COL * (F.k ?? 1)];
const point = (t, A, B, C, D) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * A[0] + b * B[0] + c * C[0] + d * D[0], a * A[1] + b * B[1] + c * C[1] + d * D[1]]; };
const longueur = (...c) => { let l = 0, p = c[0]; for (let i = 1; i <= 16; i++) { const q = point(i / 16, ...c); l += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return l; };
// Le câble est une courbe à deux poignées. Sa longueur est réglée comme un vrai câble torsadé, qui rend un peu de mou, et les poignées arrivent toujours un peu en retard sur la main
function tirer(direct) {
  const A = G.bout, D = queue(), s = etat === 'dedans' ? [0, -1] : [-Math.sin(F.a), -Math.cos(F.a)], d = Math.hypot(D[0] - A[0], D[1] - A[1]), B = h => [A[0] + G.dir[0] * h, A[1] + G.dir[1] * h], C = h => [D[0] + s[0] * h * .8, D[1] + s[1] * h * .8];
  const L = Math.min(G.long, d * 1.004 + Math.min(1.7, (Math.max(0, d - 3) / 3.4) ** 2 * 1.7)); let bas = Math.min(2, d * .2), haut = G.long; for (let i = 0; i < 9; i++) { const m = (bas + haut) / 2; if (longueur(A, B(m), C(m), D) < L) bas = m; else haut = m; }
  const but = [B(bas), C(bas)]; let v = 0; if (direct || !corde.length) corde = but.map(p => [...p, 0, 0]);
  corde.forEach((p, i) => { for (const k of [0, 1]) { p[k + 2] = p[k + 2] * .80 + (but[i][k] - p[k]) * .085; p[k] += p[k + 2]; v = Math.max(v, Math.abs(p[k + 2])); } }); return v;
}
function dessinerCable() {
  const c = trait, { k, d, X, Y } = G, fin = queue(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.lineCap = c.lineJoin = 'round';
  const tracer = (ox, oy, l, coul) => { c.setTransform(k * d, 0, 0, -k * d, (X + ox) * k * d, (Y - oy) * k * d); c.beginPath(); c.moveTo(...G.bout); c.bezierCurveTo(corde[0][0], corde[0][1], corde[1][0], corde[1][1], ...fin); c.lineWidth = l; c.strokeStyle = coul; c.stroke(); };
  for (const [o, l] of [[.42, .95], [.38, .72], [.34, .52], [.30, .34]]) tracer(o, -o, l, 'rgba(38,19,8,.13)');
  tracer(0, 0, .43, '#0f0f10'); tracer(-.025, .025, .32, '#1a1a1b'); tracer(-.05, .05, .20, '#262627'); tracer(-.075, .075, .10, '#39393b'); tracer(-.085, .085, .04, 'rgba(255,255,255,.16)');
}
function poserFiche() {
  const { k, X, Y } = G, dedans = etat === 'dedans'; fiche.classList.toggle('dedans', dedans); const x = (F.x + X) * k, y = (Y - F.y) * k;
  const c = Math.cos(F.a), s = Math.sin(F.a); fiche.style.setProperty('--ox', (c * .26 + s * .36) * k + 'px'); fiche.style.setProperty('--oy', (c * .36 - s * .26) * k + 'px');     // l'ombre reste du même côté quand la fiche tourne
  fiche.style.transform = dedans ? `translate(${x - k}px,${y - k}px)` : `translate(${x - 1.1 * k}px,${y - 4.65 * k}px) rotate(${F.a}rad) scaleY(${F.k ?? 1})`;
}
// Soixante pas par seconde, quelle que soit la cadence de l'écran
let hier = 0, reste = 0;
function battre(t) {
  anim = 0; reste = Math.min(84, reste + (hier ? t - hier : 16.7)); hier = t; for (; reste > 15; reste -= 16.7) avancer();
  poserFiche(); dessinerCable(); if (calme < 12) remuer(); else hier = reste = 0;
}
function avancer() {
  const avant = [F.x, F.y];
  if (vol) { vol.t = Math.min(1, vol.t + 1 / vol.n); const u = vol.t, e = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; F.x = vol.de.x + (vol.vers.x - vol.de.x) * e; F.y = vol.de.y + (vol.vers.y - vol.de.y) * e; F.a = vol.de.a + (vol.vers.a - vol.de.a) * e; F.k = vol.plonge ? 1 - .86 * borne((u - .72) / .28, 0, 1) ** 1.6 : 1; if (u === 1) { const f = vol.fin; vol = null; F.k = 1; f(); } }
  else if (main) {
    // La fiche suit la main sans jamais tirer plus loin que le câble, et s'oriente dans le sens du câble
    let dx = main.x - G.bout[0], dy = main.y - G.bout[1]; const d = Math.hypot(dx, dy), m = G.long + 1; if (d > m) { dx *= m / d; dy *= m / d; }
    F.x += (G.bout[0] + dx - F.x) * .42; F.y += (G.bout[1] + dy - F.y) * .42; const p = Math.hypot(G.prise[0] - F.x, G.prise[1] - F.y), c = point(.62, G.bout, corde[0], corde[1], queue()); let a = p < 6 ? 0 : Math.atan2(F.x - c[0], F.y - c[1]); a -= Math.round((a - F.a) / 6.2832) * 6.2832; F.a += (a - F.a) * (p < 6 ? .16 : .07);
    $('prise').classList.toggle('proche', p < 4.2); if (p < 1.5) { main = null; enfoncerFiche(); }
  }
  const v = Math.max(tirer(), Math.hypot(F.x - avant[0], F.y - avant[1])); calme = v < .004 && !main && !vol ? calme + 1 : 0;
}
const remuer = () => { anim ||= requestAnimationFrame(battre); };
function voler(vers, plonge, fin) { let a = vers.a; a -= Math.round((a - F.a) / 6.2832) * 6.2832; if (sobre.matches) { F = { x: vers.x, y: vers.y, a: vers.a }; fin(); tirer(true); poserFiche(); dessinerCable(); return; } vol = { de: { ...F }, vers: { ...vers, a }, t: 0, plonge, n: 20 + Math.hypot(vers.x - F.x, vers.y - F.y) * 1.7, fin }; calme = 0; remuer(); }
function enfoncerFiche() { if (etat === 'dedans' || vol?.plonge) return; Son.ouvrir(); etat = 'air'; $('prise').classList.remove('proche'); voler({ x: G.prise[0], y: G.prise[1], a: 0 }, true, () => { etat = 'dedans'; Son.branche(); ecouter(); suivreEtat(); remuer(); }); }
function sortirFiche(vers = true) { if (etat !== 'dedans') return; etat = 'air'; F.a = 0; Son.debranche(); taire(); suivreEtat(); if (vers) reposer(); }
const reposer = () => voler(G.repos, false, () => { etat = 'repos'; });
function suivreEtat() { const d = etat === 'dedans'; table.classList.toggle('branche', d); nommer(fiche, d ? 'unplug' : 'plug'); dire($('lire'), d ? 'stop' : 'listen'); }
const enCm = e => { const r = table.getBoundingClientRect(); return { x: (e.clientX - r.left) / G.k - G.X, y: G.Y - (e.clientY - r.top) / G.k }; };
let glisse = false;
fiche.addEventListener('pointerdown', e => { if (e.button) return; const p = enCm(e); glisse = false; fiche.setPointerCapture(e.pointerId); fiche.saisie = { p, o: [F.x - p.x, F.y - p.y], id: e.pointerId }; });
fiche.addEventListener('pointermove', e => {
  const s = fiche.saisie; if (!s || s.id !== e.pointerId) return; const p = enCm(e); if (!glisse && Math.hypot(p.x - s.p.x, p.y - s.p.y) * G.k < 6) return;
  if (!glisse) { glisse = true; if (etat === 'dedans') { sortirFiche(false); s.o = [0, 0]; s.loin = true; } etat = 'main'; vol = null; }
  if (s.loin && Math.hypot(p.x - G.prise[0], p.y - G.prise[1]) < 2.6) { main = null; F.x = p.x; F.y = p.y; remuer(); return; } s.loin = false; main = { x: p.x + s.o[0], y: p.y + s.o[1] }; calme = 0; remuer();
});
for (const n of ['pointerup', 'pointercancel']) fiche.addEventListener(n, () => { fiche.saisie = null; $('prise').classList.remove('proche'); if (etat !== 'main') return; main = null; if (Math.hypot(G.prise[0] - F.x, G.prise[1] - F.y) < 4.2) enfoncerFiche(); else reposer(); });
fiche.addEventListener('click', () => { if (glisse) { glisse = false; return; } basculer(); }); fiche.addEventListener('dragstart', e => e.preventDefault());
const basculer = () => etat === 'dedans' ? sortirFiche() : enfoncerFiche();
$('lire').onclick = basculer; $('prise').onclick = () => { if (etat !== 'dedans') enfoncerFiche(); };
new ResizeObserver(geometrie).observe(table);

/* ---------- Les boutons de l'interface ---------- */
function bouton(el, valeur, quand, { de = 0, a = 100, unite = ' %', cran = .05, sortie = el.querySelector('output') } = {}) {
  let v = valeur, s = null; const mettre = (n, d) => { v = borne(n, 0, 1); const x = Math.round(de + v * (a - de)); el.style.setProperty('--a', -140 + v * 280 + 'deg'); el.setAttribute('aria-valuenow', x); el.setAttribute('aria-valuetext', sortie.textContent = x + unite); if (!d) quand(v, x); };
  el.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); s = [e.clientX, e.clientY, v]; el.classList.add('tenu'); });
  el.addEventListener('pointermove', e => { if (s) mettre(s[2] + (e.clientX - s[0] - e.clientY + s[1]) / 170); }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { s = null; el.classList.remove('tenu'); });
  el.addEventListener('keydown', e => { const p = { ArrowUp: cran, ArrowRight: cran, ArrowDown: -cran, ArrowLeft: -cran, PageUp: .2, PageDown: -.2, Home: -1, End: 1 }[e.key]; if (p) { e.preventDefault(); mettre(v + p); } }); el.addEventListener('dblclick', () => mettre(valeur)); mettre(valeur, true);
}
let volume = .7; bouton($('b-volume'), volume, v => { volume = v; lecteur?.setVolume(v * 100); }); bouton($('b-mer'), 0, v => Son.mer(v));

/* ---------- Liberty : lu par SoundCloud, creusé dans le bois ---------- */
const DUREE = 174849, onde = $('onde'); let lecteur = null, pret = false, joue = false, veut = false, rel = { p: 0, t: 0 }, saute = null, secours = 0, avance = false, flot = null, dernier = 0;
const FORME = Uint8Array.from(atob('QkxQSjQYRUQ7SUJFbWFcWlNPSYjFMnxGlMVAcD/Lw0N3HryrRHkRynVFeVTCaG9wY7xfhoervMLEfHfSYaWGscCXz67Y1aGzmeHQwtmo5Lu6uLrXvNXUx9y43NDC5qrIxsbGx8XGx8jHw8fBw8fExcTFxcDN5te0oc2Ul9uA08u0ysuzy8rK2dbRydHO2sfI0crJ0c3Hy8nJtcTw5t7Z3drMyePa29zd1Nvk5ebZ8PTe4unp5uXW4t3h293e49/p3svI4d7n3ejUxefc69vd5tz02+Lf6PDe8N3j8OPG39zm2/LU7+be772w49fo4O/ht+3t6dbv59nw3ubS2ufd6uTg6ure5eXk2vDX7uXb4O7i29ry4OrN5e7R7drl4dnw6u/N2PDZ7eXj49z23ebk3e/e5+Pl1e743tvi4uvH4evj8tPv193t3ezQ4+fc8ufl49Tw2+rm2ufj3ePm6+vr1Nzs5vW76OLl7dfr4uPm0ejk4OPc+uTr5ubk0+7d2ejU8ODe5fjv2/Dk3O7P093k7N/y2dvm2urp5uvb7eLr4sjp3erh2+jb6ebr5MXn5vLb3u3m8N3l79vy2uTt6fvE5urk6N7r3eHv4fDW6cvb9ubw6PD15Obc2fHf6OHf5u3w2+fv6+3m8efc8ODq6ODu4/C57u/m897x7djIvXWCvbXEqsfEub23p8m1qXdkgMBly6ipvqifzK2AvWm1vbOzt6/GtGWlt7DHrcrFvLu/s8a7qMWxurt3x6qutauzvaeHt7Kxw7KzxKHf3LCh597dsdvh0MrRy+7m5tmPyObH6ODm4sW46cnL5LfQ5uPF3sTi24q33ebX2Nfg4rvm2Nvd1uPg4eDW5srg18zU56jMx82I2r7hx+br4evf8Mbd7+Tw4uLu5+fc3+Xf7uP06+bw4t7Q4+rm7uTm7d/65ffm5Obl7+Hk7ePr4+Lv4+zd8eXh8Nz46OPv4ubV4ubp79ro5PDw4+Tl5enf69va7Ovt3fLv6PXb6tre6t3w5+bj29/m3evl8+Hs8Ofj5u7i4+rt8tTl8uLu5O7i5Ozg7N7r5eHx6Onh7fnc497m7Nzt4+7e2MqFgLeolKKlksSesqaJlbahm6WAk3+oqJmTqqKXp4TAmJqtrKi/qKOXo82qmZaYiL2fua2Ul7amnammlX69p4+KtqXCoaO6hp6XoJyrqnRBODEi'), c => c.charCodeAt(0));
function charger() {
  const api = document.createElement('script'); api.src = 'https://w.soundcloud.com/player/api.js'; api.onerror = () => { api.remove(); if (veut) panne(); };
  api.onload = () => {
    const f = document.createElement('iframe'), E = SC.Widget.Events; f.allow = 'autoplay'; f.title = t('player'); f.tabIndex = -1;
    f.src = 'https://w.soundcloud.com/player/?' + new URLSearchParams({ url: 'https://api.soundcloud.com/tracks/2368987010', color: '#1a7f86', auto_play: false, hide_related: true, show_comments: false, show_user: true, show_reposts: false, show_teaser: false });
    $('lecteur').append(f); lecteur = SC.Widget(f); lecteur.bind(E.READY, () => { pret = true; lecteur.setVolume(volume * 100); if (veut) lancerMorceau(); });
    lecteur.bind(E.PLAY, () => { arreterBoucle(); clearTimeout(secours); avance = false; secours = setTimeout(() => { if (joue && !avance) panne(); }, 7000); rel.t = performance.now(); joue = true; suivreLecture(); if (saute !== null) { lecteur.seekTo(DUREE * saute); rel = { p: saute, t: performance.now() }; saute = null; } if (etat !== 'dedans') enfoncerFiche(); });
    lecteur.bind(E.PAUSE, () => { joue = false; suivreLecture(); }); lecteur.bind(E.PLAY_PROGRESS, e => { rel = { p: e.relativePosition, t: performance.now() }; if (!avance && e.currentPosition > 0) { avance = true; $('lecteur').classList.remove('montre'); f.tabIndex = -1; } }); lecteur.bind(E.FINISH, () => { rel = { p: 0, t: 0 }; joue = false; suivreLecture(); sortirFiche(); });
  };
  document.head.append(api);
}
const approche = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { approche.disconnect(); charger(); } }, { rootMargin: '700px' }); approche.observe($('son'));
// Si le navigateur refuse de lancer la musique tout seul, on montre le lecteur : un appui dessus suffit
const panne = () => { const m = $('lecteur'); m.classList.add('montre'); m.querySelector('iframe')?.removeAttribute('tabindex'); if (!pret && !m.querySelector('p')) { const p = document.createElement('p'); p.setAttribute('role', 'status'); dire(p, 'off'); m.prepend(p); } };
function lancerMorceau() { clearTimeout(secours); lecteur.play(); secours = setTimeout(() => { if (!joue && veut) panne(); }, 3500); }
function ecouter() { veut = true; if (pret) lancerMorceau(); else { clearTimeout(secours); secours = setTimeout(() => { if (!joue && veut) panne(); }, 6000); } }
function taire() { veut = false; clearTimeout(secours); lecteur?.pause(); $('lecteur').classList.remove('montre'); }
const heure = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function montrer(p) { onde.style.setProperty('--p', p.toFixed(4)); if (flot) flot.avance = p; const s = Math.floor(p * DUREE / 1000); if (s !== dernier) { dernier = s; $('temps').textContent = heure(s) + ' / ' + heure(DUREE / 1000); onde.setAttribute('aria-valuenow', s); onde.setAttribute('aria-valuetext', heure(s)); } }
function suivreLecture() { onde.classList.toggle('joue', joue); $('temps').hidden = !joue && !rel.p; if (joue) requestAnimationFrame(couler); }
let coup = 0;
function couler(m) {
  if (!joue) return; const p = borne(rel.p + Math.min(2500, performance.now() - rel.t) / DUREE, 0, 1), n = FORME[Math.floor(Math.min(p, .999) * FORME.length)] / 255; montrer(p);
  if (flot && n > .8 && m - coup > 620) { coup = m; flot.goutte(...flot.ou(.0216 + p * .9568 - .012, .5 + (Math.random() - .5) * .4)); } requestAnimationFrame(couler);
}
function viser(p) { p = borne(p, 0, .995); rel = { p, t: performance.now() }; montrer(p); $('temps').hidden = false; if (joue) lecteur.seekTo(DUREE * p); else { saute = p; enfoncerFiche(); } }
onde.addEventListener('click', e => { const r = onde.getBoundingClientRect(); Son.goutte(); viser(((e.clientX - r.left) / r.width - .0216) / .9568); });
onde.addEventListener('keydown', e => { const s = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key]; if (s) { e.preventDefault(); viser(rel.p + (joue ? (performance.now() - rel.t) / DUREE : 0) + s * 1000 / DUREE); } });

/* ---------- Mon nom est aussi une boucle : seize pas sur sept lignes, un trou plein d'eau par note ---------- */
const NOM = ['##............#.', '#.#...........#.', '#.#.##..##...###', '##..#.#.#.....#.', '#.#.#.#.#.....#.', '#.#.#.#.#.....#.', '#.#.#.#.#..#..##'], PAS = 16, LIGNES = 7;
const grille = $('grille'), duNom = i => NOM[i / PAS | 0][i % PAS] === '#', attente = i => i % PAS * .045 + (i / PAS | 0) * .03; let bassin = null, tempo = 112, minuteur = 0, pas = 0, prochaine = 0;
const trous = Array.from({ length: PAS * LIGNES }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = i ? -1 : 0; b.style.setProperty('--c', i % PAS); b.style.setProperty('--l', i / PAS | 0); return b; }), notes = trous.map((_, i) => duNom(i)); grille.append(...trous);
function nommerTrous() { trous.forEach((b, i) => b.setAttribute('aria-label', `${t('l' + (i / PAS | 0))}, ${t('step')} ${i % PAS + 1}`)); }
function suivreNotes() { trous.forEach((b, i) => b.setAttribute('aria-pressed', notes[i])); $('vider').hidden = !notes.some(Boolean); $('remettre').hidden = notes.every((v, i) => v === duNom(i)); }
// À l'arrêt, un trou qu'on remplit fait entendre sa note
function poserNote(i, v) { if (notes[i] === v) return; notes[i] = v; bassin?.regler(i, v); suivreNotes(); if (!v) Son.relache(); else if (!minuteur && Son.ouvrir()) Son.note(i / PAS | 0); }
function toutPoser(f) { notes.forEach((v, i) => { if (v !== f(i)) { notes[i] = f(i); bassin?.regler(i, f(i), attente(i) * .6); } }); suivreNotes(); }
$('vider').onclick = () => { toutPoser(() => false); Son.goutte(); $('remettre').focus({ preventScroll: true }); }; $('remettre').onclick = () => { toutPoser(duNom); Son.goutte(); $('jouer').focus({ preventScroll: true }); };
// À la souris on dessine tout de suite ; au doigt, un appui simple ou un glissé de côté, pour laisser la page défiler
const quelTrou = e => { const r = grille.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * PAS), y = Math.floor((e.clientY - r.top) / r.height * LIGNES); return x < 0 || y < 0 || x >= PAS || y >= LIGNES ? -1 : y * PAS + x; }; let geste = null, dessine = false;
grille.addEventListener('pointerdown', e => { const i = quelTrou(e); dessine = false; if (e.button || i < 0) return; geste = { i, v: !notes[i], id: e.pointerId, x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') { dessine = true; poserNote(i, geste.v); } });
addEventListener('pointermove', e => {
  if (geste?.id !== e.pointerId) return; if (!dessine) { const x = Math.abs(e.clientX - geste.x); if (x < 9 || x < Math.abs(e.clientY - geste.y)) return; dessine = true; poserNote(geste.i, geste.v); }
  const j = quelTrou(e), i = geste.i; if (j < 0 || j === i) return;
  const dx = j % PAS - i % PAS, dy = (j / PAS | 0) - (i / PAS | 0), n = Math.max(Math.abs(dx), Math.abs(dy)); for (let k = 1; k <= n; k++) poserNote(i + Math.round(dx * k / n) + Math.round(dy * k / n) * PAS, geste.v); geste.i = j;
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (geste?.id === e.pointerId) geste = null; });
grille.addEventListener('click', e => { const i = trous.indexOf(e.target); if (i < 0) return; trous.forEach((b, k) => b.tabIndex = k === i ? 0 : -1); if (!dessine || !e.detail) poserNote(i, !notes[i]); });
grille.addEventListener('keydown', e => { const m = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key], i = trous.indexOf(e.target); if (!m || i < 0) return; e.preventDefault(); const j = (i % PAS + m[0] + PAS) % PAS + ((i / PAS | 0) + m[1] + LIGNES) % LIGNES * PAS; trous[i].tabIndex = -1; trous[j].tabIndex = 0; trous[j].focus(); });
// Les notes sont programmées un peu en avance sur l'horloge du son, donc le rythme ne dépend pas de la page. Onglet caché, on prend plus d'avance.
// Si la page s'est figée trop longtemps, on saute les pas manqués : la mesure reste en place
// Sur iPhone, « playback » fait entendre la boucle même en mode silencieux, comme un lecteur de musique
function programmer() {
  const c = Son.horloge(), retard = c.outputLatency || 0, rate = Math.ceil((c.currentTime - prochaine) * tempo / 15); if (rate > 0) { prochaine += rate * 15 / tempo; pas = (pas + rate) % PAS; }
  while (prochaine < c.currentTime + (document.hidden ? 1.7 : .22)) { const p = pas, m = minuteur; for (let l = 0; l < LIGNES; l++) if (notes[l * PAS + p]) Son.note(l, prochaine); setTimeout(() => { if (minuteur === m) marquer(p); }, Math.max(0, (prochaine + retard - c.currentTime) * 1000)); prochaine += 15 / tempo; pas = (pas + 1) % PAS; }
}
function marquer(p) { grille.style.setProperty('--pas', p); trous.forEach((b, i) => { const v = i % PAS === p && notes[i]; b.classList.toggle('coup', v); if (v) bassin?.frapper(i); }); }
function lancerBoucle() { if (navigator.audioSession) navigator.audioSession.type = 'playback'; const c = Son.horloge(); if (!c) return; if (etat === 'dedans') sortirFiche(); pas = 0; prochaine = c.currentTime + .08; minuteur = setInterval(programmer, 25); programmer(); grille.classList.add('joue'); dire($('jouer'), 'loop.stop'); }
function arreterBoucle() { if (!minuteur) return; if (navigator.audioSession) navigator.audioSession.type = 'auto'; clearInterval(minuteur); minuteur = 0; Son.taire(); grille.classList.remove('joue'); trous.forEach(b => b.classList.remove('coup')); dire($('jouer'), 'loop.play'); }
$('jouer').onclick = () => minuteur ? arreterBoucle() : lancerBoucle(); document.addEventListener('visibilitychange', () => { if (minuteur) programmer(); });
bouton($('tempo'), .42, (_, x) => { tempo = x; }, { de: 70, a: 170, unite: ' bpm', cran: .02, sortie: $('bpm') }); suivreNotes();

/* ---------- La mer, en bas de page, l'eau dans l'onde et dans la boucle ---------- */
let rive = null;
const auBord = (el, quand) => { const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); quand(); } }, { rootMargin: '500px' }); o.observe(el); };
if (window.Mer && !sobre.matches) {
  auBord($('mer'), async () => { let c; try { c = document.createElement('canvas'); $('mer').append(c); const s = new Mer.Plage(c, { larg: etroit.matches ? 430 : 900, sable: etroit.matches ? 95 : 120 }); if (!await s.essayer()) { s.quitter(); return; } rive = s; s.nuit = s.nuitVoulue = +nuit(); s.dessiner(); s.lancer(); } catch { c?.remove(); } });
  let passe = null; $('contact').addEventListener('pointermove', e => { if (!rive) return; const r = rive.toile.getBoundingClientRect(), p = rive.ou((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (p[1] < -10 || passe && Math.hypot(p[0] - passe[0], p[1] - passe[1]) < 46) return; passe = p; rive.goutte(...p); });
  auBord(onde, async () => { let c; try { const e = etroit.matches, [d, f] = await Promise.all([image(`assets/onde-${e ? 'tel-' : ''}haut.webp`), image(`assets/onde${e ? '-tel' : ''}.webp`)]); c = document.createElement('canvas'); onde.append(c); const s = new Mer.Onde(c, { donnees: d, fond: f, cm: e ? [27, 3.3] : [62, 3.1] }); if (!await s.essayer()) { s.quitter(); return; } flot = s; s.abandon = () => { flot = null; onde.classList.remove('vive'); }; s.avance = rel.p; s.nuit = s.nuitVoulue = +nuit(); s.dessiner(); onde.classList.add('vive'); s.lancer(); } catch { c?.remove(); } });
  // Le nom se remplit la première fois qu'on le voit
  auBord(grille, async () => { let c; try { const [d, f] = await Promise.all([image('assets/boucle-haut.webp'), image('assets/boucle-fond.webp')]); c = document.createElement('canvas'); grille.append(c); const s = new Mer.Boucle(c, { donnees: d, fond: f, cm: [57.6, 12.6] }); if (!await s.essayer()) { s.quitter(); grille.classList.add('fixe'); return; } bassin = s; s.abandon = () => { bassin = null; grille.classList.add('fixe'); }; s.nuit = s.nuitVoulue = +nuit(); s.dessiner(); s.lancer(); new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); notes.forEach((v, i) => { if (v) s.regler(i, true, .25 + attente(i)); }); } }, { threshold: .4 }).observe(grille); } catch { c?.remove(); grille.classList.add('fixe'); } });
} else grille.classList.add('fixe');

/* ---------- Clins d'œil ---------- */
let clics = 0, pluie = null;
$('copie').onclick = () => { clearTimeout(clics); clics = setTimeout(() => { const s = $('salut'); s.classList.remove('oui'); void s.offsetWidth; s.classList.add('oui'); }, 260); };
$('copie').ondblclick = () => { clearTimeout(clics); if (pluie) arreterPluie(); else pleuvoir(); };
function pleuvoir() {
  const c = document.createElement('canvas'), k = c.getContext('2d'), T = 18; c.className = 'pluie'; c.width = innerWidth; c.height = innerHeight; document.body.append(c); const col = Array.from({ length: Math.ceil(c.width / T) }, () => Math.random() * -40);
  k.fillStyle = '#020a04'; k.fillRect(0, 0, c.width, c.height); const pas = () => { k.fillStyle = 'rgba(2,10,4,.09)'; k.fillRect(0, 0, c.width, c.height); k.font = `600 ${T}px monospace`; col.forEach((y, i) => { k.fillStyle = Math.random() < .06 ? '#d8ffe2' : '#39e36b'; k.fillText('RnrtREKA01<>/{}[]=;ｱｶｻﾀﾅﾊﾏﾔﾗﾜ'[Math.random() * 32 | 0], i * T, y * T); col[i] = y * T > c.height && Math.random() > .97 ? 0 : y + 1; }); };
  pluie = { c, h: setInterval(pas, sobre.matches ? 400 : 55) }; c.onclick = arreterPluie;
}
function arreterPluie() { if (pluie) { clearInterval(pluie.h); pluie.c.remove(); pluie = null; } }
addEventListener('keydown', e => { if (e.key === 'Escape') arreterPluie(); });

/* ---------- C'est parti ---------- */
ecrireLangue(); suivreEtat(); vue.querySelector('.objets').classList.add('montre'); setTimeout(() => vue.querySelector('.objets').classList.remove('montre'), 5200);   // les étiquettes se montrent une fois, à l'arrivée
 eclairer(nuit()); situer(true); document.fonts?.ready.then(() => situer(true));
if (window.Mer) (window.requestIdleCallback || (f => setTimeout(f, 200)))(verser, { timeout: 1500 });
})();
