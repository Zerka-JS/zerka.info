/* Son : les notes des galets et le souffle du sable.
   Tout est synthétisé ici, aucun fichier audio. Rien ne sonne avant un geste du visiteur. */
window.Son = (() => {
'use strict';
// La mineur pentatonique : quel que soit l'ordre, ça s'accorde.
const GAMME = [110, 130.81, 146.83, 164.81, 196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 783.99, 880];
let ctx = null, sortie, echo, souffle, coupe = false;

function ouvrir() {
  if (coupe) return false;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    sortie = ctx.createGain(); sortie.gain.value = .8; sortie.connect(comp);
    // Réverbération : un bruit qui s'éteint, filtré comme dans une cour.
    const n = ctx.sampleRate * 2.4, imp = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); let p = 0; for (let i = 0; i < n; i++) { p += ((Math.random() * 2 - 1) - p) * (.55 - .4 * i / n); d[i] = p * (1 - i / n) ** 3.2; } }
    echo = ctx.createConvolver(); echo.buffer = imp;
    const retour = ctx.createGain(); retour.gain.value = .5; echo.connect(retour).connect(comp);
    // Sable : un bruit continu, dont le geste ouvre le volume.
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .7;
    const g = ctx.createGain(); g.gain.value = 0; src.connect(f).connect(g).connect(sortie); src.start();
    souffle = { f, g };
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}

// Une pierre frappée : des partiels non harmoniques qui s'éteignent chacun à leur vitesse.
function note(freq, force = 1, pan = 0, dans = 0) {
  if (!ouvrir()) return;
  const t = ctx.currentTime + .005 + dans, p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
  if (p.pan) p.pan.value = Math.max(-.8, Math.min(.8, pan));
  p.connect(sortie); const e = ctx.createGain(); e.gain.value = .55; p.connect(e).connect(echo);
  [[1, .34, 1.5], [2.756, .13, .55], [5.404, .05, .22], [8.933, .02, .09]].forEach(([r, v, d]) => {
    if (freq * r > 15000) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), duree = d * Math.min(1.5, Math.max(.6, 300 / freq));
    o.frequency.setValueAtTime(freq * r * 1.004, t); o.frequency.exponentialRampToValueAtTime(freq * r, t + .04);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * force, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    o.connect(g).connect(p); o.start(t); o.stop(t + duree + .05);
  });
}

return {
  ouvrir, note,
  gamme: i => GAMME[((i % GAMME.length) + GAMME.length) % GAMME.length],
  frotter(v, grave = 0) {
    if (!ctx || coupe || ctx.state !== 'running') return;
    const t = ctx.currentTime, k = Math.min(1, v / 1600);
    souffle.f.frequency.setTargetAtTime((grave ? 700 : 1900) + k * (grave ? 700 : 3200), t, .05);
    souffle.g.gain.cancelScheduledValues(t); souffle.g.gain.setTargetAtTime(k * (grave ? .16 : .085), t, .03); souffle.g.gain.setTargetAtTime(0, t + .07, .09);
  },
  get coupe() { return coupe; },
  couper(v) { coupe = v; if (ctx) v ? ctx.suspend() : ctx.resume(); }
};
})();
