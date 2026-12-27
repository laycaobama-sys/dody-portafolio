// Motor de los reels en 3D: cámara de cine (desenfoque de profundidad y de movimiento reales), resplandor, color y textos con volumen.
// Cada fotograma es la media de varias exposiciones: se mueve el tiempo dentro del obturador, el punto de la lente y la luz.
import * as THREE from 'three';

export const W = 1080, H = 1920, FPS = 60;

export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mez = (a, b, k) => a + (b - a) * k;
export const tr = (t, a, b) => lim((t - a) / (b - a));
export const out = (x) => 1 - (1 - x) ** 5;
export const out3 = (x) => 1 - (1 - x) ** 3;
export const inn = (x) => x * x * x;
export const io = (x) => (x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2);
export const io3 = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** Muelle: llega a 1, se pasa un poco y se asienta. */
export const muelle = (s, f = 1.6, a = 5) => (s <= 0 ? 0 : 1 - Math.exp(-a * s) * Math.cos(2 * Math.PI * f * s));
export function azar(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Interpola por puntos clave [[t, valor, curva], …]; el valor puede ser número o lista. */
export function clave(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    const [t0, a] = ks[i - 1], [t1, b, e = io3] = ks[i], k = e((t - t0) / (t1 - t0));
    return Array.isArray(a) ? a.map((v, j) => mez(v, b[j], k)) : mez(a, b, k);
  }
  return ks[ks.length - 1][1];
}

const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pasa = (fragmentShader, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
const SUMA = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true };

const ENC = (new URLSearchParams(location.search).get('enc') ?? '').split(',').map(Number); // escala y desplazamiento del encuadre, solo para esos fondos
const LIMPIO = new URLSearchParams(location.search).has('limpio'); // sin rótulos: fondos para carruseles e historias
export function motor() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.autoClear = false;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  document.body.append(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, W / H, 0.05, 400);
  scene.add(cam);
  // Textos: 1 unidad = 1 píxel en el plano z=0
  const hud = new THREE.Scene(), hcam = new THREE.PerspectiveCamera(28, W / H, 10, 9000);
  hcam.position.z = H / 2 / Math.tan((14 * Math.PI) / 180);
  const rt = (w, h, depth = false) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const una = rt(W, H, true), acum = rt(W, H), niveles = [2, 4, 8, 16, 32].map((d) => [rt(W / d | 0, H / d | 0), rt(W / d | 0, H / d | 0)]);
  const orto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene();
  quad.frustumCulled = false; qs.add(quad);
  const pinta = (m, a) => { quad.material = m; renderer.setRenderTarget(a); renderer.render(qs, orto); };
  const mSuma = pasa('uniform sampler2D a;uniform float k;varying vec2 vUv;void main(){gl_FragColor=vec4(min(texture2D(a,vUv).rgb,vec3(24.))*k,1.);}', { a: { value: null }, k: { value: 1 } }, SUMA);
  const mBaja = pasa(`uniform sampler2D a;uniform vec2 px;uniform float corte;varying vec2 vUv;
    vec3 s(vec2 o){vec3 c=min(texture2D(a,vUv+o*px).rgb,vec3(14.));float l=max(c.r,max(c.g,c.b));return corte>0.?c*smoothstep(corte,corte*2.6,l):c;}
    void main(){gl_FragColor=vec4(.25*(s(vec2(-.5,-.5))+s(vec2(.5,-.5))+s(vec2(-.5,.5))+s(vec2(.5,.5))),1.);}`, { a: { value: null }, px: { value: new THREE.Vector2() }, corte: { value: 0 } });
  const mGauss = pasa(`uniform sampler2D a;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(a,vUv).rgb*.196;
    c+=(texture2D(a,vUv+d*1.41).rgb+texture2D(a,vUv-d*1.41).rgb)*.297;c+=(texture2D(a,vUv+d*3.29).rgb+texture2D(a,vUv-d*3.29).rgb)*.0945;c+=(texture2D(a,vUv+d*5.2).rgb+texture2D(a,vUv-d*5.2).rgb)*.0105;gl_FragColor=vec4(c,1.);}`, { a: { value: null }, d: { value: new THREE.Vector2() } });
  const post = {
    a: { value: acum.texture }, b0: { value: niveles[0][0].texture }, b1: { value: niveles[1][0].texture }, b2: { value: niveles[2][0].texture }, b3: { value: niveles[3][0].texture }, b4: { value: niveles[4][0].texture },
    brillo: { value: 0.55 }, expo: { value: 1 }, velo: { value: new THREE.Vector4(0, 0, 0, 0) }, vin: { value: 0.5 }, ca: { value: 0.0009 }, semilla: { value: 0 }, grano: { value: 0.022 },
  };
  const mFin = pasa(`uniform sampler2D a,b0,b1,b2,b3,b4;uniform float brillo,expo,vin,ca,semilla,grano;uniform vec4 velo;varying vec2 vUv;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 neutro(vec3 c){const float S=.8-.04,D=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<S)return c;float d=1.-S;float n=1.-d*d/(p+d-S);c*=n/p;float g=1.-1./(D*(p-n)+1.);return mix(c,vec3(n),g);}
    void main(){vec2 v=vUv-.5;float r2=dot(v*vec2(.72,1.),v*vec2(.72,1.));vec2 k=v*ca*(.4+r2*6.);
      vec3 c=vec3(texture2D(a,vUv+k).r,texture2D(a,vUv).g,texture2D(a,vUv-k).b);
      vec3 b=texture2D(b0,vUv).rgb*.22+texture2D(b1,vUv).rgb*.24+texture2D(b2,vUv).rgb*.22+texture2D(b3,vUv).rgb*.18+texture2D(b4,vUv).rgb*.14;
      c=(c+b*brillo)*expo;c*=1.-vin*smoothstep(.06,.46,r2);
      c=neutro(max(c,0.));c=mix(c,velo.rgb,velo.a);
      c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
      float g=h(gl_FragCoord.xy+semilla*17.13)+h(gl_FragCoord.xy*1.37+semilla*5.7)-1.;float l=dot(c,vec3(.3,.6,.1));
      c+=g*grano*(1.-l*.75);gl_FragColor=vec4(c,1.);}`, post);

  const base = new THREE.Matrix4(), corte = new THREE.Matrix4(), lente = { foco: 15, apertura: 0.05 };
  // Puntos bien repartidos: espiral para la lente y sucesión de Halton para el resto
  const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

  /** Dibuja el instante t con n exposiciones. mueve(t) coloca todo; luz(u,v) mueve la luz para que la sombra sea blanda. */
  function dibuja(t, n, mueve, luz, obturador = 0.75) {
    renderer.setRenderTarget(acum); renderer.setClearColor(0, 1); renderer.clear();
    for (let i = 0; i < n; i++) {
      mueve(t + (n > 1 ? ((i + 0.5) / n - 0.5) * (obturador / FPS) * 2 : 0));
      const u = hal(i + 1, 2), v = hal(i + 1, 3), j = (i * 7) % n; // la lente no va en el mismo orden que el tiempo
      luz(hal(i + 1, 5) - 0.5, hal(i + 1, 7) - 0.5);
      const r = Math.sqrt((j + 0.5) / n) * lente.apertura, g = j * 2.399963, a = Math.cos(g) * r, b = Math.sin(g) * r;
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      base.copy(cam.projectionMatrix);
      corte.set(1, 0, -a / lente.foco, -a, 0, 1, -b / lente.foco, -b, 0, 0, 1, 0, 0, 0, 0, 1);
      if (n > 1) cam.projectionMatrix.copy(base).multiply(corte);
      const jx = ((u - 0.5) * 1.6) / W * 2, jy = ((v - 0.5) * 1.6) / H * 2;
      const mueveP = (m) => { const e = m.elements; for (let c = 0; c < 4; c++) { e[c * 4] += jx * e[c * 4 + 3]; e[c * 4 + 1] += jy * e[c * 4 + 3]; } };
      if (n > 1) mueveP(cam.projectionMatrix);
      if (ENC[0] && n > 1) { const e = cam.projectionMatrix.elements; for (let c = 0; c < 4; c++) { e[c * 4] *= ENC[0]; e[c * 4 + 1] = e[c * 4 + 1] * ENC[0] + ENC[1] * e[c * 4 + 3]; } }
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      hcam.updateProjectionMatrix(); if (n > 1) mueveP(hcam.projectionMatrix);
      renderer.setRenderTarget(una); renderer.setClearColor(0, 1); renderer.clear();
      renderer.render(scene, cam); if (!LIMPIO) { renderer.clearDepth(); renderer.render(hud, hcam); }
      mSuma.uniforms.a.value = una.texture; mSuma.uniforms.k.value = 1 / n; pinta(mSuma, acum);
      renderer.getContext().flush();
    }
    let src = acum, sw = W, sh = H;
    niveles.forEach(([x, y], i) => {
      mBaja.uniforms.a.value = src.texture; mBaja.uniforms.px.value.set(1 / sw, 1 / sh).multiplyScalar(2); mBaja.uniforms.corte.value = i === 0 ? 0.95 : 0; pinta(mBaja, x);
      sw = x.width; sh = x.height;
      mGauss.uniforms.a.value = x.texture; mGauss.uniforms.d.value.set(1 / sw, 0); pinta(mGauss, y);
      mGauss.uniforms.a.value = y.texture; mGauss.uniforms.d.value.set(0, 1 / sh); pinta(mGauss, x);
      src = x;
    });
    post.semilla.value = Math.round(t * FPS) % 997;
    pinta(mFin, null);
  }
  return { renderer, scene, cam, hud, hcam, lente, post, dibuja };
}

/* ---------- Textos ---------- */
const lienzo = document.createElement('canvas').getContext('2d');
const VT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FT = `uniform sampler2D map;uniform vec2 px;uniform float borr,op,luz,bar;uniform vec3 color,color2;varying vec2 vUv;
  void main(){float m=0.;if(borr<.4){m=texture2D(map,vUv).r;}else{float t=0.;for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.),a=float(i)*2.399963;float w=1.-r*.55;m+=texture2D(map,vUv+vec2(cos(a),sin(a))*r*borr*px).r*w;t+=w;}m/=t;}
  float s=smoothstep(.16,0.,abs(vUv.x+vUv.y*.18-bar));vec3 c=mix(color2,color,smoothstep(.2,.75,vUv.y))*(luz+s*1.2);gl_FragColor=vec4(c,m*op);}`;
/** Una palabra como plano con su textura. tam en píxeles de vídeo. */
export function palabra(txt, { fuente = 'Titulo', tam = 120, peso = 500, color = 0xfff5ea, color2 = color, esp = -0.02 } = {}) {
  const S = 1.5, font = `${peso} ${tam * S}px ${fuente}`;
  lienzo.font = font; lienzo.letterSpacing = `${esp * tam * S}px`;
  const m = lienzo.measureText(txt), av = m.width / S, pad = tam * 0.5, w = Math.ceil(av + pad * 2), h = Math.ceil(tam * 1.5 + pad);
  const c = document.createElement('canvas'); c.width = w * S; c.height = h * S;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.font = font; g.letterSpacing = `${esp * tam * S}px`; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.fillText(txt, pad * S, (h / 2 + tam * 0.34) * S);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 4;
  const u = { map: { value: map }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, borr: { value: 0 }, op: { value: 1 }, luz: { value: 1.06 }, bar: { value: -2 }, color: { value: new THREE.Color(color) }, color2: { value: new THREE.Color(color2) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VT, fragmentShader: FT, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  mesh.userData = { av, u, tam };
  return mesh;
}
const COBRE = { fuente: 'Cursiva', color: 0xf6c79c, color2: 0xc47a48 };
/** Bloque de texto centrado: líneas separadas por |, y *cursiva en cobre*. Aparece palabra a palabra con desenfoque y se va hacia arriba. */
export function texto(hud, cad, { y = 0, x = 0, tam = 120, alto = 1.08, t0, t1 = 99, paso = 0.07, peso = 500, fuente = 'Titulo', color, sale = 0.32, dur = 0.7, esp, cobre } = {}) {
  const g = new THREE.Group(), todas = []; hud.add(g);
  const lineas = cad.split('|');
  lineas.forEach((ln, li) => {
    const ps = []; let cur = false;
    for (const trozo of ln.split(/(\*)/)) { if (trozo === '*') { cur = !cur; continue; } for (const w of trozo.split(' ').filter(Boolean)) ps.push(palabra(w, { fuente, tam, peso, ...(color !== undefined && { color }), ...(esp !== undefined && { esp }), ...(cur && COBRE), ...(cur && cobre) })); }
    const hueco = tam * 0.235, ancho = ps.reduce((s, p) => s + p.userData.av, 0) + hueco * (ps.length - 1);
    if (ancho > 960) console.warn('texto ancho', cad, Math.round(ancho));
    let px = -ancho / 2;
    for (const p of ps) { p.userData.x = px + p.userData.av / 2; p.userData.y = -((li - (lineas.length - 1) / 2) * tam * alto); px += p.userData.av + hueco; g.add(p); todas.push(p); }
  });
  g.position.set(x, y, 0);
  return (t) => {
    g.visible = t > t0 - 0.02 && t < t1 + sale + 0.1;
    if (!g.visible) return;
    todas.forEach((p, i) => {
      const u = p.userData, a = tr(t, t0 + i * paso, t0 + i * paso + dur), e = out(a), s = inn(tr(t, t1 + i * 0.02, t1 + sale + i * 0.02));
      p.position.set(u.x, u.y - (1 - e) * u.tam * 0.75 + s * u.tam * 0.9, (1 - e) * -260 + s * 220 + (t - t0) * 9);
      p.rotation.x = (1 - e) * -0.9 + s * 0.5;
      u.u.borr.value = (1 - out3(a)) * 26 + s * 30; u.u.op.value = lim(a * 2.4) * (1 - s);
      u.u.bar.value = mez(-0.6, 1.8, tr(t, t0 + 0.35 + i * 0.1, t0 + 1.25 + i * 0.1));
    });
  };
}

/* ---------- Materiales y piezas ---------- */
export function ruido(n, seed, oct = 5, estira = 1) {
  const r = azar(seed), d = new Float32Array(n * n);
  for (let o = 0; o < oct; o++) {
    const f = 4 << o, fx = Math.max(1, Math.round(f / estira)), g = Float32Array.from({ length: f * fx }, r), k = 0.5 ** o;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x / n) * fx, v = (y / n) * f, i = u | 0, j = v | 0, a = io3(u - i), b = io3(v - j), i1 = (i + 1) % fx, j1 = (j + 1) % f;
      d[y * n + x] += k * mez(mez(g[j * fx + i], g[j * fx + i1], a), mez(g[j1 * fx + i], g[j1 * fx + i1], a), b);
    }
  }
  let m = 1e9, M = -1e9; for (const v of d) { if (v < m) m = v; if (v > M) M = v; }
  return d.map((v) => (v - m) / (M - m));
}
/** Huellas y rayas finas: lo que hace que un metal parezca usado y no de ordenador. */
export function mapaRugosidad(seed, base = 0.6, var_ = 0.4, rayas = 260) {
  const n = 512, d = ruido(n, seed), c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), im = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = 255 * lim(base + var_ * (d[i] - 0.4)); im.data.set([v, v, v, 255], i * 4); }
  g.putImageData(im, 0, 0);
  const r = azar(seed + 1);
  for (let i = 0; i < rayas; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + r() * 0.16})`; g.lineWidth = 0.4 + r() * 0.8; const x = r() * n, y = r() * n, a = r() * 6.28, l = 10 + r() * 90; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 8, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
export function rrect(w, h, r, S = THREE.Shape) {
  const s = new S(), x = w / 2, y = h / 2, k = r * 0.5523;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.bezierCurveTo(x - r + k, -y, x, -y + r - k, x, -y + r); s.lineTo(x, y - r); s.bezierCurveTo(x, y - r + k, x - r + k, y, x - r, y);
  s.lineTo(-x + r, y); s.bezierCurveTo(-x + r - k, y, -x, y - r + k, -x, y - r); s.lineTo(-x, -y + r); s.bezierCurveTo(-x, -y + r - k, -x + r - k, -y, -x + r, -y);
  return s;
}
export function losa(w, h, r, d, bisel = 0.03, seg = 5) {
  const g = new THREE.ExtrudeGeometry(rrect(w - bisel * 2, h - bisel * 2, Math.max(0.01, r - bisel)), { depth: d - bisel * 2, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: seg, curveSegments: 20 });
  g.translate(0, 0, -d / 2 + bisel); return g;
}
/** Plano con esquinas redondeadas y la imagen ajustada a él. */
export function placa(w, h, r) {
  const g = new THREE.ShapeGeometry(rrect(w, h, r), 20), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}
/** Letras de la tipografía de la marca con volumen. Devuelve el grupo y el centro de cada letra. */
export function rotulo(letras, txt, alto, mat, { fondo = 0.1, bisel = 0.022, sep = 0.05 } = {}) {
  const k = alto / (letras.upm * 0.7), g = new THREE.Group(), centros = []; let x = 0;
  for (const ch of txt) {
    const { a, p } = letras[ch], caminos = []; let cur = null;
    for (const [op, args] of p) {
      if (op === 'moveTo') { cur = new THREE.Path(); caminos.push(cur); cur.moveTo(...args[0]); }
      else if (op === 'lineTo') { cur.lineTo(...args[0]); }
      else if (op === 'curveTo') { cur.bezierCurveTo(...args[0], ...args[1], ...args[2]); }
      else if (op === 'qCurveTo') {
        const q = args.slice();
        if (q[q.length - 1] === null) { q.pop(); const m = [(q[0][0] + q[q.length - 1][0]) / 2, (q[0][1] + q[q.length - 1][1]) / 2]; cur = new THREE.Path(); caminos.push(cur); cur.moveTo(...m); q.push(m); }
        for (let i = 0; i < q.length - 1; i++) { const c = q[i], e = i === q.length - 2 ? q[i + 1] : [(c[0] + q[i + 1][0]) / 2, (c[1] + q[i + 1][1]) / 2]; cur.quadraticCurveTo(...c, ...e); }
      }
    }
    // Contornos solapados y huecos: el sentido de giro dice cuál es cuál
    const formas = [], huecos = [], pts = caminos.map((c) => c.getPoints(14)), area = pts.map((q) => THREE.ShapeUtils.area(q)), mayor = area.reduce((m, v) => (Math.abs(v) > Math.abs(m) ? v : m), 0);
    pts.forEach((q, i) => (Math.sign(area[i]) === Math.sign(mayor) ? formas : huecos).push(q));
    const dentro = (p0, q) => { let r = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i].y > p0.y) !== (q[j].y > p0.y) && p0.x < ((q[j].x - q[i].x) * (p0.y - q[i].y)) / (q[j].y - q[i].y) + q[i].x) r = !r; return r; };
    const ss = formas.map((q) => { const s = new THREE.Shape(q.map((v) => v.clone().multiplyScalar(k))); for (const hq of huecos) if (dentro(hq[0], q)) s.holes.push(new THREE.Path(hq.map((v) => v.clone().multiplyScalar(k)))); return s; });
    const geo = new THREE.ExtrudeGeometry(ss, { depth: fondo, bevelEnabled: true, bevelThickness: bisel, bevelSize: 0.009, bevelOffset: 0, bevelSegments: 4, curveSegments: 14 });
    const m = new THREE.Mesh(geo, mat); m.position.x = x; m.castShadow = m.receiveShadow = true; g.add(m); centros.push(x + (a * k) / 2); x += a * k + alto * sep;
  }
  const an = x - alto * sep; g.children.forEach((m) => { m.position.x -= an / 2; m.position.y = -alto / 2; });
  return { g, ancho: an, centros: centros.map((c) => c - an / 2) };
}
/** Luces de una calle de noche, desenfocadas: discos de lente a distintas distancias. */
export function bokeh(n, seed, zona, colores) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,.62)'); gr.addColorStop(0.8, 'rgba(255,255,255,.74)'); gr.addColorStop(0.93, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c), r = azar(seed), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), n), o = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const z = mez(zona[4], zona[5], r()); o.position.set(mez(zona[0], zona[1], r()), mez(zona[2], zona[3], r() ** 1.3), z); o.scale.setScalar((0.5 + r() ** 2 * 1.9) * (zona[6] ?? 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    im.setColorAt(i, col.set(colores[(r() * colores.length) | 0]).multiplyScalar(0.05 + r() ** 2.4 * 0.5));
  }
  im.frustumCulled = false; return im;
}
