// Les petits bruits du bureau : touches, jack, bois, eau, et les instruments de la boucle. Tout est synthétisé, aucun fichier audio.
// Rien ne sonne avant un geste du visiteur.
window.Son = (() => {
  'use strict';
  let ctx = null, general, sortie, salle, bruit, vagues = null, bus = null, coupe = false, niveauMer = 0;
  function allumer() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); const comp = ctx.createDynamicsCompressor(); general = ctx.createGain(); general.gain.value = +!coupe; comp.connect(general).connect(ctx.destination);
      sortie = ctx.createGain(); sortie.gain.value = .9; sortie.connect(comp);
      bruit = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = ctx.sampleRate * .9 | 0, r = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const e = r.getChannelData(c); let p = 0; for (let i = 0; i < n; i++) { p += (Math.random() * 2 - 1 - p) * .5; e[i] = p * (1 - i / n) ** 4; } }
      salle = ctx.createConvolver(); salle.buffer = r; const g = ctx.createGain(); g.gain.value = .28; salle.connect(g).connect(comp);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return true;
  }
  const ouvrir = () => !coupe && allumer();
  const enveloppe = (t, v, a, d, vers) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); if (vers) g.connect(vers); else { g.connect(sortie); g.connect(salle); } return g; };
  const ton = (t, f0, f1, v, a, d, type = 'sine', vers, glisse = a + d * .7) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + glisse); o.connect(enveloppe(t, v, a, d, vers)); o.start(t); o.stop(t + a + d + .03); };
  const souffle = (t, f, q, v, a, d, type = 'bandpass', vers) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = bruit; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(enveloppe(t, v, a, d, vers)); s.start(t, Math.random() * 3); s.stop(t + a + d + .03); };
  const quand = f => (...x) => { if (ouvrir()) f(ctx.currentTime + .004, ...x); };
  // La boucle : du sable qu'on secoue en haut, cinq lames de bois au milieu (gamme pentatonique de la mineur), une grosse caisse en bas
  const LAMES = [0, 659.26, 523.25, 440, 329.63, 220];
  function ouvrirBus() { if (!bus) { bus = [-.10, .28, .14, 0, -.14, -.28, 0].map(p => { const g = ctx.createGain(), q = ctx.createStereoPanner?.(); if (q) { q.pan.value = p; g.connect(q); } const s = q || g; s.connect(sortie); s.connect(salle); return g; }); } return bus; }
  function note(ligne, t = ctx.currentTime + .004) {
    const b = ouvrirBus()[ligne], f = LAMES[ligne];
    if (ligne === 0) souffle(t, 6400, .8, .34, .007, .085, 'highpass', b);
    else if (ligne === 6) { ton(t, 150, 46, .62, .003, .36, 'sine', b, .11); souffle(t, 1900, .8, .10, .001, .014, 'lowpass', b); }
    else { const d = .34 + 80 / f; ton(t, f, f, .20, .002, d, 'sine', b); ton(t, f * 3.93, f * 3.93, .045, .001, .05 + 22 / f, 'sine', b); ton(t, f * 9.4, f * 9.4, .012, .001, .035, 'sine', b); souffle(t, 1500, .8, .07, .001, .013, 'lowpass', b); }
  }
  // Coupe net ce qui est déjà programmé
  function taire() { if (!bus) return; const vieux = bus; bus = null; for (const g of vieux) { g.gain.setTargetAtTime(0, ctx.currentTime, .02); setTimeout(() => g.disconnect(), 400); } }
  function reglerMer(v) {
    niveauMer = v; if (!v && !vagues || !ouvrir()) return;
    if (!vagues) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), h = ctx.createGain(), l = ctx.createOscillator(), a = ctx.createGain(), m = ctx.createOscillator(), b = ctx.createGain();
      s.buffer = bruit; s.loop = true; f.type = 'lowpass'; f.frequency.value = 720; f.Q.value = .3; h.gain.value = .55; l.frequency.value = 1 / 9; a.gain.value = .36; l.connect(a).connect(h.gain); m.frequency.value = 1 / 9; b.gain.value = 420; m.connect(b).connect(f.frequency); g.gain.value = 0;
      s.connect(f).connect(h).connect(g).connect(sortie); s.start(); l.start(); m.start(); vagues = g;
    }
    vagues.gain.setTargetAtTime(v * v * .55, ctx.currentTime, .12);
  }
  return {
    ouvrir, mer: reglerMer, note, taire,
    horloge: () => allumer() ? ctx : null,
    touche: quand((t, lourd = 0) => { const k = .92 + Math.random() * .16; ton(t, 210 * k / (1 + lourd * .35), 92 * k, .34, .002, .07); souffle(t, 1500 * k, .9, .20, .001, .030); souffle(t + .006, 380 * k, 1.1, .22, .002, .055); }),
    relache: quand(t => souffle(t, 2300 + Math.random() * 500, 1.4, .06, .001, .018)),
    branche: quand(t => { souffle(t, 3600, 2.2, .20, .001, .022); souffle(t + .055, 2300, 1.6, .32, .001, .030); ton(t + .058, 150, 48, .55, .002, .16); }),
    debranche: quand(t => { souffle(t, 2700, 1.8, .24, .001, .026); ton(t + .004, 95, 60, .30, .002, .08); }),
    bois: quand((t, f = 260) => { ton(t, f * 1.03, f, .42, .001, .13); ton(t, f * 2.72, f * 2.6, .13, .001, .05); souffle(t, 900, .8, .12, .001, .022); }),
    goutte: quand(t => { const f = 420 + Math.random() * 380; ton(t, f, f * 2.3, .17, .004, .075); ton(t + .05 + Math.random() * .04, f * 1.5, f * 3.2, .07, .003, .05); }),
    get coupe() { return coupe; },
    // Le silence passe par le volume général : l'horloge continue, et la boucle reste en mesure
    couper(v) { coupe = v; if (ctx) { general.gain.setTargetAtTime(+!v, ctx.currentTime, .015); if (!v) ctx.resume().catch(() => {}); } if (!v && niveauMer) reglerMer(niveauMer); }
  };
})();
