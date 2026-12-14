/**
 * Alas de plumas dibujadas con líneas, el motivo de la tarjeta de visita.
 * WebGL2 directo, sin bibliotecas: pesa 3 KB en vez de 130. La CPU solo actualiza unos números por fotograma.
 */
const VERT = `#version 300 es
in vec4 aShape;   // x, y en la pluma, u a lo largo, t en la barba
in vec4 aFeather; // ángulo, lado, orden (0-1), azar
in float aCopper;
uniform float uTime, uOpen, uAspect, uScale, uLift;
uniform vec2 uPointer, uTilt;
out vec4 v; // alfa, brillo, cobre, t
void main() {
  float side = aFeather.y, order = aFeather.z, rnd = aFeather.w, u = aShape.z;
  float open = clamp(uOpen * 1.5 - order * 0.5, 0.0, 1.0);
  open = 1.0 - pow(1.0 - open, 3.0);
  float breathe = sin(uTime * 0.55 + order * 2.2) * 0.035;
  float flutter = sin(uTime * 1.1 + u * 3.2 + rnd * 6.28) * 0.03 * u * u;
  float ang = mix(-1.15, aFeather.x, open) + breathe + flutter;
  float bend = (0.34 + rnd * 0.16) * u * u;         // curvatura de la pluma
  vec2 p = vec2(aShape.x, aShape.y * (0.55 + 0.45 * open) - bend * aShape.x * 0.42);
  float c = cos(ang), s = sin(ang);
  vec3 q = vec3(side * (p.x * c - p.y * s + 0.25), p.x * s + p.y * c - 0.9, -order * 1.5 + sin(u * 2.4 + order * 3.0) * 0.55 - abs(aShape.y) * 0.5);
  // Giro del grupo, escala y cámara en (0, 0.35, 9) con 36° de campo
  float cy = cos(uTilt.x), sy = sin(uTilt.x), cx = cos(uTilt.y), sx = sin(uTilt.y);
  q *= uScale;
  q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);
  q = vec3(q.x, q.y * cx - q.z * sx, q.y * sx + q.z * cx);
  q += vec3(0.0, uLift - 0.35, -9.0);
  float f = 3.0776835;                               // 1 / tan(18°)
  vec4 clip = vec4(q.x * f / uAspect, q.y * f, -q.z * 1.004 - 0.2, -q.z);
  vec2 d = clip.xy / clip.w - uPointer;
  d.x *= uAspect;
  v = vec4((1.0 - aShape.w * 0.72) * smoothstep(0.02, 0.2, u) * (0.4 + 0.6 * open), exp(-dot(d, d) * 5.5), aCopper, aShape.w);
  gl_Position = clip;
}`;
const FRAG = `#version 300 es
precision mediump float;
in vec4 v;
out vec4 o;
void main() {
  vec3 col = mix(vec3(0.10, 0.15, 0.52), vec3(0.34, 0.44, 0.98), v.w * 0.55);
  col = mix(col, vec3(0.92, 0.62, 0.40), clamp(v.z * 0.85 + v.y * 0.9, 0.0, 1.0));
  o = vec4(col, v.x * (0.8 + v.y * 0.12 + v.z * 0.2));
}`;

function geometry(feathers: number, barbs: number): { data: Float32Array; n: number } {
  const out: number[] = [];
  const rnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  for (const side of [-1, 1]) for (let f = 0; f < feathers; f++) {
    const order = f / (feathers - 1), r = rnd(f + 1);
    const ang = -0.42 + order * 1.98, len = 6.9 - order * 2.3 + r * 0.7, wide = 0.82 + (1 - order) * 0.25;
    const put = (x: number, y: number, u: number, t: number, c: number) => out.push(x, y, u, t, ang, side, order, r, c);
    const shaft = f % 3 === 1 ? 1 : 0.12;
    for (let i = 0; i < 36; i++) for (const k of [i, i + 1]) put((k / 36) * len, 0, k / 36, 0, shaft);
    for (let i = 4; i < barbs; i++) {
      const u = i / barbs, w = wide * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.8) + 0.04;
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) for (const j of [k, k + 1]) {
        const t = j / 4;
        put(u * len + w * (t * 1.05 + t * t * 0.45), s * w * (t - t * t * 0.28), Math.min(1, u + t * 0.08), t, 0);
      }
    }
  }
  return { data: new Float32Array(out), n: out.length / 9 };
}

export interface Wings { render(time: number): void; size(w: number, h: number, dpr: number): void; pointer(x: number, y: number): void; open(k: number): void; tilt(x: number, y: number): void }

export function createWings(canvas: HTMLCanvasElement, dense = true): Wings {
  // Sin suavizado por hardware: en tarjetas integradas es lo que más cuesta. En su lugar se dibuja a más tamaño.
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) throw new Error('Sin WebGL2');
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'WebGL');
  gl.useProgram(prog);
  const { data, n } = geometry(dense ? 12 : 9, dense ? 150 : 84);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  ([['aShape', 4, 0], ['aFeather', 4, 16], ['aCopper', 1, 32]] as const).forEach(([name, size, at]) => {
    const i = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, 36, at);
  });
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const at = { time: u('uTime'), open: u('uOpen'), aspect: u('uAspect'), scale: u('uScale'), lift: u('uLift'), pointer: u('uPointer'), tilt: u('uTilt') };
  gl.uniform2f(at.pointer, 9, 9);
  return {
    render(time) { gl.uniform1f(at.time, time); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.LINES, 0, n); },
    size(w, h, dpr) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const a = w / h;
      gl.uniform1f(at.aspect, a);
      gl.uniform1f(at.scale, Math.min(1.12, Math.max(0.62, a / 1.75)));
      gl.uniform1f(at.lift, a < 1 ? 0.7 : 0);
    },
    pointer(x, y) { gl.uniform2f(at.pointer, x, y); },
    open(k) { gl.uniform1f(at.open, k); },
    tilt(x, y) { gl.uniform2f(at.tilt, x, y); },
  };
}
