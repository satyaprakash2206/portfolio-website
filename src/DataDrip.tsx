import { useEffect, useRef, type MutableRefObject } from 'react';

const MAX_DRIPS = 8;
const MAX_DROPS = 16;

const vertex = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// Metaball liquid: a wavy band along the top edge, tapered drips hanging from it,
// and free-falling drops. Pixels where the summed field passes 1.0 are "liquid".
const fragment = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uEdge;
uniform float uFade;
uniform vec4 uDrips[${MAX_DRIPS}];
uniform vec3 uDrops[${MAX_DROPS}];

float edgeAt(float x) {
  float taper = smoothstep(0.0, 140.0 * uFade, x);
  return (uEdge + 7.0 * sin(x * 0.011 + uTime * 0.7) + 4.0 * sin(x * 0.029 - uTime * 1.2)) * taper;
}

float field(vec2 p) {
  float edge = edgeAt(p.x);
  float dt = max(p.y - edge, 0.0);
  float k = 16.0 * uFade;
  float f = (k / (dt + k)) * (k / (dt + k));
  for (int i = 0; i < ${MAX_DRIPS}; i++) {
    vec4 d = uDrips[i];
    if (d.y < 0.5) continue;
    vec2 a = vec2(d.x, edgeAt(d.x) - 4.0);
    vec2 b = vec2(d.x, a.y + d.y);
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    float r = mix(d.w, d.z, h * h);
    // pinch the neck just above the tip so drops look like they are about to fall
    r *= 1.0 - 0.45 * smoothstep(0.55, 0.85, h) * (1.0 - smoothstep(0.85, 1.0, h));
    float dist = length(pa - ba * h);
    f += (r * r) / (dist * dist + 1.0);
  }
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    vec3 d = uDrops[i];
    if (d.z < 0.5) continue;
    vec2 q = p - d.xy;
    q.y *= 0.82;
    f += (d.z * d.z) / (dot(q, q) + 1.0);
  }
  return f;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float f = field(p);
  float alpha = smoothstep(0.92, 1.08, f);
  if (alpha <= 0.0) discard;
  float e = 2.0;
  float gx = field(p + vec2(e, 0.0)) - field(p - vec2(e, 0.0));
  float gy = field(p + vec2(0.0, e)) - field(p - vec2(0.0, e));
  vec3 n = normalize(vec3(-gx, -gy, 0.35));
  vec3 L = normalize(vec3(-0.45, -0.7, 0.6));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 36.0);
  float depth = clamp(p.y / uRes.y, 0.0, 1.0);
  vec3 bright = vec3(0.49, 0.89, 0.96);
  vec3 deep = vec3(0.07, 0.24, 0.40);
  vec3 col = mix(bright, deep, 0.35 + depth * 0.5);
  col = mix(deep * 0.8, col, 0.45 + 0.55 * diff);
  col += vec3(0.85, 0.98, 1.0) * spec * 0.9;
  col += vec3(0.49, 0.89, 0.96) * smoothstep(1.0, 1.25, f) * (1.0 - smoothstep(1.25, 2.4, f)) * 0.18;
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

type Drip = { fx: number; len: number; max: number; speed: number; rTop: number; rTip: number; wait: number };
type Drop = { x: number; y: number; vy: number; r: number };

function rand(a: number, b: number) { return a + Math.random() * (b - a); }

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
  return s;
}

export default function DataDrip({ progress }: { progress: MutableRefObject<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const gl = el.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return;
    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    } catch {
      return;
    }
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = (n: string) => gl.getUniformLocation(program, n);
    const uRes = u('uRes'), uTime = u('uTime'), uEdge = u('uEdge'), uFade = u('uFade'), uDrips = u('uDrips'), uDrops = u('uDrops');

    const columns = [0.1, 0.24, 0.37, 0.52, 0.64, 0.77, 0.9, 0.97];
    const drips: Drip[] = columns.map((fx) => ({ fx, len: rand(0, 60), max: rand(70, 200), speed: rand(8, 22), rTop: rand(14, 22), rTip: rand(9, 14), wait: rand(0, 2.5) }));
    let drops: Drop[] = [];
    const mouse = { x: -999, y: -999 };
    let w = 0, h = 0, dpr = 1, frame = 0, last = performance.now(), visible = true;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      w = el.clientWidth; h = el.clientHeight;
      el.width = Math.max(1, Math.round(w * dpr)); el.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, el.width, el.height);
    };
    const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); } });
    const ro = new ResizeObserver(resize);

    const dripData = new Float32Array(MAX_DRIPS * 4);
    const dropData = new Float32Array(MAX_DROPS * 3);

    const tick = (now: number): void => {
      frame = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = progress.current;
      const mobile = w < 760;
      const edge = 26 + p * 70;
      drips.forEach((d, i) => {
        const x = d.fx * w;
        if (mobile && i % 2) { dripData.set([x, 0, 0, 0], i * 4); return; }
        if (d.wait > 0) { d.wait -= dt; }
        else {
          const near = Math.abs(mouse.x - x) < 70 && mouse.y < edge + d.len + 120;
          d.len += d.speed * dt * (1 + p * 5) * (near ? 2.4 : 1);
          const limit = d.max + p * 260;
          if (d.len > limit) {
            if (drops.length < MAX_DROPS) drops.push({ x, y: edge + d.len, vy: 30, r: d.rTip * 1.05 });
            d.len = rand(8, 26);
            d.max = rand(70, 200);
            d.wait = rand(0.2, 1.6) / (1 + p * 3);
          }
        }
        const swell = 1 + Math.min(1, d.len / (d.max + 1)) * 0.25 + (Math.abs(mouse.x - x) < 70 ? 0.2 : 0);
        dripData.set([x * dpr, d.len * dpr, d.rTip * swell * dpr, d.rTop * dpr], i * 4);
      });
      drops = drops.filter((d) => d.y < h + 60);
      drops.forEach((d) => { d.vy += 980 * dt; d.y += d.vy * dt; });
      dropData.fill(0);
      drops.forEach((d, i) => dropData.set([d.x * dpr, d.y * dpr, d.r * dpr], i * 3));

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, el.width, el.height);
      gl.uniform1f(uTime, now / 1000);
      gl.uniform1f(uEdge, edge * dpr);
      gl.uniform1f(uFade, dpr);
      gl.uniform4fv(uDrips, dripData);
      gl.uniform3fv(uDrops, dropData);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      frame = requestAnimationFrame(tick);
    };

    resize();
    ro.observe(el);
    io.observe(el);
    window.addEventListener('pointermove', onMove, { passive: true });
    const onVis = () => { if (!document.hidden && visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    document.addEventListener('visibilitychange', onVis);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [progress]);

  return <canvas ref={canvas} className="data-drip" aria-hidden="true" />;
}
