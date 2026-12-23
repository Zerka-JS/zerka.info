/* Sable : le sol de la page.

   La page reste un document HTML normal. Ce moteur peint ce qu'il y a dessous :
   1. il relève dans le HTML la place des textes, des images et des galets ;
   2. il calcule, pour chaque point du sol, la distance à l'objet le plus proche ;
   3. un shader en tire des sillons de sable, éclairés par un soleil rasant.

   Rien ne tourne quand rien ne bouge. Sans WebGL2, la page garde ses aplats CSS. */
window.Sable = (() => {
'use strict';

const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement;
const sobre = matchMedia('(prefers-reduced-motion: reduce)');
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const mele = (a, b, t) => a + (b - a) * t;
const doux = t => t * t * (3 - 2 * t);

/* ---------- Pigments : ombre, corps, lumière ---------- */
const PIGMENTS = {
  outremer:  ['#0a0c5e', '#1f2ee6', '#7f97ff'],
  rose:      ['#b23a68', '#f39dbd', '#ffe9f0'],
  vermillon: ['#93130b', '#f94725', '#ffa681'],
  soufre:    ['#b08600', '#f6d90f', '#fffaa8'],
  sel:       ['#93a0bd', '#e4e9f2', '#ffffff'],
  noir:      ['#030304', '#17181e', '#6a6f80']
};
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = c => .3 * c[0] + .59 * c[1] + .11 * c[2];
// Au clair de lune, les couleurs baissent et tirent vers le bleu.
const nocturne = (c, i) => c.map((v, k) => mele(v, lum(c) * [.62, .72, 1.25][k], .3) * [.12, .4, .62][i]);
const matrice = (c, i) => [[0, .02, 0], [0, .1, .03], [.1, .95, .35]][i];

/* ---------- État ---------- */
const MAILLE = 4;                       // pas de la grille de distances, en px CSS
const MARGE = 260;                      // marge de calcul autour d'une zone, en px CSS
let gl, toile, prog = {}, tex = {}, fboTrace, tamponGalets;
let L = 0, H = 0, nx = 0, ny = 0;     // document (px CSS) et grille
let ech = 1, qualite = 1, hCanvas = 0, depassement = 0;
let sections = [], galets = [], disque = null, tampon = null;
let nuit = 0, nuitVisee = 0, mode = 'jour';
let ondes = [], amplitude = 1;
let trace = { l: 0, h: 0, pas: 2, boite: null, reste: 0 };
let zoneLibre = Infinity;               // sous cette ordonnée, les traces ne se referment pas
let lecture = { p: 0, tour: 0 };         // morceau : position et rotation, de 0 à 1
let demande = 0, dernier = 0;
const suivis = new Set();               // fonctions appelées à chaque image

/* ---------- Grille : dessin des objets, puis distances ---------- */
const crayon = () => document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const fixe = crayon(), sol = crayon();
let bruit = null, bruitL = 0;

// Bruit doux, pour que les sillons ne soient pas tirés à la règle.
const HASARDS = new Float32Array(65536); for (let i = 0, n = 7; i < 65536; i++) { n = n * 48271 % 2147483647; HASARDS[i] = n / 2147483647 - .5; }
function relief(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = doux(x - i), v = doux(y - j), g = i & 255, d = i + 1 & 255, h = (j & 255) << 8, b = (j + 1 & 255) << 8;
  return mele(mele(HASARDS[h | g], HASARDS[h | d], u), mele(HASARDS[b | g], HASARDS[b | d], u), v);
}

// Deux formes. Les traits des lettres : une épine courbe, épaisse, un peu ventrue.
// Les grands galets : une superellipse légèrement de travers, comme une pierre de go.
const IRREG = .022, CARRURE = 2.35;
function ellipse(g, x, y) {              // 0 au centre, 1 au bord
  const c = Math.cos(g.angle), s = Math.sin(g.angle), u = (x * c + y * s) / g.A, v = (y * c - x * s) / g.B;
  return (Math.abs(u * (1 + g.bu * v)) ** CARRURE + Math.abs(v * (1 + g.bv * u)) ** CARRURE) ** (1 / CARRURE);
}
function contour(g) {
  if (g.A) {
    const pts = [], cx = g.x1 + g.dx, cy = g.y1 + g.dy;
    for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); let k = 1 / ellipse(g, c, s); for (let j = 0; j < 4; j++) k /= ellipse(g, c * k, s * k); pts.push(cx + c * k, cy + s * k); }
    return pts;
  }
  const { r0, r1, graine } = g, [x0, y0, x1, y1, x2, y2] = epine(g), pts = [], N = 20;
  const cote = (t, ax, ay) => {
    const u = 1 - t, x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
    const r = mele(r0, r1, t) * (1 + g.ventre * (4 * t * u - .55)) * (1 + IRREG * Math.sin(2 * Math.atan2(ay, ax) + graine));
    pts.push(x + ax * r, y + ay * r);
  };
  const sens = t => {
    const dx = 2 * (1 - t) * (x1 - x0) + 2 * t * (x2 - x1), dy = 2 * (1 - t) * (y1 - y0) + 2 * t * (y2 - y1), l = Math.hypot(dx, dy);
    return l < 1e-4 ? [0, 1] : [dx / l, dy / l];
  };
  for (let i = 0; i <= N; i++) { const [a, b] = sens(i / N); cote(i / N, -b, a); }
  let [a, b] = sens(1);
  for (let i = 1; i < N; i++) { const h = Math.PI * i / N, c = Math.cos(h), s = Math.sin(h); cote(1, -b * c + a * s, a * c + b * s); }
  for (let i = N; i >= 0; i--) { [a, b] = sens(i / N); cote(i / N, b, -a); }
  [a, b] = sens(0);
  for (let i = 1; i < N; i++) { const h = Math.PI * i / N, c = Math.cos(h), s = Math.sin(h); cote(0, b * c - a * s, -a * c - b * s); }
  return pts;
}
const epine = g => [g.x0 + g.dx, g.y0 + g.dy, g.x1 + g.dx, g.y1 + g.dy, g.x2 + g.dx, g.y2 + g.dy];

function polygone(c, pts) {
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) i ? c.lineTo(pts[i], pts[i + 1]) : c.moveTo(pts[0], pts[1]);
  c.closePath(); c.fill();
}
// Rouge : il y a un objet. Vert : sa hauteur. Bleu : un creux.
const teinte = (haut, creux = 0) => `rgb(255,${Math.round(haut * 4)},${creux ? 255 : 0})`;

// Rectangles de chaque ligne d'un texte, pour que le sable épouse le paragraphe.
function lignes(el) {
  const r = document.createRange(); r.selectNodeContents(el);
  const out = [];
  for (const b of r.getClientRects()) {
    if (b.width < 2) continue;
    const l = out.find(o => Math.abs((o.h + o.b) / 2 - (b.top + b.bottom) / 2) < Math.min(o.b - o.h, b.height) / 2);
    if (l) { l.g = Math.min(l.g, b.left); l.d = Math.max(l.d, b.right); l.h = Math.min(l.h, b.top); l.b = Math.max(l.b, b.bottom); }
    else out.push({ g: b.left, d: b.right, h: b.top, b: b.bottom });
  }
  return out;
}

// Titres géants : les sillons suivent la silhouette des lettres.
function lettres(c, el, sy) {
  const s = getComputedStyle(el), corps = parseFloat(s.fontSize), marche = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange();
  c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = corps * .09;
  const asc = c.measureText('H').fontBoundingBoxAscent || corps * 1.05;
  // Lettre par lettre : la place de chacune vient du navigateur, interlettrage compris.
  for (let n; (n = marche.nextNode());) for (let i = 0; i < n.length; i++) {
    const lettre = n.data[i]; if (!lettre.trim()) continue;
    r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect();
    c.strokeText(lettre, b.left, b.top + sy + asc); c.fillText(lettre, b.left, b.top + sy + asc);
  }
}

function peindreFixe() {
  const c = fixe, sy = scrollY;
  c.canvas.width = nx; c.canvas.height = ny;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, nx, ny);
  c.setTransform(1 / MAILLE, 0, 0, 1 / MAILLE, 0, 0);
  c.fillStyle = c.strokeStyle = teinte(0);
  for (const el of $$('[data-texte]')) for (const l of lignes(el)) {
    c.beginPath(); c.roundRect(l.g - 16, l.h + sy - 3, l.d - l.g + 32, l.b - l.h + 6, 14); c.fill();
  }
  for (const el of $$('[data-calme]')) {
    const b = el.getBoundingClientRect(), m = +el.dataset.calme || 0;
    c.beginPath(); c.roundRect(b.left - m, b.top + sy - m, b.width + 2 * m, b.height + 2 * m, Math.min(28 + m, b.height / 2 + m)); c.fill();
  }
  for (const el of $$('[data-geant]')) lettres(c, el, sy);
  for (const el of $$('[data-creux]')) {
    const b = el.getBoundingClientRect(); c.fillStyle = teinte(0, 1);
    c.beginPath(); c.ellipse(b.left + b.width / 2, b.top + sy + b.height / 2, b.width / 2, b.height / 2, -.2, 0, 7); c.fill();
  }
  for (const el of $$('[data-dalle]')) {   // plaques posées sur le sable (captures d'écran)
    const b = el.getBoundingClientRect(), a = (+el.dataset.angle || 0) * Math.PI / 180, w = el.offsetWidth, h = el.offsetHeight;
    c.save(); c.translate(b.left + b.width / 2, b.top + sy + b.height / 2); c.rotate(a);
    c.fillStyle = teinte(+el.dataset.dalle || 14);
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0); c.fill(); c.restore();
  }
  c.fillStyle = teinte(0);
  if (disque) { c.beginPath(); c.arc(disque.x, disque.y, disque.r, 0, 7); c.fill(); }
}

// Transformée de distance exacte en une dimension (Felzenszwalb et Huttenlocher).
const INF = 1e12;
let f, v, z;
function passe(g, o, pas, n) {
  v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = g[o];
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    f[q] = g[o + q * pas];
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[o + q * pas] = f[r] + (q - r) * (q - r); }
}
let mem = {};
const plan = (nom, n) => (mem[nom] && mem[nom].length >= n) ? mem[nom] : (mem[nom] = new Float32Array(n));
function flou(a, b, w, h, r) {            // moyenne glissante dans les deux sens ; le résultat va dans b
  const t = plan('t', w * h), k = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    const o = y * w; let s = 0;
    for (let i = -r; i <= r; i++) s += a[o + Math.min(w - 1, Math.max(0, i))];
    for (let x = 0; x < w; x++) { t[o + x] = s * k; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let i = -r; i <= r; i++) s += t[Math.min(h - 1, Math.max(0, i)) * w + x];
    for (let y = 0; y < h; y++) { b[y * w + x] = s * k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; }
  }
}

// Recalcule le sol entre deux ordonnées du document et l'envoie à la carte graphique.
function calculer(haut = 0, bas = H) {
  const a = Math.max(0, Math.floor(haut / MAILLE)), b = Math.min(ny, Math.ceil(bas / MAILLE)), m = Math.ceil(MARGE / MAILLE);
  const j0 = Math.max(0, a - m), j1 = Math.min(ny, b + m), w = nx, h = j1 - j0, n = w * h;
  if (b <= a) return;
  sol.setTransform(1, 0, 0, 1, 0, 0); sol.globalCompositeOperation = 'copy';
  sol.drawImage(fixe.canvas, 0, j0, w, h, 0, 0, w, h);
  sol.globalCompositeOperation = 'lighten'; sol.setTransform(1 / MAILLE, 0, 0, 1 / MAILLE, 0, -j0);
  for (const g of galets) if (g.bas + g.dy > j0 * MAILLE && g.haut + g.dy < j1 * MAILLE) { sol.fillStyle = teinte(g.epais * (1 + g.leve * .7)); polygone(sol, contour(g)); }
  if (tampon) { sol.globalCompositeOperation = 'source-over'; sol.drawImage(tampon.image, tampon.x - tampon.t / 2, tampon.y - tampon.t / 2, tampon.t, tampon.t); }
  const px = sol.getImageData(0, 0, w, h).data;

  const d = plan('d', n), ep = plan('ep', n), ha = plan('ha', n), cr = plan('cr', n);
  for (let i = 0, k = 0; i < n; i++, k += 4) {
    const c = px[k] / 255; d[i] = c === 0 ? INF : c >= 1 ? 0 : (c < .5 ? (.5 - c) * (.5 - c) : 0);
    ep[i] = px[k + 1] / 4; cr[i] = px[k + 2] / 255;
  }
  for (let x = 0; x < w; x++) passe(d, x, w, h);
  for (let y = 0; y < h; y++) passe(d, y * w, 1, w);
  for (let i = 0; i < n; i++) d[i] = Math.min(4000, Math.sqrt(d[i]) * MAILLE);
  // Loin des objets, les sillons s'arrondissent comme ceux d'un vrai râteau.
  const d1 = plan('d1', n), d2 = plan('d2', n), d3 = plan('d3', n);
  flou(d, d3, w, h, 3); flou(d3, d1, w, h, 3); flou(d, d3, w, h, 9); flou(d3, d2, w, h, 9);
  flou(ep, d3, w, h, 1); flou(d3, ha, w, h, 5); flou(ha, ha, w, h, 5);
  flou(cr, cr, w, h, 3); flou(cr, cr, w, h, 3);
  const s = new Float32Array((b - a) * w * 4);
  for (let y = a; y < b; y++) for (let x = 0; x < w; x++) {
    const i = (y - j0) * w + x, o = ((y - a) * w + x) * 4, v0 = d[i];
    const p = doux(borne((v0 - 5) / 34, 0, 1)), q = doux(borne((v0 - 50) / 190, 0, 1));
    s[o] = v0 * (1 - p) + p * (d1[i] * (1 - q) + d2[i] * q) + bruit[y * w + x] * Math.min(1, v0 / 30);
    s[o + 1] = d3[i]; s[o + 2] = ha[i]; s[o + 3] = cr[i];
  }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.champ);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, a, w, b - a, gl.RGBA, gl.FLOAT, s);
}

/* ---------- Shaders ---------- */
const HASARD = `#version 300 es
precision highp float; precision highp sampler2D;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
const PLEIN = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const SABLE = HASARD + `
uniform sampler2D uChamp,uTrace,uOnde;
uniform vec2 uDoc,uDocT,uOrigine,uVue;uniform float uEch,uHaut,uAmp,uTemps,uNuit,uLibre;
uniform int uN,uNR,uAvecTrace;
uniform float uBord[8],uLam[8],uFront[8];uniform vec3 uPig[24],uPigJoue[6],uL;
uniform vec4 uRond[6],uDisque;uniform vec2 uLecture;
out vec4 sortie;
float gLam,gFront,gDep,gBoost;bool gDisque;

float profil(float x){float t=abs(fract(x)-.5)*2.;return mix(.5-.5*cos(t*3.14159),t*t,.35);}

// Le morceau gravé : une spirale dont la profondeur suit la forme d'onde.
const float PAS=10.;
vec2 sillon(vec2 p){                       // x : phase dans le sillon, y : position dans le morceau
  vec2 q=p-uDisque.xy;float r=length(q),a=fract(atan(q.y,q.x)/6.2831853+.5-uLecture.y);
  float tours=(uDisque.z-uDisque.w-16.)/PAS,u=(uDisque.z-7.-r)/PAS-a;
  return vec2(u,(floor(u)+a)/tours);
}
float hDisque(vec2 p){
  float r=length(p-uDisque.xy);vec2 s=sillon(p);
  float on=texture(uOnde,vec2(clamp(s.y,0.,1.),.5)).r;
  float bord=smoothstep(uDisque.z-2.,uDisque.z-9.,r)*smoothstep(uDisque.w+2.,uDisque.w+12.,r);
  return bord*(.7+5.2*on*on*on)*profil(s.x)+bord*1.5;
}
float hDoigt(float q){return gLam*(-.40*exp(-pow(q/.34,2.))+.24*exp(-pow((q-.66)/.17,2.)));}
float hTrace(float q,float h,float calme){
  float x=q*3.2,m=smoothstep(1.,.8,q);     // trois dents
  float r=(.5-.5*cos(x*6.2831853))*gLam*.30*smoothstep(3.2,2.,x)*calme;
  return mix(h,r,m);
}
float hSable(vec2 p,vec4 c){                // c : le champ au point p, lu une seule fois
  if(gDisque)return hDisque(p);
  float d=c.r;
  float a=smoothstep(gLam*.05,gLam*.55,d)*uAmp*smoothstep(gFront,gFront-90.,d);
  a*=1.+gBoost*.9;
  float h=a*gLam*.31*profil((d-gDep)/gLam);
  if(uAvecTrace>0){float q=texture(uTrace,p/uDocT).r;if(q<.995)h=p.y>uLibre?hDoigt(q):hTrace(q,h,mix(.3,1.,smoothstep(2.,14.,d)));}
  return h-c.a*26.;
}
float hSable(vec2 p){return hSable(p,texture(uChamp,p/uDoc));}
float haut(vec2 p){vec4 c=texture(uChamp,p/uDoc);float h=hSable(p,c);return c.g>.05?max(h,c.g):h;}

void main(){
  vec2 fc=vec2(gl_FragCoord.x,uHaut-gl_FragCoord.y),p=uOrigine+fc/uEch;
  vec2 doc=floor(uOrigine*uEch+.5)+floor(fc);
  // section : longueur d'onde, front, et pigments dont les grains se mélangent
  float gs=max(1.,floor(uEch*.75+.5));vec2 gc=floor(doc/gs);float hz=h1(gc+17.);
  int k=0;gLam=uLam[0];gFront=uFront[0];
  float yy=p.y+(vn(vec2(p.x/170.,3.))-.5)*70.+(vn(p/26.)-.5)*34.+(hz-.5)*(hz-.5)*sign(hz-.5)*260.;
  for(int i=0;i<uN-1;i++){
    float t=smoothstep(uBord[i]-130.,uBord[i]+130.,p.y);
    gLam=mix(gLam,uLam[i+1],t);gFront=mix(gFront,uFront[i+1],step(uBord[i],p.y));
    if(yy>uBord[i])k=i+1;
  }
  gDep=0.;gBoost=0.;vec2 pente=vec2(0);     // ondes : elles poussent les sillons et soulèvent une crête ronde
  for(int i=0;i<uNR;i++){
    vec2 q=p-uRond[i].xy;float l=length(q),dd=l-uRond[i].z,e=exp(-dd*dd/3400.)*uRond[i].w;
    gDep+=e*gLam*.6;gBoost+=e;pente+=q/max(l,1.)*e*gLam*.66*(-dd/1700.*cos(dd*.095)-.095*sin(dd*.095));
  }
  float rd=length(p-uDisque.xy);gDisque=uDisque.z>0.&&rd<uDisque.z-1.;
  vec3 pa=uPig[k*3],pb=uPig[k*3+1],pc=uPig[k*3+2];
  if(gDisque){vec2 s=sillon(p);int j=uLecture.x>0.&&s.y+(hz-.5)*.012<uLecture.x&&rd>uDisque.w?3:0;if(rd<uDisque.z-4.+hz*3.){pa=uPigJoue[j];pb=uPigJoue[j+1];pc=uPigJoue[j+2];}}

  vec4 c=texture(uChamp,p/uDoc);
  vec2 dir=normalize(uL.xy);float tanE=uL.z/length(uL.xy);
  float h0=hSable(p,c),gris=h1(doc+.5),om=0.;
  for(int i=0;i<13;i++){float s=(float(i)+gris)/13.;s=s*s*96.+.7;om=max(om,smoothstep(0.,1.2+s*.09,haut(p+dir*s)-h0-s*tanE));}
  const float e=.75;
  vec3 n=vec3(vec2(h0-hSable(p+vec2(e,0)),h0-hSable(p+vec2(0,e)))-pente*e,e);
  vec2 g=h2(gc+floor(uTemps*20.)*step(.02,gBoost)*7.)-.5,g2=h2(floor(doc/max(2.,uEch*1.7))+71.)-.5;
  n=normalize(normalize(n)+vec3(g*.46+g2*.28,0.));
  float dif=max(0.,dot(n,uL));
  float ao=mix(.80,1.,clamp(h0/(gLam*.31),0.,1.))*(1.-.42*smoothstep(0.,16.,c.b))*(1.-.10*c.a);
  ao*=1.-.40*smoothstep(0.,-.34*gLam,h0+c.a*26.);   // le fond d'un trait de doigt reste lisible sous tous les angles
  vec2 vue=(p-uVue)/uDoc.x;
  float lum=(.215+.98*dif*(1.-om*.88))*ao+(h1(gc+9.)-.5)*.058;
  lum*=1.+.16*dot(vue,dir);
  vec3 s=mix(mix(pa,pb,smoothstep(.06,.56,lum)),pc,smoothstep(.64,1.16,lum));
  s+=step(.9972,h1(gc+3.7))*smoothstep(.4,1.,dif)*(1.-om)*mix(.32,.5,uNuit)*pc;
  sortie=vec4(s,1.);
}`;

const V_GALET = `#version 300 es
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 d;
uniform vec2 uOrigine,uTaille;out vec2 p;flat out vec4 va,vb,vc,vd;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);float r=max(b.z,b.w)*1.1+3.;
vec2 lo=min(min(a.xy,a.zw),b.xy)-r,hi=max(max(a.xy,a.zw),b.xy)+r;
if(d.w>.5){vec2 m=vec2(max(a.z,a.w)*.12+4.)+a.zw*1.12;lo=a.xy-m;hi=a.xy+m;}p=mix(lo,hi,q);va=a;vb=b;vc=c;vd=d;
vec2 e=(p-uOrigine)/uTaille;gl_Position=vec4(e.x*2.-1.,1.-e.y*2.,0,1);}`;

const F_GALET = HASARD + `
in vec2 p;flat in vec4 va,vb,vc,vd;        // vc : graine, ton (0 noir, 1 blanc), galbe, éclat
uniform vec3 uL,uPig[24];uniform float uEch,uIrr,uNuit,uBord[8];uniform int uN;out vec4 sortie;
vec3 proche(vec2 pos,vec2 A,vec2 B,vec2 C){ // point de l'épine le plus proche, et sa position (d'après I. Quilez)
  vec2 a=B-A,b=A-2.*B+C,c=a*2.,d=A-pos;float bb=dot(b,b),t;
  if(bb<1.){vec2 ba=C-A;t=clamp(dot(pos-A,ba)/max(dot(ba,ba),1e-4),0.,1.);}
  else{float kk=1./bb,kx=kk*dot(a,b),ky=kk*(2.*dot(a,a)+dot(d,b))/3.,kz=kk*dot(d,a),q=kx*(2.*kx*kx-3.*ky)+kz,m=ky-kx*kx,m3=m*m*m,h=q*q+4.*m3;
    if(h>=0.){h=sqrt(h);vec2 x=(vec2(h,-h)-q)/2.,uv=sign(x)*pow(abs(x),vec2(1./3.));t=clamp(uv.x+uv.y-kx,0.,1.);}
    else{float z=sqrt(-m),v=acos(q/(m*z*2.))/3.,co=cos(v),si=sin(v)*1.732050808;vec2 ts=clamp(vec2(co+co,-si-co)*z-kx,0.,1.);
      vec2 q1=d+(c+b*ts.x)*ts.x,q2=d+(c+b*ts.y)*ts.y;t=dot(q1,q1)<dot(q2,q2)?ts.x:ts.y;}}
  return vec3(A+(c+b*t)*t,t);
}
float ellipse(vec2 q){float c=cos(vd.x),s=sin(vd.x);vec2 w=vec2(q.x*c+q.y*s,q.y*c-q.x*s)/va.zw;w*=1.+vd.yz*w.yx;return pow(pow(abs(w.x),2.35)+pow(abs(w.y),2.35),1./2.35);}
void main(){
  float u,bord,cy;vec2 g;                  // u : 0 au centre, 1 au bord ; g : sa pente
  if(vd.w>.5){
    vec2 q=p-va.xy;const float e=.6;u=ellipse(q);cy=va.y;
    g=vec2(ellipse(q+vec2(e,0))-ellipse(q-vec2(e,0)),ellipse(q+vec2(0,e))-ellipse(q-vec2(0,e)))/(2.*e);
    bord=clamp((1.-u)/max(length(g),1e-4)*uEch+.5,0.,1.);g*=min(va.z,va.w);
  }else{
    vec3 q=proche(p,va.xy,va.zw,vb.xy);vec2 dv=p-q.xy;float l=length(dv);g=l>1e-3?dv/l:vec2(0);cy=q.y;
    float r=mix(vb.z,vb.w,q.z)*(1.+vd.x*(4.*q.z*(1.-q.z)-.55))*(1.+uIrr*sin(2.*atan(g.y,g.x)+vc.x));
    bord=clamp((r-l)*uEch+.5,0.,1.);u=l/r;
  }
  if(bord<=0.)discard;
  u=min(u,.9995);float k=vc.z,dz=-pow(u,k-1.)*pow(max(1.-pow(u,k),1e-4),1./k-1.);
  vec3 n=normalize(vec3(-g*dz*.8,1.));
  vec2 m=vec2(vn(p/44.+vc.x*9.),vn(p/44.+vc.x*9.+40.))-.5;n=normalize(n+vec3(m*.08,0.));
  int s=0;for(int i=0;i<uN-1;i++)if(cy>uBord[i])s=i+1;
  vec3 pb=uPig[s*3+1],pc=uPig[s*3+2];
  float nl=dot(n,uL),jour=clamp((nl+.22)/1.22,0.,1.),fuite=pow(1.-n.z,1.5);
  float nuance=vn(p/52.+vc.x*7.)-.5;
  vec3 base=mix(vec3(.080,.084,.104),vec3(.965,.965,.975),vc.y)*(1.+nuance*mix(.35,.035,vc.y));
  vec3 col=base*(mix(vec3(.62,.66,.80),vec3(.40,.43,.58),vc.y)*(.62+.38*n.z)+jour*mix(2.1,.80,vc.y));
  col=mix(col,mix(pb,pc,.2)*mix(.45,.95,vc.y),fuite*mix(.34,.55,vc.y)*(1.-jour*.8));
  vec3 mi=normalize(uL+vec3(0,0,1));float sp=max(dot(n,mi),0.);
  col+=pow(sp,120.)*mix(.42,.30,vc.y)+pow(sp,11.)*mix(.10,.035,vc.y);
  col+=(h1(floor(p*uEch))-.5)*.016;
  col*=mix(.66,1.,smoothstep(1.,.88,u)*.5+.5);
  col=mix(col,col*vec3(.40,.46,.70),uNuit*mix(.55,.9,vc.y));
  col+=max(vc.w,0.)*mix(vec3(.10),pc*.10,.5);
  sortie=vec4(min(col,1.),1.)*bord*clamp(1.+vc.w,0.,1.);   // éclat négatif : galet encore transparent
}`;

const TRAIT = `#version 300 es
precision highp float;uniform vec4 uSeg;uniform vec3 uT;out float d;
void main(){vec2 p=gl_FragCoord.xy*uT.x,a=p-uSeg.xy,b=uSeg.zw-uSeg.xy;float t=clamp(dot(a,b)/max(dot(b,b),1e-4),0.,1.);d=min(1.,length(a-b*t)/uT.y);}`;
const UNI = `#version 300 es
precision highp float;uniform float uV;out float d;void main(){d=uV;}`;

function programme(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x));
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
  return { p, u };
}
function texture(unite, filtre) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(gl.TEXTURE_2D, t);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filtre);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  return t;
}
function preparer() {
  prog.sable = programme(PLEIN, SABLE); prog.galet = programme(V_GALET, F_GALET);
  prog.trait = programme(PLEIN, TRAIT); prog.uni = programme(PLEIN, UNI);
  tex.champ = texture(0, gl.LINEAR); tex.trace = texture(1, gl.LINEAR); tex.onde = texture(2, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([90]));
  fboTrace = gl.createFramebuffer();
  tamponGalets = { vao: gl.createVertexArray(), buf: gl.createBuffer(), n: 0 };
  gl.bindVertexArray(tamponGalets.vao); gl.bindBuffer(gl.ARRAY_BUFFER, tamponGalets.buf);
  for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i, 1); }
  gl.bindVertexArray(null);
}

/* ---------- Mesure de la page ---------- */
let numero = 0;
function relever() {
  const cadre = toile.parentElement, sy = scrollY;
  L = racine.clientWidth; H = cadre.offsetHeight;
  nx = Math.ceil(L / MAILLE); ny = Math.ceil(H / MAILLE);
  const petit = L < 700;
  sections = $$('[data-pigment]').map((el, i) => {
    const b = el.getBoundingClientRect(), a = sections[i];
    return { el, haut: b.top + sy, bas: b.bottom + sy, pig: el.dataset.pigment, lam: +el.dataset.onde * (petit ? .74 : 1), front: a ? a.front : sobre.matches ? 1e4 : 0, vu: a ? a.vu : sobre.matches };
  });
  const anciens = new Map(galets.map(g => [g.cle, g]));
  galets = []; numero = 0;
  const poser = (o, el, prise) => {
    const g = { dx: 0, dy: 0, vx: 0, vy: 0, leve: 0, eclat: 0, tenu: false, graine: numero * 2.399 + 1, plat: 2.7, ventre: 0, A: 0, B: 0, angle: 0, bu: 0, bv: 0, epais: 26, ton: 1, el, prise, cle: numero++, ...o };
    g.haut = Math.min(g.y0, g.y1, g.y2) - Math.max(g.r0, g.r1); g.bas = Math.max(g.y0, g.y1, g.y2) + Math.max(g.r0, g.r1);
    g.gauche = Math.min(g.x0, g.x1, g.x2) - Math.max(g.r0, g.r1); g.droite = Math.max(g.x0, g.x1, g.x2) + Math.max(g.r0, g.r1);
    g.taille = Math.hypot(g.x2 - g.x0, g.y2 - g.y0) + 2 * g.r0;
    g.section = sections.findIndex(s => g.haut < s.bas);
    galets.push(g);
  };
  // Les lettres du nom : chaque trait du SVG devient un galet.
  for (const p of $$('.nom path')) {
    const [x0, y0, x1, y1, x2, y2] = p.getAttribute('d').match(/-?[\d.]+/g).map(Number), m = p.ownerSVGElement.getScreenCTM(), r = +p.getAttribute('stroke-width') / 2 * m.a;
    const t = (x, y) => [m.a * x + m.e, m.d * y + m.f + sy], [ax, ay] = t(x0, y0), [bx, by] = t(x1, y1), [cx, cy] = t(x2, y2);
    poser({ x0: ax, y0: ay, x1: bx, y1: by, x2: cx, y2: cy, r0: r * 1.01, r1: r * .98, epais: Math.min(32, r * .62), nom: true, k: m.a, ventre: .11 * borne(Math.hypot(cx - ax, cy - ay) / (3.4 * r), 0, 1) }, null, p);
  }
  // Les autres galets prennent la taille de leur boîte HTML.
  for (const el of $$('[data-galet]')) {
    const b = el.getBoundingClientRect(), cy = b.top + sy + b.height / 2 - (el._dy || 0), cx = b.left + b.width / 2 - (el._dx || 0);
    const A = b.width / 2 * 1.05, B = b.height / 2 * 1.05, r = Math.min(A, B), k = Math.max(0, A - r), n = numero, sens = n % 2 ? 1 : -1;
    poser({ x0: cx - k, y0: cy, x1: cx, y1: cy, x2: cx + k, y2: cy, r0: r, r1: r, A, B, angle: sens * (.03 + .05 * Math.min(1, r / 130) * (n % 3)), bu: .13 * sens * Math.min(1, 1.5 * B / A), bv: .11 * (n % 4 < 2 ? 1 : -1) * Math.min(1, 1.5 * B / A), epais: Math.min(30, 10 + r * .16), ton: el.dataset.galet === 'noir' ? 0 : 1, plat: 3.1 }, el, el);
  }
  for (const g of galets) { const a = anciens.get(g.cle); if (a && Math.abs(a.x0 - g.x0) < 1 && Math.abs(a.y0 - g.y0) < 1) { g.dx = a.dx; g.dy = a.dy; } }
  const dq = document.querySelector('[data-disque]');
  if (dq) { const b = dq.getBoundingClientRect(), r = b.width / 2; disque = { x: b.left + r, y: b.top + sy + r, r, c: r * +dq.dataset.disque }; }
  const lib = document.querySelector('[data-libre]'); zoneLibre = lib ? lib.getBoundingClientRect().top + sy : Infinity;
}

function mesurer() {
  relever();
  if (bruitL !== nx || bruit.length < nx * ny) {
    bruit = new Float32Array(nx * ny); bruitL = nx;
    for (let y = 0, i = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) bruit[i] = relief(x / 30, y / 30) * 7 + relief(x / 8, y / 8) * 1.8;
  }
  const m = Math.max(nx, ny) + 1; f = new Float64Array(m); z = new Float64Array(m + 1); v = new Uint16Array(m);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.champ);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, nx, ny, 0, gl.RGBA, gl.FLOAT, null);
  sol.canvas.width = nx; sol.canvas.height = ny;
  peindreFixe(); calculer();
  // Mémoire des traces de râteau, à demi-résolution.
  trace.pas = Math.max(2, H / Math.min(8000, gl.getParameter(gl.MAX_TEXTURE_SIZE)));
  trace.l = Math.ceil(L / trace.pas); trace.h = Math.ceil(H / trace.pas); trace.boite = null; trace.reste = 0;
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.trace);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, trace.l, trace.h, 0, gl.RED, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fboTrace); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.trace, 0);
  gl.clearColor(1, 1, 1, 1); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  dimensionner(); fonds(); dessiner(); API.apres?.();
}
function dimensionner() {
  const vh = innerHeight, max = L < 700 ? 1.75 : 1.5;
  ech = Math.min(devicePixelRatio || 1, max) * qualite;
  const force = new URLSearchParams(location.search).get('finesse'); if (force) ech = +force;
  depassement = Math.round(vh * .14); hCanvas = Math.min(H, vh + 2 * depassement);
  ech = Math.min(ech, Math.sqrt(5.5e6 / (L * hCanvas)));   // très grands écrans : 5,5 millions de points suffisent
  toile.width = Math.round(L * ech); toile.height = Math.round(hCanvas * ech);
  toile.style.width = L + 'px'; toile.style.height = hCanvas + 'px';
}
// Aplats derrière le canvas : ils se voient si le défilement va plus vite que le rendu.
function fonds() {
  const c = sections.map((s, i) => { const p = pigment(s.pig)[1].map(v => Math.round(v * 235)); return `rgb(${p}) ${s.haut}px ${s.bas}px`; });
  toile.parentElement.style.background = `linear-gradient(${c})`;
}

/* ---------- Lumière ---------- */
function pigment(nom) {
  const c = PIGMENTS[nom].map(rvb);
  if (mode === 'matrice') return c.map(matrice);
  return c.map((v, i) => { const n = nocturne(v, i); return v.map((x, k) => mele(x, n[k], nuit)); });
}
function soleil(sy) {
  const p = borne(sy / Math.max(1, H - innerHeight), 0, 1);             // le jour avance avec la page
  const az = mele(mele(-152, -28, p), mele(-40, -140, p), doux(nuit)) * Math.PI / 180;
  const el = mele(27 + 13 * Math.sin(Math.PI * p), 24, nuit) * Math.PI / 180;
  return [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
}

/* ---------- Dessin ---------- */
function peindre(origine, larg, hautCss, e, lpx, hpx, ox = 0) {
  const l = soleil(scrollY), pig = sections.flatMap(s => pigment(s.pig).flat()), bords = sections.map(s => s.bas);
  while (pig.length < 72) pig.push(0); while (bords.length < 8) bords.push(1e9);
  gl.viewport(0, 0, lpx, hpx); gl.disable(gl.BLEND);
  let { p, u } = prog.sable; gl.useProgram(p);
  gl.uniform1i(u.uChamp, 0); gl.uniform1i(u.uTrace, 1); gl.uniform1i(u.uOnde, 2);
  gl.uniform2f(u.uDoc, nx * MAILLE, ny * MAILLE); gl.uniform2f(u.uDocT, trace.l * trace.pas, trace.h * trace.pas); gl.uniform2f(u.uOrigine, ox, origine); gl.uniform2f(u.uVue, L / 2, scrollY + innerHeight / 2);
  gl.uniform1f(u.uEch, e); gl.uniform1f(u.uHaut, hpx); gl.uniform1f(u.uAmp, amplitude); gl.uniform1f(u.uTemps, performance.now() / 1000 % 100); gl.uniform1f(u.uNuit, nuit); gl.uniform1f(u.uLibre, Math.min(zoneLibre, 1e9));
  gl.uniform1i(u.uN, sections.length); gl.uniform1i(u.uAvecTrace, trace.boite || origine + hautCss > zoneLibre - 100 ? 1 : 0);
  gl.uniform1fv(u.uBord, bords); gl.uniform1fv(u.uLam, pad(sections.map(s => s.lam))); gl.uniform1fv(u.uFront, pad(sections.map(s => s.front)));
  gl.uniform3fv(u.uPig, pig); gl.uniform3fv(u.uPigJoue, [...pigment('vermillon'), ...pigment('soufre')].flat()); gl.uniform3fv(u.uL, l);
  const r = ondes.slice(-6).map(o => [o.x, o.y, o.r, o.f]).flat(); gl.uniform1i(u.uNR, r.length / 4); if (r.length) gl.uniform4fv(u.uRond, r);
  gl.uniform4f(u.uDisque, disque ? disque.x : 0, disque ? disque.y : 0, disque ? disque.r : 0, disque ? disque.c : 0);
  gl.uniform2f(u.uLecture, lecture.p, lecture.tour);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  const vus = galets.filter(g => g.bas + g.dy > origine - 60 && g.haut + g.dy < origine + hautCss + 60);
  if (!vus.length) return;
  vus.sort((a, b) => a.leve - b.leve);
  const d = new Float32Array(vus.length * 16);
  vus.forEach((g, i) => {
    const k = 1 + g.leve * .05, forme = g.A ? [g.x1 + g.dx, g.y1 + g.dy, g.A * k, g.B * k, 0, 0, 0, 0] : [...epine(g), g.r0 * k, g.r1 * k];
    d.set([...forme, g.graine, g.ton, g.plat, g.eclat, g.A ? g.angle : g.ventre, g.bu, g.bv, g.A ? 1 : 0], i * 16);
  });
  ({ p, u } = prog.galet); gl.useProgram(p);
  gl.uniform2f(u.uOrigine, ox, origine); gl.uniform2f(u.uTaille, larg, hautCss); gl.uniform3fv(u.uL, l); gl.uniform3fv(u.uPig, pig);
  gl.uniform1f(u.uEch, e); gl.uniform1f(u.uIrr, IRREG); gl.uniform1f(u.uNuit, nuit); gl.uniform1fv(u.uBord, bords); gl.uniform1i(u.uN, sections.length);
  gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindVertexArray(tamponGalets.vao); gl.bindBuffer(gl.ARRAY_BUFFER, tamponGalets.buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, vus.length); gl.bindVertexArray(null);
}
const pad = a => { while (a.length < 8) a.push(a[a.length - 1] || 0); return a; };
function dessiner() {
  const y = borne(Math.round((scrollY - depassement) * ech) / ech, 0, Math.max(0, H - hCanvas));
  toile.style.transform = `translate3d(0,${y}px,0)`;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  peindre(y, toile.width / ech, toile.height / ech, ech, toile.width, toile.height);
}

/* ---------- Râteau ---------- */
function tracer(x0, y0, x1, y1, rayon) {
  if (!gl) return;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fboTrace); gl.viewport(0, 0, trace.l, trace.h);
  const { p, u } = prog.trait, k = trace.pas, m = rayon + 4;
  const bx = [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m].map(v => v / k);
  gl.useProgram(p); gl.uniform4f(u.uSeg, x0, y0, x1, y1); gl.uniform3f(u.uT, k, rayon, 0);
  gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(bx[0]), Math.floor(bx[1]), Math.ceil(bx[2] - bx[0]) + 1, Math.ceil(bx[3] - bx[1]) + 1);
  gl.enable(gl.BLEND); gl.blendEquation(gl.MIN); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.SCISSOR_TEST); gl.blendEquation(gl.FUNC_ADD); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (Math.min(y0, y1) - m < zoneLibre) {
    const b = trace.boite || [1e9, 1e9, -1e9, -1e9];
    trace.boite = [Math.min(b[0], bx[0]), Math.min(b[1], bx[1]), Math.max(b[2], bx[2]), Math.max(b[3], bx[3])]; trace.reste = 256;
  }
  demander();
}
let retard = 0;
function refermer(dt) {                    // le sable retombe : la distance au trait grandit partout
  if (!trace.boite) return false;
  retard += dt * 62; const pas = Math.floor(retard); if (!pas) return true; retard -= pas;
  const b = trace.boite, bas = Math.min(b[3], zoneLibre / trace.pas), { p, u } = prog.uni;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fboTrace); gl.viewport(0, 0, trace.l, trace.h); gl.useProgram(p); gl.uniform1f(u.uV, pas / 255);
  gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(b[0]), Math.floor(b[1]), Math.ceil(b[2] - b[0]) + 1, Math.max(0, Math.ceil(bas - b[1])));
  gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  trace.reste -= pas; if (trace.reste <= 0) trace.boite = null;
  return true;
}
function effacer(haut, bas) {
  if (!gl) return;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fboTrace); gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, Math.floor(haut / trace.pas), trace.l, Math.ceil((bas - haut) / trace.pas) + 1);
  gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); demander();
}

/* ---------- Animation ---------- */
function demander() { if (gl && !demande) demande = requestAnimationFrame(image); }
function image(t) {
  demande = 0;
  const ecart = t - dernier, dt = Math.min(.05, ecart / 1000 || .016); dernier = t;
  let vivant = false;
  // Chaque section se ratisse quand elle arrive à l'écran.
  const hv = scrollY, bv = hv + innerHeight;
  for (const s of sections) {
    if (!s.vu && s.haut < bv - innerHeight * .22 && s.bas > hv + 80) s.vu = true;
    if (s.vu && s.front < 1400) { s.front += dt * (320 + s.front * 1.1) * (s === sections[0] ? .5 : 1); vivant = true; }
  }
  if (Math.abs(nuitVisee - nuit) > .001) { nuit += Math.sign(nuitVisee - nuit) * Math.min(Math.abs(nuitVisee - nuit), dt / 1.1); vivant = true; } else nuit = nuitVisee;
  ondes = ondes.filter(o => { o.r += dt * o.v; o.v *= 1 - dt * .3; o.f *= 1 - dt * 1.15; return o.f > .025; });
  if (ondes.length) vivant = true;
  if (refermer(dt)) vivant = true;
  if (mouvoir(dt)) vivant = true;
  for (const fn of suivis) if (fn(dt, t)) vivant = true;
  dessiner();
  if (vivant && ecart > 0 && ecart < 400) surveiller(ecart);
  if (vivant) demander(); else dernier = 0;
}
// Si la machine peine, on rend moins fin plutôt que saccadé. Si ça n'y change rien
// (écran bridé à 30 images par seconde, par exemple), on revient à la pleine finesse.
let temps = [], essai = null, fige = false;
function surveiller(ecart) {
  if (fige || temps.push(ecart) < 16) return;
  const m = temps.sort((a, b) => a - b)[8]; temps = [];
  if (m < 26) { essai = null; return; }
  if (essai && m > essai.m * .85) { qualite = essai.q; fige = true; }
  else if (qualite > .45) { essai = { m, q: qualite }; qualite *= .78; }
  else { fige = true; return; }
  dimensionner(); dessiner();
}
function onde(x, y, force = 1) {
  if (!gl || sobre.matches) return;
  ondes.push({ x, y, r: 0, v: 480, f: force }); if (ondes.length > 6) ondes.shift(); demander();
}

/* ---------- Galets : on les prend, ils se poussent, ils se reposent ---------- */
const echantillons = g => { const [x0, y0, x1, y1, x2, y2] = epine(g), o = []; for (let i = 0; i <= 4; i++) { const t = i / 4, u = 1 - t; o.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]); } return o; };
let aRefaire = null;
function mouvoir(dt) {
  let bouge = false, h = 1e9, b = -1e9;
  for (const g of galets) {
    const cible = g.tenu ? 1 : g.survol ? .5 : 0; if (Math.abs(g.leve - cible) > .01) { g.leve += (cible - g.leve) * Math.min(1, dt * 14); bouge = true; } else g.leve = cible;
    if (g.eclat > .01) { g.eclat *= 1 - Math.min(1, dt * 3.2); bouge = true; } else g.eclat = 0;
    let mx = 0, my = 0;
    if (g.tenu) { mx = (g.bx - g.dx) * Math.min(1, dt * 22); my = (g.by - g.dy) * Math.min(1, dt * 22); }
    else if (g.retour) { mx = -g.dx * Math.min(1, dt * 7); my = -g.dy * Math.min(1, dt * 7); if (Math.hypot(g.dx, g.dy) < .4) { mx = -g.dx; my = -g.dy; g.retour = false; } }
    if (mx || my) { g.dx += mx; g.dy += my; g.bougea = true; }
  }
  // Le galet tenu pousse ses voisins, qui poussent les leurs.
  const file = galets.filter(g => g.tenu);
  for (let i = 0; i < file.length && i < 40; i++) {
    const g = file[i], A = echantillons(g);
    for (const o of galets) {
      if (o === g || o.tenu || o.section !== g.section) continue;
      let m = 1e9, vx = 0, vy = 0;
      for (const a of A) for (const c of echantillons(o)) { const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy); if (d < m) { m = d; vx = dx / (d || 1); vy = dy / (d || 1); } }
      const manque = g.r0 + o.r0 + 2 - m; if (manque <= .1) continue;
      const s = sections[o.section];
      o.dx = borne(o.dx + vx * manque, -o.gauche + 6, L - o.droite - 6); o.dy = borne(o.dy + vy * manque, s.haut - o.haut + 6, s.bas - o.bas - 6);
      o.bougea = true; o.retour = false; file.push(o);
    }
  }
  for (const g of galets) if (g.bougea) {
    g.bougea = false; bouge = true; h = Math.min(h, g.haut + g.dy); b = Math.max(b, g.bas + g.dy);
    if (g.el) { g.el._dx = g.dx; g.el._dy = g.dy; g.el.style.translate = `${g.dx}px ${g.dy}px`; }
    else if (g.k) g.prise.setAttribute('transform', `translate(${g.dx / g.k} ${g.dy / g.k})`);
  }
  if (b > h) {                              // pendant le geste, on ne recalcule que ce qui se voit
    calculer(Math.max(h - 340, scrollY - depassement), Math.min(b + 340, scrollY + innerHeight + depassement));
    aRefaire = [Math.min(aRefaire ? aRefaire[0] : h, h), Math.max(aRefaire ? aRefaire[1] : b, b)];
  } else if (aRefaire && !bouge) { calculer(aRefaire[0] - 500, aRefaire[1] + 500); aRefaire = null; }
  return bouge || !!aRefaire;
}

/* ---------- Photo d'un morceau de sol, et empreinte de main ---------- */
function photo(el, larg = 1600) {
  if (!gl) return null;
  const b = el.getBoundingClientRect(), e = larg / b.width, h = Math.round(b.height * e), t = texture(3, gl.LINEAR), f = gl.createFramebuffer();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, larg, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  peindre(b.top + scrollY, b.width, b.height, e, larg, h, b.left);
  const px = new Uint8ClampedArray(larg * h * 4), c = document.createElement('canvas'); c.width = larg; c.height = h;
  gl.readPixels(0, 0, larg, h, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(t);
  const img = new ImageData(larg, h); for (let y = 0; y < h; y++) img.data.set(px.subarray((h - 1 - y) * larg * 4, (h - y) * larg * 4), y * larg * 4);
  c.getContext('2d').putImageData(img, 0, 0); demander(); return c;
}
let empreinteEnCours = false;
async function empreinte(signe, x, y, t) {
  if (!gl || empreinteEnCours) return; empreinteEnCours = true;
  const c = document.createElement('canvas').getContext('2d'); c.canvas.width = c.canvas.height = 256;
  c.font = '200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(signe, 128, 138);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = teinte(0, 1); c.fillRect(0, 0, 256, 256);
  const passer = (de, a, duree) => sobre.matches ? (amplitude = a, demander(), Promise.resolve()) : new Promise(ok => {
    let k = 0; const fn = dt => { k = Math.min(1, k + dt / duree); amplitude = mele(de, a, doux(k)); if (k === 1) { suivis.delete(fn); ok(); } return true; }; suivis.add(fn); demander();
  });
  const poser = v => { tampon = v; calculer(y - t - 300, y + t + 300); demander(); };
  await passer(1, 0, .22); poser({ image: c.canvas, x, y, t }); await passer(0, 1, .5);
  await new Promise(ok => setTimeout(ok, 2600));
  await passer(1, 0, .22); poser(null); await passer(0, 1, .5); empreinteEnCours = false;
}

/* ---------- Mise en route ---------- */
function demarrer() {
  toile = document.getElementById('sol');
  try { gl = toile.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return false; preparer(); mesurer(); }
  catch (e) { console.warn('Sable indisponible :', e); gl = null; return false; }
  racine.classList.add('gl');
  toile.addEventListener('webglcontextlost', e => { e.preventDefault(); racine.classList.remove('gl'); cancelAnimationFrame(demande); demande = 0; });
  toile.addEventListener('webglcontextrestored', () => { preparer(); if (API.forme) API.morceau(API.forme); mesurer(); racine.classList.add('gl'); demander(); });
  addEventListener('scroll', demander, { passive: true });
  let attente, l0 = L, h0 = innerHeight;
  const refaire = () => { clearTimeout(attente); attente = setTimeout(() => {
    // Sur mobile, la barre d'adresse change la hauteur sans changer la mise en page.
    if (racine.clientWidth === l0 && toile.parentElement.offsetHeight === H) { if (innerHeight !== h0) { h0 = innerHeight; dimensionner(); dessiner(); } return; }
    l0 = racine.clientWidth; h0 = innerHeight; mesurer(); demander();
  }, 120); };
  addEventListener('resize', refaire); new ResizeObserver(refaire).observe(toile.parentElement);
  demander(); return true;
}

const API = {
  demarrer, demander, tracer, effacer, onde, suivis, photo, empreinte,
  get galets() { return galets; }, get sections() { return sections; }, get actif() { return !!gl; }, get lecture() { return lecture; }, get nuit() { return nuit; }, get zoneLibre() { return zoneLibre; },
  mesurer: () => { if (gl) { mesurer(); demander(); } },
  lumiere(m, direct) { mode = m === 'matrice' ? m : 'jour'; nuitVisee = m === 'nuit' ? 1 : 0; if (direct || sobre.matches || m === 'matrice') nuit = nuitVisee; if (gl) { setTimeout(fonds, 1200); fonds(); demander(); } },
  morceau(echantillons) { API.forme = echantillons; if (!gl) return; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.onde); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, echantillons.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE, echantillons); demander(); }
};
return API;
})();
