/* La page : langue, jour et nuit, feuillage, morceau Liberty.
   Le français est dans le HTML, l'anglais est ici. */
(() => {
'use strict';
const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement, sobre = matchMedia('(prefers-reduced-motion: reduce)'), sombre = matchMedia('(prefers-color-scheme: dark)');
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const memoire = { lire(k) { try { return localStorage.getItem(k); } catch { return null; } }, ecrire(k, v) { try { localStorage.setItem(k, v); } catch {} } };

/* ---------- Langue ---------- */
const en = {
  'title': 'Rnr.t — Developer and designer', 'skip': 'Skip to content', 'langue': 'FR, passer en français',
  'nav.projects': 'Projects', 'nav.gear': 'Gear', 'nav.sound': 'Music', 'nav.path': 'Journey',
  'lead': 'Minimalist developer and designer, passionate about audio. I like making tools that are useful, good-looking and intuitive, like REKA, a mixing console for Windows.',
  'alt.shelf': 'An oak shelf with a plant, a RØDE NT1 microphone, a UMC204HD audio interface and DT 990 Pro headphones',
  'reka.what': 'The all-in-one mixing console for Windows, which I’m building with ',
  'reka.how': 'Voicemeeter for the audio, VST plugins for the effects, and a single window to run it all: faders, VU meters, one-click routing, per-app volume and a mic synced with Discord.',
  'reka.facts': 'Written in Python. Works with Voicemeeter Potato and Banana, VST2, VST3 and CLAP. 12 themes, automatic updates.',
  'reka.get': 'Download REKA.exe', 'get': 'Download', 'code': 'See the code', 'visit': 'Visit the site',
  'bar.what': 'A taskbar for Windows 10 and 11 connected to REKA: mini console, mic, headphones, music, weather.',
  'help.what': 'The showcase site and help centre, bilingual, with an interactive mini console.',
  'alt.console': 'The REKA console: six strips with effects, routing and faders, and the Master on the right', 'alt.bar': 'REKA Taskbar: apps, music playing, audio channels, headphones and system',
  'p1': 'Python, automation', 'p2.name': 'Discord Protect Bot', 'p3.name': 'Linux extension', 'p3': '2023 to 2024',
  'gear.title': 'My gear', 'gear.mic': 'My microphone: large-diaphragm condenser.', 'gear.card': 'My audio interface: 2 inputs, 4 outputs.', 'gear.phones': 'My headphones: open-back, with a coiled cable.',
  'alt.nt1': 'The RØDE NT1 microphone on its stand, in front of the wall', 'alt.umc': 'The Behringer UMC204HD audio interface, with the headphones plugged in', 'alt.phones': 'The beyerdynamic DT 990 Pro headphones on their oak stand',
  'sound.title': 'In my free time, I make music', 'sound.text': 'And when I’m on neither a track nor code: graphic design, sport and new technology.',
  'listen': 'Listen to Liberty', 'pause': 'Pause Liberty', 'wave': 'Position in the track', 'sc': 'Liberty, on SoundCloud', 'player': 'SoundCloud player: Liberty', 'off': 'SoundCloud is not responding here. The link above opens the track.',
  'path.title': 'My journey', 'x1': 'Apprentice developer', 'x1.when': '2020 to 2022', 'x2': 'Versatile developer', 'x2.when': 'Since 2022', 'x3': 'My goal. I’m still in high school, and I’d like to go there next.',
  'skills.title': 'What I can do', 's1': 'I know well', 's2': 'I partly know', 's3': 'I also work with', 's4': 'AI tools I use',
  'night': 'Switch to night', 'day': 'Switch to day', 'mot.nuit': 'Night', 'mot.jour': 'Day'
};
const fr = { 'title': document.title, 'langue': 'EN, switch to English', 'pause': 'Mettre Liberty en pause', 'player': 'Lecteur SoundCloud : Liberty', 'off': 'SoundCloud ne répond pas ici. Le lien au-dessus ouvre le morceau.', 'day': 'Passer au jour', 'mot.nuit': 'Nuit', 'mot.jour': 'Jour' };
const textes = $$('[data-t]'), attribut = e => e.tagName === 'IMG' ? 'alt' : 'aria-label';
textes.forEach(e => fr[e.dataset.t] ??= e.textContent);
$$('[data-label]').forEach(e => fr[e.dataset.label] ??= e.getAttribute(attribut(e)));
let langue = memoire.lire('lang') === 'en' ? 'en' : 'fr';
const t = k => (langue === 'en' ? en : fr)[k];
function traduire() {
  racine.lang = langue; document.title = t('title');
  textes.forEach(e => e.textContent = t(e.dataset.t));
  $$('[data-label]').forEach(e => e.setAttribute(attribut(e), t(e.dataset.label)));
  const suivante = langue === 'fr' ? 'en' : 'fr', b = $('langue'); b.textContent = suivante.toUpperCase(); b.lang = suivante; b.setAttribute('aria-label', t('langue'));
  $('mot').textContent = t('mot.' + autre(lumiere));
  const f = $('lecteur').querySelector('iframe'); if (f) f.title = t('player');
}
const etiqueter = (e, cle) => { e.dataset.label = cle; e.setAttribute('aria-label', t(cle)); };
$('langue').onclick = () => { langue = langue === 'fr' ? 'en' : 'fr'; memoire.ecrire('lang', langue); traduire(); };

/* ---------- Jour et nuit ---------- */
// Chaque photo existe en deux lumières ; on ouvre ou on ferme les sources de nuit
function regler(photo, l) { for (const s of $$('source[data-l]', photo)) { s.dataset.m ??= s.media.includes('max-width') ? '(max-width: 640px)' : 'all'; s.media = l === 'nuit' ? s.dataset.m : 'not all'; } }
const systeme = () => sombre.matches ? 'nuit' : 'jour';
const autre = l => l === 'nuit' ? 'jour' : 'nuit', couleur = document.querySelector('meta[name=theme-color]'), petit = matchMedia('(max-width: 640px)');
let lumiere = racine.dataset.lumiere, tour = 0; const photos = $$('.photo').map(p => ({ p, base: p.firstElementChild, l: lumiere, suite: null, fin: 0 }));
function habiller() { etiqueter($('lumiere'), lumiere === 'nuit' ? 'day' : 'night'); $('mot').textContent = t('mot.' + autre(lumiere)); couleur.content = lumiere === 'nuit' ? '#1a2526' : '#e9eeea'; }
// Les tablettes, les cadres et les tasseaux éteints sont dans la feuille de style : on les charge d'avance
const image = n => { const i = new Image(); i.src = `assets/${n}.webp`; return i.decode().catch(() => {}); }, eteints = l => image('tasseaux' + (l === 'nuit' ? '-nuit' : '') + (petit.matches ? '-tel' : '') + '-vide');
const decor = l => [image(l === 'nuit' ? 'tablette-nuit' : 'tablette'), image(l === 'nuit' ? 'cadre-nuit' : 'cadre'), ...$('onde').classList.contains('active') ? [eteints(l)] : []];
function doubler(o) {                                // la même photo dans l'autre lumière, cachée par-dessus
  if (o.suite) return o.suite.pret; const r = o.p.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200 || !o.base.querySelector('img').complete) return;
  const s = o.suite = o.base.cloneNode(true), i = s.querySelector('img'); s.className = 'suivante'; s.ariaHidden = 'true'; i.loading = 'eager'; regler(s, autre(o.l)); o.base.after(s); return s.pret = i.decode().catch(() => {});
}
const preparer = () => [...photos.map(doubler), ...decor(autre(lumiere))];
function fondre(o, l) {                              // la nouvelle photo apparaît, l'ancienne s'efface dessous, puis la nouvelle prend sa place
  clearTimeout(o.fin); const s = o.suite, change = o.l !== l; if (!s) { if (change) regler(o.base, o.l = l); return; }
  s.classList.toggle('vue', change); o.base.classList.toggle('sort', change);
  o.fin = setTimeout(() => { o.suite = null; if (!change) return s.remove(); o.base.remove(); o.base = s; o.l = l; s.className = ''; s.ariaHidden = null; }, sobre.matches ? 40 : 1150);
}
function eclairer(l) {                               // on attend les nouvelles images, une seconde au plus, puis tout change ensemble
  if (l === lumiere) return; const moi = ++tour, prets = preparer(); lumiere = l; habiller();
  Promise.race([Promise.all(prets), new Promise(r => setTimeout(r, 1000))]).then(() => { if (moi !== tour) return; racine.dataset.lumiere = l; photos.forEach(o => fondre(o, l)); });
}
$('lumiere').onclick = () => { memoire.ecrire('lumiere', autre(lumiere)); eclairer(autre(lumiere)); };
for (const e of ['pointerenter', 'focus']) $('lumiere').addEventListener(e, preparer);
sombre.addEventListener('change', () => { if (!memoire.lire('lumiere')) eclairer(systeme()); });
if (lumiere !== systeme()) { photos.forEach(o => regler(o.base, lumiere)); photos[0].base.querySelector('img').decode().catch(() => {}).then(() => racine.classList.remove('attente')); }
habiller(); if (langue === 'en') traduire();

/* ---------- Le feuillage suit un peu la souris ---------- */
const feuillages = $$('.feuillage'), devant = feuillages[0]; let x = 0, y = 0, cx = 0, cy = 0, trame = 0;
const suivre = () => { x += (cx - x) * .05; y += (cy - y) * .05; devant.style.setProperty('--x', x.toFixed(4)); devant.style.setProperty('--y', y.toFixed(4)); trame = Math.abs(cx - x) + Math.abs(cy - y) > .002 ? requestAnimationFrame(suivre) : 0; };
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || sobre.matches || lumiere === 'nuit' || scrollY > innerHeight) return; cx = e.clientX / innerWidth - .5; cy = e.clientY / innerHeight - .5; trame ||= requestAnimationFrame(suivre); }, { passive: true });
const regard = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('repos', !e.isIntersecting))); feuillages.forEach(f => regard.observe(f));

/* ---------- Liberty, lu par SoundCloud ---------- */
const DUREE = 174849, onde = $('onde'), morceau = $('morceau'), boite = $('lecteur');
let lecteur = null, pret = false, joue = false, veut = false, avance = false, saut = null, secours = 0, rel = { p: 0, t: 0 }, dernier = 0, depart = 0, allume = false, vu = 1;
const heure = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
// Si le navigateur refuse de lancer la musique tout seul, on montre le lecteur : un appui dessus suffit
function panne() {
  boite.classList.add('montre'); boite.querySelector('iframe')?.removeAttribute('tabindex'); if (pret) return;
  veut = false; saut = null; rel = { p: 0, t: 0 }; etat(); montrer(0);
  if (!boite.querySelector('p')) { const p = document.createElement('p'); p.setAttribute('role', 'status'); p.textContent = t('off'); boite.prepend(p); }
}
// Au repos, tous les tasseaux sont en chêne ; à la lecture, ils pâlissent, puis le bois revient avec le morceau
function etat() {
  const actif = joue || veut || rel.p > 0; morceau.classList.toggle('joue', joue || veut);
  if (actif !== allume) {
    allume = actif; clearTimeout(depart); onde.classList.add('active', 'part'); if (actif) bois(1); onde.offsetWidth; bois(actif ? pas(rel.p) : 1);
    depart = setTimeout(() => { onde.classList.remove('part'); if (!actif) onde.classList.remove('active'); }, sobre.matches ? 0 : 900);
  }
  etiqueter($('lire'), joue || veut ? 'pause' : 'listen'); if (joue) requestAnimationFrame(couler);
}
// Les tasseaux changent un par un : 84 sur ordinateur, 40 sur téléphone
const pas = p => { const n = petit.matches ? 40 : 84; return Math.ceil(p * n) / n; }, bois = p => { if (p !== vu) onde.style.setProperty('--p', vu = p); };
function montrer(p) {
  if (allume) bois(pas(p)); const s = Math.floor(p * DUREE / 1000);
  if (s !== dernier) { dernier = s; $('temps').textContent = s ? heure(s) + ' / ' + heure(DUREE / 1000) : heure(DUREE / 1000); onde.setAttribute('aria-valuenow', s); onde.setAttribute('aria-valuetext', heure(s)); }
}
const position = () => borne(rel.p + (joue ? Math.min(2500, performance.now() - rel.t) / DUREE : 0), 0, 1);
function couler() { if (!joue) return; montrer(position()); requestAnimationFrame(couler); }
function charger() {
  const api = document.createElement('script'); api.src = 'https://w.soundcloud.com/player/api.js'; api.onerror = () => { api.remove(); if (veut) panne(); };
  api.onload = () => {
    const f = document.createElement('iframe'), E = SC.Widget.Events; f.allow = 'autoplay'; f.title = t('player'); f.tabIndex = -1;
    f.src = 'https://w.soundcloud.com/player/?' + new URLSearchParams({ url: 'https://api.soundcloud.com/tracks/2368987010', color: '#1a2925', auto_play: false, hide_related: true, show_comments: false, show_user: true, show_reposts: false, show_teaser: false });
    boite.append(f); lecteur = SC.Widget(f);
    lecteur.bind(E.READY, () => { pret = true; boite.querySelector('p')?.remove(); if (veut) lancer(); });
    lecteur.bind(E.PLAY, () => { clearTimeout(secours); avance = false; secours = setTimeout(() => { if (joue && !avance) panne(); }, 7000); rel.t = performance.now(); joue = veut = true; if (saut !== null) { lecteur.seekTo(DUREE * saut); rel = { p: saut, t: performance.now() }; saut = null; } etat(); });
    lecteur.bind(E.PAUSE, () => { rel.p = position(); joue = veut = false; etat(); });
    lecteur.bind(E.PLAY_PROGRESS, e => { rel = { p: e.relativePosition, t: performance.now() }; if (!avance && e.currentPosition > 0) { avance = true; boite.classList.remove('montre'); f.tabIndex = -1; } });
    lecteur.bind(E.FINISH, () => { rel = { p: 0, t: 0 }; joue = veut = false; etat(); montrer(0); });
  };
  document.head.append(api);
}
// SoundCloud n'est contacté que lorsque la section approche de l'écran
const approche = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { approche.disconnect(); charger(); eteints(lumiere); } }, { rootMargin: '600px' }); approche.observe(morceau);
function lancer() { clearTimeout(secours); lecteur.play(); secours = setTimeout(() => { if (!joue && veut) panne(); }, 3500); }
function ecouter() { veut = true; etat(); if (pret) lancer(); else { clearTimeout(secours); secours = setTimeout(() => { if (!joue && veut) panne(); }, 6000); } }
function taire() { veut = false; clearTimeout(secours); lecteur?.pause(); boite.classList.remove('montre'); etat(); }
$('lire').onclick = () => joue || veut ? taire() : ecouter();
function viser(p) { p = borne(p, 0, .995); rel = { p, t: performance.now() }; montrer(p); if (joue) lecteur.seekTo(DUREE * p); else { saut = p; if (!veut) ecouter(); } }
onde.addEventListener('click', e => { const r = onde.getBoundingClientRect(); viser((e.clientX - r.left) / r.width); });
onde.addEventListener('keydown', e => {
  const s = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key];
  if (s || e.key === 'Home' || e.key === 'End') { e.preventDefault(); viser(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : position() + s * 1000 / DUREE); }
});

/* ---------- Clins d'œil : un clic fait coucou, deux clics passent en vert ---------- */
let parti = 0;
$('copie').onclick = () => { $('salut').classList.add('vu'); clearTimeout(parti); parti = setTimeout(() => $('salut').classList.remove('vu'), 3000); };
$('copie').ondblclick = () => racine.classList.toggle('matrix');
})();
