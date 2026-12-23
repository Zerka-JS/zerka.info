/* Page : langue, lumière, galets, râteau, menu, morceau, ardoise.
   Le français est dans le HTML. L'anglais est ici. */
(() => {
'use strict';
const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement;
const sobre = matchMedia('(prefers-reduced-motion: reduce)');
const memoire = { lire(k) { try { return localStorage.getItem(k); } catch { return null; } }, ecrire(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const nav = $('nav'), liens = $$('ol a', nav), cibles = liens.map(a => document.querySelector(a.hash));
let courante = -1;                      // section à l'écran

/* ---------- Langue ---------- */
const en = {
  'nav.home': 'Home', 'nav.projects': 'Projects', 'nav.skills': 'Skills', 'nav.path': 'Journey', 'nav.sound': 'Music', 'menu': 'Menu', 'close': 'Close',
  'lead': 'Minimalist developer and designer. I like making tools that are useful, good-looking and intuitive, like REKA, a mixing console for Windows.',
  'hint': 'Every pebble has its own note.\nTap, drag, rake.',
  'play': 'Play my name', 'tidy': 'Put my name back',
  'reka.what': 'The all-in-one mixing console for Windows, which I’m building with ',
  'reka.how': 'Voicemeeter for the audio, VST plugins for the effects, and a single window to run it all: faders, VU meters, one-click routing, per-app volume and a mic synced with Discord.',
  'reka.facts': 'Written in Python. Works with Voicemeeter Potato and Banana, VST2, VST3 and CLAP. 12 themes, automatic updates.',
  'reka.get': 'Download REKA.exe', 'get': 'Download', 'code': 'See the code', 'visit': 'Visit the site',
  'bar.what': 'A taskbar for Windows 10 and 11 connected to REKA: mini console, mic, headphones, music, weather.',
  'help.what': 'The showcase site and help centre, bilingual, with an interactive mini console.',
  'alt.console': 'The REKA console: six strips with effects, routing and faders, and the Master on the right', 'alt.bar': 'REKA Taskbar: apps, music playing, audio channels, headphones and system',
  'projects.title': 'My other projects', 'p1': 'Python, automation', 'p2.name': 'Discord Protect Bot', 'p3.name': 'Linux extension', 'p3': '2023 to 2024',
  'skills.title': 'What I can do', 's1': 'I know well', 's2': 'I partly know', 's3': 'I also work with', 's4': 'AI tools I use',
  'path.title': 'My journey', 'x1': 'Apprentice developer', 'x1.when': 'Until 2022.', 'x2': 'Versatile developer', 'x2.when': 'Ever since.', 'x3': 'My goal. I’m still in high school, but the spot is ready.',
  'sound.title': 'In my free time, I make music',
  'sound.what': 'This is Liberty, engraved in the sand: the depth of the groove follows the track’s real waveform. Press the centre to play it.',
  'sound.text': 'And when I’m on neither a loop nor code: graphic design, sport and new technology.',
  'sc': 'Liberty, on SoundCloud', 'player': 'SoundCloud player: Liberty', 'listen': 'Play Liberty', 'pause': 'Pause Liberty',
  'contact.title': 'Write to me', 'slate.title': 'Or write in the sand', 'slate.how': 'Leave me a word with your finger or mouse, then send me the picture wherever you like.',
  'slate.save': 'Save the picture', 'slate.share': 'Send the picture', 'slate.clear': 'Smooth the sand', 'slate.arm': 'Write here', 'slate.done': 'Stop writing',
  'mute': 'Mute', 'unmute': 'Unmute', 'night': 'Switch to night', 'day': 'Switch to day', 'title': 'Rnr.t — Developer and designer'
};
const fr = { title: document.title, close: 'Fermer', tidy: 'Remettre mon nom', pause: 'Mettre Liberty en pause', player: 'Lecteur SoundCloud : Liberty', unmute: 'Remettre le son', day: 'Revenir au jour', 'slate.share': 'Envoyer l’image', 'slate.done': 'Finir d’écrire' };
const textes = $$('[data-t]'), etiquettes = $$('[data-label]'), attribut = e => e.tagName === 'IMG' ? 'alt' : 'aria-label';
textes.forEach(e => fr[e.dataset.t] ??= e.textContent); etiquettes.forEach(e => fr[e.dataset.label] ??= e.getAttribute(attribut(e)));
let langue = memoire.lire('lang') === 'en' ? 'en' : 'fr';
const t = k => (langue === 'en' ? en : fr)[k] ?? fr[k];
function ecrireLangue() {
  racine.lang = langue; document.title = t('title');
  textes.forEach(e => e.textContent = t(e.dataset.t)); etiquettes.forEach(e => e.setAttribute(attribut(e), t(e.dataset.label)));
  $('langue').textContent = langue === 'fr' ? 'EN' : 'FR'; $('langue').lang = langue === 'fr' ? 'en' : 'fr'; $('langue').setAttribute('aria-label', langue === 'fr' ? 'Switch to English' : 'Passer en français');
}
$('langue').onclick = () => { langue = langue === 'fr' ? 'en' : 'fr'; memoire.ecrire('lang', langue); ecrireLangue(); Sable.mesurer(); };
const nommer = (e, k) => { e.dataset.label = k; e.setAttribute('aria-label', t(k)); };
const dire = (e, k) => { e.dataset.t = k; e.textContent = t(k); };

/* ---------- Lumière : le jour, la nuit, et autre chose ---------- */
const LUNE = 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z', SOLEIL = 'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 2v1.5M12 20.5V22M2 12h1.5M20.5 12H22M4.9 4.9 6 6M18 18l1.1 1.1M4.9 19.1 6 18M18 6l1.1-1.1';
// La barre du navigateur, sur téléphone, prend la couleur du sol où l'on se trouve.
const teinterNavigateur = () => { document.querySelector('meta[name=theme-color]').content = getComputedStyle(cibles[Math.max(0, courante)]).getPropertyValue('--sol').trim(); };
function eclairer(m, direct) {
  if (m === 'jour') delete racine.dataset.lumiere; else racine.dataset.lumiere = m;
  Sable.lumiere(m, direct);
  const nuit = m === 'nuit'; $('lumiere').querySelector('path').setAttribute('d', nuit ? SOLEIL : LUNE); nommer($('lumiere'), nuit ? 'day' : 'night'); teinterNavigateur();
}
$('lumiere').onclick = () => { const m = racine.dataset.lumiere === 'nuit' ? 'jour' : 'nuit'; memoire.ecrire('lumiere', m); eclairer(m); };

$('muet').onclick = () => { const v = !Son.coupe; Son.couper(v); $('muet').setAttribute('aria-pressed', v); nommer($('muet'), v ? 'unmute' : 'mute'); };

/* ---------- Galets : chacun sa note, chacun sa place ---------- */
const centre = g => [(g.x0 + 2 * g.x1 + g.x2) / 4 + g.dx, (g.y0 + 2 * g.y1 + g.y2) / 4 + g.dy];
const cote = g => (centre(g)[0] / innerWidth - .5) * 1.4;
// Dans le nom, l'ordre des traits du SVG donne l'arpège. Ailleurs, le plus gros galet est le plus grave.
const NOM = [110, 329.63, 261.63, 130.81, 392, 146.83, 440, 659.26, 164.81, 523.25, 587.33], PAS = [0, 2, 3, 4, 6, 8, 10, 11, 12, 13, 15];
function hauteur(g) {
  if (g.nom) return NOM[g.cle];
  const voisins = Sable.galets.filter(o => o.section === g.section && !o.nom).sort((a, b) => b.taille - a.taille);
  return Son.gamme(3 + Math.round(voisins.indexOf(g) * Math.min(1, 11 / voisins.length)));
}
function frapper(g, force = 1, dans = 0) {
  Son.note(hauteur(g), force * .9, cote(g), dans);
  setTimeout(() => { g.eclat = 1; Sable.onde(...centre(g), .55 * force + .1); }, dans * 1000);
}
let pris = null, vientDeGlisser = false;
const galetDe = e => { const el = e.target.closest?.('[data-galet], .nom path'); return el && Sable.actif ? Sable.galets.find(g => g.prise === el) : null; };
addEventListener('pointerdown', e => {
  vientDeGlisser = false; if (!dessine) bout = null; if (e.button || !e.isPrimary) return;
  const g = galetDe(e); if (g) pris = { g, id: e.pointerId, x: e.pageX, y: e.pageY, dx: g.dx, dy: g.dy, px: e.pageX, py: e.pageY, t: e.timeStamp };
});
addEventListener('pointermove', e => {
  if (!pris || e.pointerId !== pris.id) return;
  const { g } = pris, mx = e.pageX - pris.x, my = e.pageY - pris.y;
  if (!pris.bouge) {
    // Au doigt, un geste vertical fait défiler la page : le galet ne part que si l'on tire sur le côté.
    if (Math.hypot(mx, my) < 6 || e.pointerType !== 'mouse' && Math.abs(my) > Math.abs(mx)) return;
    pris.bouge = true; g.tenu = true; g.retour = false; g.prise.classList.add('tenu'); try { g.prise.setPointerCapture(e.pointerId); } catch {}
  }
  const s = Sable.sections[g.section];
  g.bx = borne(pris.dx + mx, -g.gauche + 6, racine.clientWidth - g.droite - 6); g.by = borne(pris.dy + my, s.haut - g.haut + 6, s.bas - g.bas - 6);
  const dt = Math.max(8, e.timeStamp - pris.t); Son.frotter(Math.hypot(e.pageX - pris.px, e.pageY - pris.py) / dt * 1000, 1);
  pris.px = e.pageX; pris.py = e.pageY; pris.t = e.timeStamp; Sable.demander();
});
let survole = null;                     // sous la souris, un galet se soulève un peu
addEventListener('pointerover', e => {
  const g = e.pointerType === 'mouse' && !pris ? galetDe(e) || null : null; if (g === survole) return;
  if (survole) survole.survol = false; if (g) g.survol = true; survole = g; Sable.demander();
});
function lacher(e, annule) {
  if (!pris || e.pointerId !== pris.id) return;
  const { g, bouge } = pris; pris = null;
  if (bouge) { g.tenu = false; g.prise.classList.remove('tenu'); vientDeGlisser = true; setTimeout(() => vientDeGlisser = false, 60); frapper(g, .8); if (g.nom) dire($('jouer'), 'tidy'); }
  else if (!annule) frapper(g);
}
// Une fois le galet en main, la page ne doit plus défiler sous le doigt.
for (const el of $$('[data-galet], .nom path')) el.addEventListener('touchmove', e => { if (pris?.bouge && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerup', e => lacher(e)); addEventListener('pointercancel', e => lacher(e, true));
addEventListener('click', e => { if (vientDeGlisser && e.target.closest('[data-galet]')) { e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('dragstart', e => { if (e.target.closest?.('[data-galet]')) e.preventDefault(); });

$('jouer').onclick = () => {
  const nom = Sable.galets.filter(g => g.nom), range = nom.some(g => g.dx || g.dy); if (!nom.length) return;
  Son.ouvrir(); nom.forEach(g => g.retour = true); dire($('jouer'), 'play'); Sable.demander();
  nom.forEach((g, i) => frapper(g, i % 3 ? .75 : 1, (range ? .55 : 0) + PAS[i] * .135));
};

/* ---------- Râteau : le sable garde un moment la trace du passage ---------- */
let bout = null, dessine = false;
const cadre = $('cadre');
addEventListener('pointermove', e => {
  if (pris || !Sable.actif || e.target.closest?.('.outils, .carotte')) { bout = null; return; }
  const libre = Sable.zoneLibre, points = e.getCoalescedEvents?.() || []; if (!points.length) points.push(e);
  if (e.pageY > libre - 24 ? !dessine : sobre.matches) { bout = null; return; }
  let v = 0;
  for (const p of points) {
    const x = p.clientX, y = p.clientY + scrollY;
    if (bout && bout.s === scrollY && (dessine || p.timeStamp - bout.t < 700)) {
      const d = Math.hypot(x - bout.x, y - bout.y); if (d < 3) continue;
      if (dessine || d < 420) { if (dessine) ecrire(x, y); else Sable.tracer(bout.x, bout.y, x, y, 30); v = d / Math.max(4, p.timeStamp - bout.t) * 1000; }
    }
    bout = { x, y, t: p.timeStamp, s: scrollY };
  }
  if (v) Son.frotter(v);
});

document.addEventListener('pointerleave', () => { if (!dessine) bout = null; });
// Appuyer sur le sable pour ratisser ne doit pas sélectionner la page. Partir d'un texte, si.
addEventListener('mousedown', e => { if (e.button || !Sable.actif || e.target.closest('p, h2, h3, dt, a, button')) return; e.preventDefault(); getSelection().removeAllRanges(); document.activeElement.blur(); });

/* ---------- Menu : la carotte ---------- */
function situer() {
  const h = racine.scrollHeight - innerHeight, p = borne(scrollY / Math.max(1, h), 0, 1); nav.style.setProperty('--ou', p.toFixed(4));
  const m = scrollY + innerHeight * .45; let i = cibles.findLastIndex(c => c.offsetTop <= m); if (p > .995) i = cibles.length - 1;
  if (i !== courante) { courante = i; liens.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); teinterNavigateur(); }
  const b = $('barre'), r = b.parentElement.getBoundingClientRect();
  if (r.bottom > -50 && r.top < innerHeight + 50) b.style.transform = `translate3d(${-borne((innerHeight - r.top) / (innerHeight + r.height), 0, 1) * Math.max(0, b.offsetWidth - r.width)}px,0,0)`;
}
const mesurerNav = () => { liens.forEach((a, i) => a.parentElement.style.setProperty('--p', cibles[i].offsetHeight)); situer(); };
addEventListener('scroll', situer, { passive: true }); addEventListener('resize', mesurerNav);
const ouvrir = v => { nav.classList.toggle('ouverte', v); $('ouvrir').setAttribute('aria-expanded', v); dire($('ouvrir'), v ? 'close' : 'menu'); document.body.style.overflow = v ? 'hidden' : ''; };
$('ouvrir').onclick = () => ouvrir(!nav.classList.contains('ouverte'));
nav.addEventListener('click', e => { if (e.target.closest('a')) ouvrir(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('ouverte')) { ouvrir(false); $('ouvrir').focus(); } });
let curseur = null;
$('repere').addEventListener('pointerdown', e => { e.preventDefault(); $('repere').setPointerCapture(e.pointerId); const r = nav.getBoundingClientRect(); curseur = { h: r.top, t: r.height }; });
$('repere').addEventListener('pointermove', e => { if (curseur) scrollTo({ top: borne((e.clientY - curseur.h) / curseur.t, 0, 1) * (racine.scrollHeight - innerHeight), behavior: 'instant' }); });
$('repere').addEventListener('pointerup', () => curseur = null);

/* ---------- Liberty : lu par SoundCloud, gravé dans le sable ---------- */
const MORCEAU = 'https://soundcloud.com/zerka-256240219/zerka-liberty', DUREE = 174849;
// Forme d'onde du morceau en 900 points (données SoundCloud).
const FORME = Uint8Array.from(atob('QkxQSjQYRUQ7SUJFbWFcWlNPSYjFMnxGlMVAcD/Lw0N3HryrRHkRynVFeVTCaG9wY7xfhoervMLEfHfSYaWGscCXz67Y1aGzmeHQwtmo5Lu6uLrXvNXUx9y43NDC5qrIxsbGx8XGx8jHw8fBw8fExcTFxcDN5te0oc2Ul9uA08u0ysuzy8rK2dbRydHO2sfI0crJ0c3Hy8nJtcTw5t7Z3drMyePa29zd1Nvk5ebZ8PTe4unp5uXW4t3h293e49/p3svI4d7n3ejUxefc69vd5tz02+Lf6PDe8N3j8OPG39zm2/LU7+be772w49fo4O/ht+3t6dbv59nw3ubS2ufd6uTg6ure5eXk2vDX7uXb4O7i29ry4OrN5e7R7drl4dnw6u/N2PDZ7eXj49z23ebk3e/e5+Pl1e743tvi4uvH4evj8tPv193t3ezQ4+fc8ufl49Tw2+rm2ufj3ePm6+vr1Nzs5vW76OLl7dfr4uPm0ejk4OPc+uTr5ubk0+7d2ejU8ODe5fjv2/Dk3O7P093k7N/y2dvm2urp5uvb7eLr4sjp3erh2+jb6ebr5MXn5vLb3u3m8N3l79vy2uTt6fvE5urk6N7r3eHv4fDW6cvb9ubw6PD15Obc2fHf6OHf5u3w2+fv6+3m8efc8ODq6ODu4/C57u/m897x7djIvXWCvbXEqsfEub23p8m1qXdkgMBly6ipvqifzK2AvWm1vbOzt6/GtGWlt7DHrcrFvLu/s8a7qMWxurt3x6qutauzvaeHt7Kxw7KzxKHf3LCh597dsdvh0MrRy+7m5tmPyObH6ODm4sW46cnL5LfQ5uPF3sTi24q33ebX2Nfg4rvm2Nvd1uPg4eDW5srg18zU56jMx82I2r7hx+br4evf8Mbd7+Tw4uLu5+fc3+Xf7uP06+bw4t7Q4+rm7uTm7d/65ffm5Obl7+Hk7ePr4+Lv4+zd8eXh8Nz46OPv4ubV4ubp79ro5PDw4+Tl5enf69va7Ovt3fLv6PXb6tre6t3w5+bj29/m3evl8+Hs8Ofj5u7i4+rt8tTl8uLu5O7i5Ozg7N7r5eHx6Onh7fnc497m7Nzt4+7e2MqFgLeolKKlksSesqaJlbahm6WAk3+oqJmTqqKXp4TAmJqtrKi/qKOXo82qmZaYiL2fua2Ul7amnammlX69p4+KtqXCoaO6hp6XoJyrqnRBODEi'), c => c.charCodeAt(0));
let lecteur = null, pret = false, joue = false, rel = { p: 0, t: 0 }, coup = 0;
const ICONE = { listen: $('lire').querySelector('path').getAttribute('d'), pause: 'M7 4h2.6a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM14.4 4H17a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-2.6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z' };
function jouer(v) { joue = v; const k = v ? 'pause' : 'listen'; nommer($('lire'), k); $('lire').querySelector('path').setAttribute('d', ICONE[k]); Sable.demander(); }
function charger() {
  const api = document.createElement('script'); api.src = 'https://w.soundcloud.com/player/api.js';
  api.onload = () => {
    const f = document.createElement('iframe'); f.allow = 'autoplay'; f.title = t('player');
    f.src = 'https://w.soundcloud.com/player/?' + new URLSearchParams({ url: 'https://api.soundcloud.com/tracks/2368987010', color: '#f94725', inverse: true, auto_play: false, hide_related: true, show_comments: false, show_user: true, show_reposts: false, show_teaser: false });
    lecteur = SC.Widget(f); const E = SC.Widget.Events; $('lecteur').append(f);
    lecteur.bind(E.READY, () => pret = true);
    lecteur.bind(E.PLAY, () => { rel.t = performance.now(); jouer(true); });
    lecteur.bind(E.PAUSE, () => jouer(false));
    lecteur.bind(E.FINISH, () => { rel = { p: 0, t: 0 }; Sable.lecture.p = 0; jouer(false); });
    lecteur.bind(E.PLAY_PROGRESS, e => { rel = { p: e.relativePosition, t: performance.now() }; });
  };
  document.head.append(api);
}
// SoundCloud n'est contacté que lorsque la section approche de l'écran.
const proche = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { proche.disconnect(); charger(); } }, { rootMargin: '600px' });
proche.observe($('son'));
Sable.suivis.add(dt => {
  if (!joue) return false;
  const r = $('disque').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return false;
  const l = Sable.lecture, p = rel.p + (performance.now() - rel.t) / DUREE, n = FORME[Math.floor(borne(p, 0, .999) * FORME.length)] / 255;
  l.p = p; if (!sobre.matches) l.tour = (l.tour + dt * .07) % 1;
  // Les moments forts du morceau font onduler le sable autour du disque.
  if (n > .8 && performance.now() - coup > 960) { coup = performance.now(); const g = Sable.galets.find(g => g.prise === $('lire')); if (g) { g.eclat = .5; Sable.onde(...centre(g), .42 * n); } }
  return true;
});
$('disque').addEventListener('click', e => {
  if (vientDeGlisser) return;
  if (!pret) { open(MORCEAU, '_blank', 'noopener'); return; }
  if (e.target.closest('button')) { lecteur.toggle(); return; }
  // Ailleurs sur le disque : on pose le doigt à cet endroit du morceau.
  const r = $('disque').getBoundingClientRect(), R = r.width / 2, d = Math.hypot(e.clientX - r.left - R, e.clientY - r.top - R) / R, c = +$('disque').dataset.disque;
  if (d < 1 && d > c) { const p = borne(1 - (d - c) / (1 - c), 0, .99); lecteur.seekTo(DUREE * p); lecteur.play(); rel = { p, t: performance.now() }; }
});

/* ---------- Ardoise : écrire dans le sable, garder l'image ---------- */
const doigt = matchMedia('(pointer: coarse)');
function armer(v) { cadre.classList.toggle('arme', v); dire($('armer'), v ? 'slate.done' : 'slate.arm'); }
if (doigt.matches) $('armer').hidden = false; else cadre.classList.add('arme');
$('armer').onclick = () => armer(!cadre.classList.contains('arme'));
// Les traits sont retenus par rapport au centre du cadre : si la page change de taille ou de langue, on les regrave.
let mots = [], taille = null, vierge = true;   // vierge : le visiteur n'a encore rien écrit
const place = () => { const r = cadre.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, l: r.width, h: r.height }; };
function graver(x0, y0, x1, y1, r = 21) { const c = taille = place(); mots.push([x0 - c.x, y0 - c.y, x1 - c.x, y1 - c.y, r]); Sable.tracer(x0, y0, x1, y1, r); }
function lisser() { const c = place(); Sable.effacer(c.y - c.h / 2 - 30, c.y + c.h / 2 + 30); mots = []; }
Sable.apres = () => {
  if (!taille) return;
  if (vierge) { mots = []; saluer(true); return; }
  const c = place(), k = Math.min(1, c.l / taille.l, c.h / taille.h); taille = c;
  for (const m of mots) { for (let i = 0; i < 5; i++) m[i] *= k; Sable.tracer(c.x + m[0], c.y + m[1], c.x + m[2], c.y + m[3], m[4]); }
};
// La main est lissée : le trait est une courbe qui passe par le milieu des points reçus.
let milieu = null;
function ecrire(x, y) {
  const a = bout, d = milieu || a, m = { x: (a.x + x) / 2, y: (a.y + y) / 2 }, n = Math.max(1, Math.ceil(Math.hypot(m.x - d.x, m.y - d.y) / 8)); let px = d.x, py = d.y;
  for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, qx = u * u * d.x + 2 * u * t * a.x + t * t * m.x, qy = u * u * d.y + 2 * u * t * a.y + t * t * m.y; graver(px, py, qx, qy); px = qx; py = qy; }
  milieu = m;
}
cadre.addEventListener('pointerdown', e => {
  if (e.button || !e.isPrimary || !Sable.actif || !cadre.classList.contains('arme')) return;
  e.preventDefault(); cadre.setPointerCapture(e.pointerId); if (vierge) { lisser(); vierge = false; }
  const x = e.clientX, y = e.clientY + scrollY; dessine = true; bout = { x, y, t: e.timeStamp, s: scrollY }; graver(x, y, x + .1, y); Son.ouvrir();
});
for (const n of ['pointerup', 'pointercancel']) cadre.addEventListener(n, () => { if (dessine && milieu && bout) graver(milieu.x, milieu.y, bout.x, bout.y); dessine = false; bout = milieu = null; });
$('lisser').onclick = () => { vierge = false; lisser(); };
// Un premier mot, tracé quand l'ardoise arrive à l'écran. Chaque lettre est une suite de traits.
const LETTRES = {
  s: [11, 'M9 2C6-1 0-1 0 3 0 7 9 5 9 9 9 13 3 13 0 10'], a: [13, 'M9 3C6-1 0 0 0 6 0 13 7 13 9 7', 'M9 0V9Q9 12 12 12'], l: [8, 'M2-12V8Q2 12 6 12'],
  u: [13, 'M0 0V7C0 13.5 9 13.5 9 6', 'M9 0V9Q9 12 12 12'], t: [10, 'M4-8V8Q4 12 9 12', 'M0 0H8'], h: [12, 'M0-12V12', 'M0 5C1-1 9-2 9 5V12'], e: [12, 'M0 6H9C9-2 0-2 0 6 0 13 7 14 9 10'], o: [12, 'M4.5 0C-1.5 0-1.5 12 4.5 12 10.5 12 10.5 0 4.5 0'], '!': [6, 'M2-12V5', 'M2 11.9V12']
};
let salut = null;
function saluer(direct) {
  if (salut) Sable.suivis.delete(salut);
  const mot = [...(langue === 'fr' ? 'salut!' : 'hello!')], c = place(), larg = mot.reduce((n, l) => n + LETTRES[l][0], 0), k = Math.min(c.l * (c.l < 600 ? .8 : .62) / larg, c.h * .5 / 24), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  let x = c.x - larg * k / 2; const pts = [];
  for (const l of mot) {
    for (const d of LETTRES[l].slice(1)) { p.setAttribute('d', d); const n = p.getTotalLength(), m = Math.max(1, Math.ceil(n / .8)); for (let i = 0; i <= m; i++) { const q = p.getPointAtLength(n * i / m); pts.push([x + (q.x - q.y * .08) * k, c.y + q.y * k, i === 0]); } }
    x += LETTRES[l][0] * k;
  }
  let i = 1, avance = 0; const pas = () => { if (!pts[i][2]) graver(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], Math.min(21, k * 2.1)); i++; };
  if (direct || sobre.matches) { while (i < pts.length) pas(); return; }
  salut = dt => { avance += dt * 75; while (avance > 1 && i < pts.length && vierge) { pas(); avance--; } if (i < pts.length && vierge) return true; Sable.suivis.delete(salut); return false; };
  Sable.suivis.add(salut); Sable.demander();
}
const vu = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { vu.disconnect(); if (vierge) saluer(); } }, { threshold: .5 });
const fichier = blob => new File([blob], 'mot-dans-le-sable.png', { type: 'image/png' });
const partage = doigt.matches && navigator.canShare?.({ files: [fichier(new Blob(['']))] }); if (partage) dire($('garder'), 'slate.share');
$('garder').onclick = () => Sable.photo(cadre).toBlob(async b => {
  if (partage) { try { await navigator.share({ files: [fichier(b)] }); } catch {} return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mot-dans-le-sable.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}, 'image/png');

/* ---------- Clins d'œil ---------- */
let clics = 0;
$('copy').onclick = () => { clearTimeout(clics); clics = setTimeout(() => { const t = Math.min(innerWidth * .6, 380); Sable.empreinte('👋', innerWidth * (innerWidth < 700 ? .5 : .68), scrollY + innerHeight * .5, t); }, 260); };
$('copy').ondblclick = () => { clearTimeout(clics); eclairer(racine.dataset.lumiere === 'matrice' ? 'jour' : 'matrice'); };

/* ---------- C'est parti ---------- */
// Les galets du nom tombent l'un après l'autre sur leur empreinte. Chacun fait onduler le sable.
function arriver() {
  if (sobre.matches || scrollY > innerHeight * .5) return;
  const nom = Sable.galets.filter(g => g.nom), poses = new Set(); let t = 0;
  const chute = dt => {
    t += dt;
    nom.forEach((g, i) => {
      if (poses.has(g)) return; const u = borne((t - .25 - i * .085) / .4, 0, 1); g.leve = (1 - u * u) * 9; g.eclat = Math.min(0, u * 2.6 - 1);
      if (u === 1) { poses.add(g); g.eclat = .9; Sable.onde(...centre(g), i % 2 ? .22 : .42); }
    });
    if (poses.size < nom.length) return true; Sable.suivis.delete(chute); return false;
  };
  Sable.suivis.add(chute); Sable.demander();
}
ecrireLangue();
const depart = racine.dataset.lumiere === 'nuit' ? 'nuit' : 'jour'; eclairer(depart, true);
let lance = false;
const lancer = () => {
  if (lance) { Sable.mesurer(); mesurerNav(); return; }
  lance = true; if (Sable.demarrer()) { Sable.morceau(FORME); vu.observe(cadre); arriver(); } else racine.classList.add('plat');
  mesurerNav();
};
// On attend la police : les sillons suivent la forme exacte des lettres. Si elle tarde, on commence sans elle.
const attente = setTimeout(lancer, 1500);
document.fonts.load('800 80px Parkinsans').catch(() => {}).then(() => { clearTimeout(attente); lancer(); });
})();
