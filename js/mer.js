// La mer : le rivage animé et l'eau qui remplit le nom creusé dans le bureau.
// Tout reste lisible sans WebGL : la page montre alors les images fixes.
(() => {
  'use strict';
  const SOMMET = 'attribute vec2 a;uniform vec4 uZ;varying vec2 v;void main(){v=a;vec2 p=mix(uZ.xy,uZ.zw,a);gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
  // Une texture de bruits qui se répète, calculée une seule fois
  const BRUITS = `precision highp float;varying vec2 v;
vec2 h(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float voro(vec2 u,float n){vec2 p=u*n,i=floor(p),f=p-i;float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float d=length(g+h(mod(i+g,n)+n*7.)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
float val(vec2 u,float n){vec2 p=u*n,i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(h(mod(i,n)+n).x,h(mod(i+vec2(1,0),n)+n).x,f.x),mix(h(mod(i+vec2(0,1),n)+n).x,h(mod(i+vec2(1,1),n)+n).x,f.x),f.y);}
float fbm(vec2 u,float n){return val(u,n)*.5+val(u+.31,n*2.)*.26+val(u+.57,n*4.)*.14+val(u+.13,n*8.)*.10;}
void main(){gl_FragColor=vec4(voro(v,7.),voro(v,17.),fbm(v,4.),fbm(v+.4,11.));}`;
  const COMMUN = `precision highp float;varying vec2 v;uniform sampler2D uB;uniform float uT,uNuit,uFlou;
vec4 lit(vec2 p){return texture2D(uB,p,uFlou);}
vec2 plie(vec2 p,float a){vec4 n=lit(p*1.31+.17),m=lit(p*2.9+.61);return p+vec2(n.a-.5+(m.b-.5)*.45,n.b-.5+(m.a-.5)*.45)*a;}
float ligne(vec2 p){p=plie(p,.10);float a=lit(p+vec2(uT*.0061,uT*.0038)).r,b=lit(p*1.21+vec2(-uT*.0049,uT*.0057)+.4).r;float m=1.-smoothstep(.0,.34,a*.62+b*.62);return m*m;}
float dentelle(vec2 p){p=plie(p,.085);float a=smoothstep(.0,.34,lit(p).r),b=smoothstep(.0,.46,lit(p*2.1+.3).r),c=smoothstep(.0,.5,lit(p*2.7+.7).g);return a*.52+b*.30+c*.18;}`;
  // Rivage : p en centimètres, la mer vers les y positifs. Couleur prémultipliée, le sable reste transparent.
  const RIVAGE = `
const float T=9.;
vec4 mer(vec2 p){
 float l1=lit(vec2(p.x*.00055,.21)).b-.5,l2=lit(vec2(p.x*.0019,.63)).b-.5,n3=lit(p*.0042).b-.5,n4=lit(p*.0131).a-.5;
 float fond=p.y+l1*96.+l2*30.+n3*10.,tt=uT+(l1*1.1+l2*.45)*T,ph=fract(tt/T);
 float monte=.5+.5*cos(6.2832*(ph+.10*sin(6.2832*ph))),ligneEau=mix(-14.,40.,monte*monte*(3.-2.*monte))+n3*22.+n4*5.;
 float d=fond+ligneEau;                                   // > 0 : sous l'eau en ce moment
 vec2 r=p+vec2(sin(p.y*.09+uT*1.1),cos(p.x*.08-uT*.9))*1.6*smoothstep(0.,60.,d);
 float ta=lit(r*.0021+.3).b-.5,b=fond+44.+(lit(r*.0036).b-.5)*50.;
 // couleur de l'eau selon la profondeur
 vec3 c=mix(vec3(.74,.85,.75),vec3(.47,.82,.78),smoothstep(10.,95.,b));
 c=mix(c,vec3(.17,.66,.71),smoothstep(70.,265.,b));c=mix(c,vec3(.05,.475,.585),smoothstep(230.,560.,b));c=mix(c,vec3(.02,.31,.435),smoothstep(500.,1150.,b));
 c*=1.+ta*.34*smoothstep(90.,300.,b);
 float a=mix(.26,.97,smoothstep(0.,150.,b));a=max(a*smoothstep(-.5,2.5,d),0.);
 float ca=ligne(r*.0052)*smoothstep(4.,60.,d)*smoothstep(520.,120.,b);c+=ca*vec3(.20,.22,.18);a=mix(a,min(1.,a+.2),ca);
 // peau de l'eau : rides fines et houle qui avance vers la plage
 vec2 q=p*vec2(.0068,.0155);float ride=lit(plie(q,.06)+vec2(uT*.004,uT*.0105)).a-lit(plie(q,.06)+vec2(uT*.004,uT*.0105)+vec2(.004,.011)).a;
 float houle=sin((fond+uT*11.+l1*160.+n3*40.)*.031);c*=1.+(houle*.05+ride*.95)*smoothstep(30.,260.,b);
 // vagues qui déferlent
 float ec=0.,creux=0.;
 for(int k=0;k<4;k++){float i=float(k),f=fract(tt/(4.*T)+i*.25),c0=660.*pow(1.-f,1.3)-6.;
  float va=lit(vec2(p.x*.0013+i*.27,.4+i*.13)).b-.5,l=mix(74.,17.,f)*(.8+1.1*(lit(vec2(p.x*.0023+i*.31,.7)).b-.25));
  float u=fond-c0-va*l*3.4-n4*l*.42-n3*l*.5;
  float D=exp(-pow(max(-u,0.)/(l*.10),2.))*exp(-max(u,0.)/(l*1.05));
  float vie=smoothstep(.06,.36,f)*smoothstep(1.,.955,f)*smoothstep(-.30,.16,lit(vec2(p.x*.0010+i*.37,.11*i)).b-.62+f*.62);
  float de=dentelle(p*vec2(.0046,.0058)+i*.21+vec2(0.,uT*.0011));D*=vie;
  ec=max(ec,(1.-smoothstep(D*1.22-.30,D*1.22+.02,de))*mix(.35,1.,D)*smoothstep(.0,.10,D));creux=max(creux,vie*exp(-pow((u+l*.36)/(l*.30),2.)));}
 c=mix(c,c*vec3(.62,.82,.86),creux*.60*smoothstep(30.,120.,b));
 // bord de l'eau et mousse laissée en partant
 float de=dentelle(p*.0085+.4),D=exp(-max(d-1.5,0.)/7.)*(.62+.5*monte);
 float bord=(1.-smoothstep(D*1.25-.32,D*1.25,de))*smoothstep(-.4,.9,d);ec=max(ec,max(bord*.92,exp(-pow((d-1.1)/1.3,2.))*.9));
 float lais=fond+40.+n3*22.+n4*5.,reste=(1.-ph)*smoothstep(0.,.12,ph)*exp(-pow(lais/2.2,2.))*(1.-de*.9);
 vec3 mousse=vec3(.955,.98,.97)*(1.-.16*(1.-ec));
 // nuit : eau sombre, crêtes lumineuses (plancton)
 c=mix(c,c*vec3(.05,.15,.27),uNuit);mousse=mix(mousse,mix(vec3(.02,.20,.42),vec3(.36,.86,1.),ec*ec),uNuit);ec*=mix(1.,.86,uNuit);
 vec4 o=vec4(c*a,a);o=mix(o,vec4(mousse,1.),ec);
 float mouil=smoothstep(-9.,5.,lais)*(1.-smoothstep(-.5,2.5,d)),sec=.38+n3*.08;                      // sable mouillé
 o+=vec4(vec3(.235,.145,.06)*mix(1.,.2,uNuit)*sec,sec)*mouil*(1.-o.a);o=mix(o,vec4(mousse,1.),reste*.8*(1.-o.a));
 return o;}`;
  const PLAGE = COMMUN + RIVAGE + `
uniform vec2 uE;uniform float uY;uniform vec3 uG[6];
void main(){vec2 p=vec2((v.x-.5)*uE.x,uY+v.y*uE.y);
 for(int i=0;i<6;i++){vec2 q=p-uG[i].xy;float t=uT-uG[i].z,r=length(q)+.01;if(t>0.&&t<5.){float w=r-t*52.;p+=q/r*sin(w*.16)*exp(-w*w*.0011)*exp(-t*.8)*5.;}}
 gl_FragColor=mer(p);}`;

  // Accueil, en haut : la mer en perspective derrière le bureau. uM est blanc là où l'on voit la mer.
  const LARGE = COMMUN + RIVAGE + `
uniform mat3 uH;uniform sampler2D uM;uniform vec4 uZ2;
void main(){vec2 f=mix(uZ2.xy,uZ2.zw,v);float m=texture2D(uM,f).r;if(m<.01){gl_FragColor=vec4(0.);return;}
 vec3 w=uH*vec3(f,1.);vec2 p=w.xy/w.z;p.y-=505.;vec4 o=mer(p);
 float g=lit(p*.021).a-.5,g2=lit(p*.0057+.2).b-.5;vec3 s=vec3(.905,.815,.645)*(1.+g*.10+g2*.16);s*=mix(1.,.16,uNuit)*mix(vec3(1.),vec3(.62,.85,1.35),uNuit);
 vec3 c=o.rgb+s*(1.-o.a);c=mix(c,vec3(.80,.93,.94),.07*(1.-uNuit));gl_FragColor=vec4(c*m,m);}`;
  // Accueil, au premier plan : l'eau dans le nom. uM contient la hauteur du sable, uF le sable à sec.
  // Avec GRILLE, l'image est faite de seize colonnes sur sept lignes ; uN donne le niveau de chaque trou et le temps passé depuis son dernier coup.
  const LETTRES = COMMUN + `
#ifdef GRILLE
uniform sampler2D uN;
#endif
uniform mat3 uH;uniform sampler2D uM,uF;uniform vec4 uZ2;uniform vec3 uG[8];uniform vec4 uO;uniform vec2 uP;
float z(vec2 f){return texture2D(uM,f).r*4.-3.4;}
void main(){vec2 f=mix(uZ2.xy,uZ2.zw,v);vec3 q=uH*vec3(f,1.);vec2 w=q.xy/q.z;float z0=z(f);
 vec2 g=vec2(.052,.021)*cos(dot(w,vec2(.52,.21))+uT*1.05)+vec2(-.030,.068)*cos(dot(w,vec2(-.33,.75))+uT*1.32)+vec2(.062,-.046)*cos(dot(w,vec2(.95,-.71))-uT*1.63)+vec2(.040,.078)*cos(dot(w,vec2(.83,1.62))+uT*2.1)+vec2(-.075,.025)*cos(dot(w,vec2(-2.1,.70))+uT*2.45);
 g*=.26+.50*lit(w*.013+uT*.004).b;
 vec2 e1=w*.0245+vec2(uT*.0052,-uT*.0034),e2=w*.041+vec2(-uT*.0060,-uT*.0071);vec4 a0=lit(e1),b0=lit(e2);
 g+=vec2(lit(e1+vec2(.006,0.)).a-a0.a,lit(e1+vec2(0.,.006)).a-a0.a)*1.25+vec2(lit(e2+vec2(.006,0.)).a-b0.a,lit(e2+vec2(0.,.006)).a-b0.a)*.85;
 float on=0.,lu=0.;
#ifdef GRILLE
 vec2 nc=vec2(16.,7.),ce=f*nc,id=floor(ce),dc=(ce-id-.5)*uP;vec4 trou=texture2D(uN,(id+.5)/nc);{vec2 d=dc;float t=trou.g*2.55,r=length(d)+.02,k=r*2.2-t*16.,e=exp(-t*2.7)*smoothstep(0.,.04,t)*step(t,2.5);g+=d/r*cos(k)*e*.85;on+=sin(k)*e;lu+=e*(.72+.28*cos(k))*(1.+uNuit*5.);}
#else
 for(int i=0;i<8;i++){vec2 d=w-uG[i].xy;float t=uT-uG[i].z;if(t>0.&&t<4.){float r=length(d)+.02,k=r-t*9.5,e=exp(-k*k*.22)*exp(-t*1.05)*smoothstep(0.,.10,t);g+=d/r*cos(k*1.75)*e*.62;on+=sin(k*1.75)*e;lu+=e*(.45+.55*cos(k*1.75));}}
#endif
 float n=lit(w*.017+.3).b-.5,zw=-1.20+.13*sin(uT*.62+w.x*.050+n*5.)+.06*sin(uT*1.07-w.x*.115+w.y*.21)+on*.07;
#ifdef GRILLE
 zw-=3.2*(1.-trou.r*1.275);
#else
 zw-=3.2*smoothstep(uP.x-uP.y,uP.x+uP.y,w.x+n*uP.y*1.6);
#endif
 float h=zw-z0;
 if(h<-.02){gl_FragColor=vec4(0.);return;}
 vec2 o=g*uO.xy*clamp(h,0.,2.)*1.25;float z1=z(f+o),k=smoothstep(.0,.16,zw-z1);o*=k;vec3 b=texture2D(uF,clamp((f+o-uZ2.xy)/(uZ2.zw-uZ2.xy),.001,.999)).rgb;
 float H=max(h,0.),l=clamp(dot(b,vec3(.30,.59,.11))/mix(.70,.14,uNuit),.30,1.12);
 vec3 T=exp(-H*vec3(1.22,.36,.30)),dif=mix(mix(vec3(.05,.33,.35),vec3(.005,.20,.27),smoothstep(.5,2.1,H)),vec3(.006,.045,.085),uNuit);vec3 c=b*T+dif*(1.-exp(-H*1.05))*l;
 float ca=ligne(w*.031+g*.06);c+=(ca*vec3(.30,.36,.30)+sqrt(ca)*vec3(.04,.07,.06))*exp(-H*.22)*smoothstep(.03,.35,H)*l*l*mix(1.,.05,uNuit);
 // petites vagues qui viennent mourir sur le sable
 float de=dentelle(w*.040+vec2(uT*.004,0.)),ec=0.;for(int i=0;i<2;i++){float a=fract(uT/11.+float(i)*.5+n*.55+w.x*.004),hc=1.75*pow(1.-a,1.25),u=H-hc,D=exp(-pow(max(-u,0.)/.05,2.))*exp(-max(u,0.)/.22)*smoothstep(.10,.38,a)*smoothstep(1.,.92,a);ec=max(ec,(1.-smoothstep(D*1.15-.30,D*1.15,de))*D*.85);}
 float tr=smoothstep(.30,.62,lit(w*.021+vec2(.3,uT*.002)).b);float D=exp(-H/(.07+.13*tr))*(.45+.55*tr);ec=max(ec,(1.-smoothstep(D*1.25-.35,D*1.25,de))*.85);ec=max(ec,exp(-pow((H-.03)/.035,2.))*mix(.30,.90,tr));ec=clamp(ec,0.,1.);
#ifdef GRILLE
 ec*=.55*smoothstep(.02,.16,H);
#endif
 vec3 N=normalize(vec3(-g*2.1,1.)),V=normalize(vec3(0.,uO.zw)-vec3(w,0.)),L=vec3(-.4436,.6106,.6561),R=normalize(L+V);
 float sp=pow(max(dot(N,R),0.),1500.)*1.9+pow(max(dot(N,R),0.),140.)*.20+pow(max(dot(N,R),0.),14.)*.045,ci=pow(1.-max(dot(N,V),0.),3.);
 vec3 mo=mix(vec3(.97,.985,.97)*(.52+.48*l),mix(vec3(.02,.22,.36),vec3(.40,.90,1.),ec),uNuit);
 c+=vec3(1.,.97,.90)*sp*l*mix(1.,.10,uNuit)+vec3(.55,.80,.95)*ci*mix(.35,.05,uNuit);
 c=mix(c,mo,ec*mix(.92,.75,uNuit));
#ifdef GRILLE
 c+=(1.-uNuit)*max(lu,0.)*vec3(.34,.36,.30);
#endif
 // plancton : les reflets du fond brillent d'eux-mêmes, et l'eau s'allume là où on la touche
 c+=uNuit*(vec3(.02,.50,.72)*(ca*.85+sqrt(ca)*.18)+vec3(0.,.085,.13))*exp(-H*.12)*smoothstep(.02,.30,H);
 float et=lit(w*.11+uT*.003).a*lit(w*.23-uT*.002).a;c+=uNuit*vec3(.06,.62,.86)*(max(lu,0.)*1.15+smoothstep(.30,.42,et)*.16*(.6+.4*sin(uT*1.7+w.x)));
 float a=smoothstep(-.01,.035,h);
#ifdef GRILLE
 // l'eau est un peu plus bas que la table : le bord du trou lui fait de l'ombre en haut à gauche, et attrape la lumière en face
 float rb=uP.x*.394,qb=length(dc)+.001,om=smoothstep(rb-.78,rb+.02,length(dc-vec2(.46)));c*=1.-om*mix(.62,.42,uNuit);c+=vec3(.62,.60,.50)*(1.-uNuit*2.7)*smoothstep(rb-.40,rb-.12,qb)*smoothstep(.15,1.,dot(dc/qb,vec2(.7071)))*.50;a*=1.-smoothstep(rb-.17,rb-.06,qb);
#endif
 gl_FragColor=vec4(c*a,a);}`;

  const lots = (gl, src) => {
    const s = (t, x) => { const o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); return o; };
    const p = gl.createProgram(); const a = s(gl.VERTEX_SHADER, SOMMET), b = s(gl.FRAGMENT_SHADER, src);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, b, u: {} };
  };
  // Lire le résultat bloque la page tant que la carte graphique compile : on ne le fait qu'une fois le programme prêt
  const finir = (gl, o) => {
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error((gl.getShaderInfoLog(o.b) || gl.getProgramInfoLog(o.p) || 'WebGL').slice(0, 400));
    for (let i = 0, n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(o.p, i).name; o.u[k.replace('[0]', '')] = gl.getUniformLocation(o.p, k); }
  };
  // Sans vraie carte graphique, le navigateur refuse le contexte : la page garde ses images fixes
  const contexte = (toile) => {
    const gl = toile.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !Scene.forcer });
    if (!gl || !gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision) return null;
    const x = gl.getExtension('WEBGL_debug_renderer_info'); if (!Scene.forcer && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) return null;
    const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return gl;
  };
  const bruits = (gl, b) => {
    const n = 512, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.useProgram(b.p); gl.uniform4f(b.u.uZ, 0, 0, 1, 1); gl.viewport(0, 0, n, n); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.disable(gl.BLEND);
  };
  const texture = (gl, unite, source, gris) => {
    const t = gl.createTexture(), f = gris ? gl.LUMINANCE : gl.RGB; gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, source); return t;
  };
  const colonnes = m => new Float32Array([m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]);
  const passer = (m, x, y) => { const w = m[2][0] * x + m[2][1] * y + m[2][2]; return [(m[0][0] * x + m[0][1] * y + m[0][2]) / w, (m[1][0] * x + m[1][1] * y + m[1][2]) / w]; };

  // ---------- Une scène : un canevas qui ne travaille que s'il est à l'écran, et qui s'allège si la machine peine
  const scenes = new Set(); let raf = 0, avant = 0;
  const boucle = t => {
    raf = 0; let vivant = false; const pas = avant ? t - avant : 0; avant = t;
    for (const s of scenes) if (s.visible && !s.fige) { vivant = true; s.battre(t, pas); }
    if (vivant && !document.hidden) raf = requestAnimationFrame(boucle); else avant = 0;
  };
  const reveiller = () => { if (!raf) { avant = 0; raf = requestAnimationFrame(boucle); } };
  document.addEventListener('visibilitychange', reveiller);
  class Scene {
    constructor(toile, depart = 0) {
      const gl = this.gl = Scene.refus ? null : contexte(toile); if (!gl) { Scene.refus = true; throw new Error('sans WebGL'); } this.lots = [lots(gl, BRUITS)];
      Object.assign(this, { toile, depart, visible: false, fige: false, echelle: 1, lent: 0, saut: false, nuit: 0, nuitVoulue: 0, t0: performance.now(), t: depart, vif: 0, gouttes: [], n: 0 });
      toile.addEventListener('webglcontextlost', e => { e.preventDefault(); this.quitter(); });
      this.vue = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) reveiller(); }, { rootMargin: '60px' }); this.vue.observe(toile);
      this.taille = new ResizeObserver(() => { this.mesurer(); if (this.pret && !this.fige) this.dessiner(); }); this.taille.observe(toile);
    }
    mesurer() {
      const l = this.toile.clientWidth, h = this.toile.clientHeight; if (!l || !h) return;
      const k = Math.min(Math.min(devicePixelRatio || 1, 1.75) * this.echelle, Math.sqrt((Scene.plafond || 2.4e6) / (l * h))); const w = Math.max(2, Math.round(l * k)), y = Math.max(2, Math.round(h * k));
      if (w !== this.toile.width || y !== this.toile.height) { this.toile.width = w; this.toile.height = y; }
    }
    ajouter(source) { const o = lots(this.gl, source); this.lots.push(o); return o; }
    // Un premier essai chronométré : une machine sans carte graphique garde l'image fixe
    async essayer() {
      const gl = this.gl, x = gl.getExtension('KHR_parallel_shader_compile'); if (x) while (this.lots.some(o => !gl.getProgramParameter(o.p, x.COMPLETION_STATUS_KHR))) { await new Promise(requestAnimationFrame); if (this.fige) return false; }
      for (const o of this.lots) finir(gl, o); bruits(gl, this.lots[0]);
      const un = new Uint8Array(4), chrono = () => { const a = performance.now(); this.dessiner(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, un); return performance.now() - a; };
      this.pret = true; this.mesurer(); if (Scene.forcer) return true;
      chrono(); let d = chrono(); if (d > 40) { this.echelle = .5; this.mesurer(); chrono(); d = chrono(); } if (d >= 60) Scene.refus = true; return d < 60;
    }
    battre(t, pas) {
      if (!this.pret) return;
      if (pas > 0 && !Scene.forcer) { this.lent = pas > 42 ? this.lent + Math.min(4, pas / 42) : Math.max(0, this.lent - .5); if (this.lent > 22) { this.lent = 0; if (this.echelle > (this.abandon ? .7 : .36)) { this.echelle *= .72; this.mesurer(); } else if (this.abandon) return this.quitter(); else if (pas > 110) this.fige = true; } }
      this.saut = !this.saut; if (this.saut && t > this.vif && this.nuit === this.nuitVoulue) return;      // 30 images par seconde quand rien ne bouge sous la main
      this.t = this.depart + (t - this.t0) / 1000; this.nuit += (this.nuitVoulue - this.nuit) * .12; if (Math.abs(this.nuit - this.nuitVoulue) < .01) this.nuit = this.nuitVoulue; this.dessiner();
    }
    goutte(x, y) { const m = this.max; this.gouttes[this.n++ % m] = [x, y, this.t]; this.vif = performance.now() + 2500; reveiller(); }
    listeGouttes() { const a = new Float32Array(this.max * 3).fill(-999); this.gouttes.forEach((g, i) => a.set(g, i * 3)); return a; }
    lancer() { scenes.add(this); this.t0 = performance.now() - (this.t - this.depart) * 1000; reveiller(); }
    quitter() { this.fige = true; scenes.delete(this); this.vue.disconnect(); this.taille.disconnect(); this.toile.remove(); const f = this.abandon; this.abandon = null; f?.(); }   // abandon : ce que la page remet en place si l'eau animée s'arrête
  }
  // La plage de la fin de page, vue du dessus. bas : centimètres de sable sous la ligne d'eau, haut : hauteur vue
  class Plage extends Scene {
    constructor(toile, o = {}) { super(toile, 3.2); this.max = 6; this.larg = o.larg || 900; this.sable = o.sable || 120; this.P = this.ajouter(PLAGE); }
    cadre() { const r = this.toile.clientHeight / Math.max(1, this.toile.clientWidth); return [this.larg, this.larg * r]; }
    ou(fx, fy) { const [l, h] = this.cadre(); return [(fx - .5) * l, fy * h - this.sable]; }
    dessiner() {
      const { gl, P: { p, u }, toile: c } = this, [l, h] = this.cadre(); gl.viewport(0, 0, c.width, c.height); gl.useProgram(p); gl.uniform4f(u.uZ, 0, 0, 1, 1); gl.uniform1f(u.uT, this.t); gl.uniform1f(u.uNuit, this.nuit); gl.uniform1f(u.uFlou, 0);
      gl.uniform2f(u.uE, l, h); gl.uniform1f(u.uY, -this.sable); gl.uniform3fv(u.uG, this.listeGouttes()); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  // L'accueil : la mer derrière le bureau et l'eau dans le nom, par-dessus l'image fixe
  class Accueil extends Scene {
    constructor(toile, o) {
      super(toile, 3.2); this.max = 8; const gl = this.gl; this.o = o; this.L = this.ajouter(LARGE); this.N = this.ajouter(LETTRES); texture(gl, 1, o.donnees, true); this.jour = texture(gl, 2, o.fond); this.fonds = [this.jour, null];
      const [x0, y0, x1, y1] = o.cadre, a = passer(o.hb, (x0 + x1) / 2, (y0 + y1) / 2), b = passer(o.hb, (x0 + x1) / 2 + .01, (y0 + y1) / 2), c = passer(o.hb, (x0 + x1) / 2, (y0 + y1) / 2 + .01); this.pente = [.01 / (b[0] - a[0]), .01 / (c[1] - a[1])];
    }
    nocturne(image) { if (image && !this.fonds[1]) this.fonds[1] = texture(this.gl, 3, image); }
    ou(fx, fy) { return passer(this.o.hb, fx, fy); }
    dessiner() {
      const { gl, o, toile: c, N, L, t } = this, k = o.part, [x0, y0, x1, y1] = o.cadre, nuit = this.fonds[1] ? this.nuit : 0; gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(L.p); gl.uniform4f(L.u.uZ, 0, 0, 1, o.mer[3] / k); gl.uniform4f(L.u.uZ2, 0, 0, 1, o.mer[3]); gl.uniform1f(L.u.uT, t); gl.uniform1f(L.u.uNuit, nuit); gl.uniform1f(L.u.uFlou, 1.2); gl.uniform1i(L.u.uB, 0); gl.uniform1i(L.u.uM, 1); gl.uniformMatrix3fv(L.u.uH, false, colonnes(o.hm)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.useProgram(N.p); gl.uniform4f(N.u.uZ, x0, y0 / k, x1, y1 / k); gl.uniform4f(N.u.uZ2, x0, y0, x1, y1); gl.uniform1f(N.u.uT, t); gl.uniform1f(N.u.uNuit, nuit > .5 ? 1 : 0); gl.uniform1f(N.u.uFlou, 0); gl.uniform1i(N.u.uB, 0); gl.uniform1i(N.u.uM, 1); gl.uniform1i(N.u.uF, nuit > .5 ? 3 : 2);
      gl.uniformMatrix3fv(N.u.uH, false, colonnes(o.hb)); gl.uniform4f(N.u.uO, ...this.pente, o.cam[0], o.cam[1]); gl.uniform2f(N.u.uP, 1e5, 1); gl.uniform3fv(N.u.uG, this.listeGouttes()); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  // La forme d'onde du morceau : la même eau, vue du dessus, qui avance dans les barres avec la lecture. La nuit, elle garde sa lumière.
  class Onde extends Scene {
    constructor(toile, o) {
      super(toile, 3.2); this.max = 8; const gl = this.gl, [l, h] = o.cm, m = o.grille ? 0 : 1.4, e = 2.1; this.N = this.ajouter((o.grille ? '#define GRILLE\n' : '') + LETTRES); texture(gl, 1, o.donnees, true);
      // Le fond de sable, éclairci pour le jour et assombri pour la nuit
      const c = document.createElement('canvas'), k = c.getContext('2d'), teinter = (mode, coul) => { k.globalCompositeOperation = mode; k.fillStyle = coul; k.fillRect(0, 0, c.width, c.height); }; c.width = o.fond.naturalWidth; c.height = o.fond.naturalHeight;
      k.drawImage(o.fond, 0, 0); teinter('screen', o.grille ? '#33291c' : '#6a5a44'); texture(gl, 2, c); teinter('multiply', o.grille ? '#b0a596' : '#8c8478'); texture(gl, 3, c);
      this.l = (l + 2 * m) * e; this.h = (2 * h + 2 * m) * e; this.debut = m * e; this.long = l * e; this.hb = [[this.l, 0, 0], [0, -this.h, this.h], [0, 0, 1]]; this.avance = 0;
    }
    ou(fx, fy) { return [fx * this.l, (1 - fy) * this.h]; }
    preparer(u) { this.gl.uniform2f(u.uP, this.avance >= .999 ? 1e5 : this.debut + this.avance * this.long, 2.2); this.gl.uniform3fv(u.uG, this.listeGouttes()); return this.avance; }
    dessiner() {
      const { gl, toile: c, N: { p, u }, t } = this; gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(p); if (!this.preparer(u)) return;
      gl.uniform4f(u.uZ, 0, 0, 1, 1); gl.uniform4f(u.uZ2, 0, 0, 1, 1); gl.uniform1f(u.uT, t); gl.uniform1f(u.uNuit, this.nuit > .5 ? .34 : 0); gl.uniform1f(u.uFlou, 0); gl.uniform1i(u.uB, 0); gl.uniform1i(u.uM, 1); gl.uniform1i(u.uF, this.nuit > .5 ? 3 : 2);
      gl.uniformMatrix3fv(u.uH, false, colonnes(this.hb)); gl.uniform4f(u.uO, 1 / this.l, -1 / this.h, this.h / 2, 1e4); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  // La boucle : cent douze trous percés dans le bois. Chacun se remplit, se vide et tremble quand sa note joue.
  class Boucle extends Onde {
    constructor(toile, o) {
      super(toile, { ...o, grille: true }); const gl = this.gl, n = 112; Object.assign(this, { plein: new Float32Array(n), niveau: new Float32Array(n), depuis: new Float32Array(n), coup: new Float32Array(n).fill(-9), cases: new Uint8Array(n * 4) });
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    maintenant() { return this.depart + (performance.now() - this.t0) / 1000; }
    animer(s) { this.vif = Math.max(this.vif, performance.now() + s * 1000); reveiller(); }
    regler(i, v, attente = 0) { this.plein[i] = v; this.depuis[i] = this.maintenant() + attente; if (v) this.coup[i] = this.depuis[i] + .12; this.animer(attente + 1.6); }
    frapper(i) { this.coup[i] = this.maintenant(); this.animer(1); }
    preparer(u) {
      const { gl, t, cases } = this, k = 1 - Math.exp(-7.5 * Math.min(.1, Math.max(0, t - (this.tn ?? t)))); this.tn = t; let mouille = false;
      for (let i = 0; i < 112; i++) {
        if (t >= this.depuis[i]) { this.niveau[i] += (this.plein[i] - this.niveau[i]) * k; if (Math.abs(this.plein[i] - this.niveau[i]) < .004) this.niveau[i] = this.plein[i]; }
        const v = this.niveau[i], a = t - this.coup[i]; mouille ||= v > 0; cases[i * 4] = v ? 200 * (.46 + .54 * v) : 0; cases[i * 4 + 1] = a < 0 ? 255 : Math.min(255, a * 100);
      }
      gl.activeTexture(gl.TEXTURE4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 16, 7, 0, gl.RGBA, gl.UNSIGNED_BYTE, cases); gl.uniform1i(u.uN, 4); gl.uniform2f(u.uP, this.l / 16, this.h / 7); return mouille;
    }
  }
  window.Mer = { Onde, Boucle, Scene, Plage, Accueil, reveiller };
})();
