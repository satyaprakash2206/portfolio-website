import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber';
import { useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

const INK = '#0E1525';

/* ── illustration helpers ─────────────────────────────────────────── */

function useToonRamp() {
  return useMemo(() => {
    const t = new THREE.DataTexture(new Uint8Array([70, 150, 255]), 3, 1, THREE.RedFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }, []);
}

// Inverted-hull ink outline: draw the back faces pushed out along their normals.
function useInk(thickness: number) {
  return useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uThick: { value: thickness }, uColor: { value: new THREE.Color(INK) } },
    vertexShader: 'uniform float uThick; void main(){ vec3 p = position + normal * uThick; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 1.0); }'
  }), [thickness]);
}

function Inked({ geometry, color, ink, ramp, opacity = 1, ...rest }: { geometry: THREE.BufferGeometry; color: string; ink: THREE.Material; ramp: THREE.Texture; opacity?: number } & ThreeElements['group']) {
  return (
    <group {...rest}>
      <mesh geometry={geometry} material={ink} />
      <mesh geometry={geometry}>
        <meshToonMaterial color={color} gradientMap={ramp} transparent={opacity < 1} opacity={opacity} />
      </mesh>
    </group>
  );
}

function labelTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#F6F1E3';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(10, 10, 492, 236);
  g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeRect(28, 28, 456, 200);
  g.fillStyle = INK;
  g.textAlign = 'center';
  g.font = '700 64px "Space Grotesk", system-ui, sans-serif';
  g.fillText('DATA LAKE', 256, 118);
  g.font = '500 30px "JetBrains Mono", monospace';
  g.fillText('70M+ records / day', 256, 176);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function hatchTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.strokeStyle = INK; g.lineWidth = 3;
  for (let i = -64; i < 128; i += 12) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 2);
  return t;
}

/* ── the scene ─────────────────────────────────────────────────────── */

const FLOOR = -1.08;
const recordColors = ['#F5C451', '#7DE3F4', '#A78BFA', '#FFFFFF'];

function Jar({ level }: { level: MutableRefObject<number> }) {
  const ramp = useToonRamp();
  const ink = useInk(0.035);
  const inkThin = useInk(0.02);
  // Glass is see-through, so its outline must only draw outside the jar's silhouette:
  // a stencil mask marks the silhouette, and the glass ink skips those pixels.
  const glassInk = useMemo(() => {
    const m = ink.clone();
    m.stencilWrite = true;
    m.stencilRef = 1;
    m.stencilFunc = THREE.NotEqualStencilFunc;
    m.stencilFail = m.stencilZFail = m.stencilZPass = THREE.KeepStencilOp;
    return m;
  }, [ink]);
  const glassMask = useMemo(() => new THREE.MeshBasicMaterial({
    colorWrite: false, depthWrite: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp
  }), []);
  const sway = useRef<THREE.Group>(null);
  const liquid = useRef<THREE.Group>(null);
  const surface = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);

  const glass = useMemo(() => {
    const pts = [[0, -1.15], [0.86, -1.15], [1.04, -1.02], [1.12, -0.7], [1.13, 0.5], [1.04, 0.82], [0.82, 0.98], [0.8, 1.12], [0.9, 1.17], [0.9, 1.27], [0.8, 1.27]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(pts, 64);
    g.computeVertexNormals();
    return g;
  }, []);
  const liquidGeo = useMemo(() => new THREE.CylinderGeometry(1.04, 0.98, 1, 64, 1, true).translate(0, 0.5, 0), []);
  const surfaceGeo = useMemo(() => new THREE.CircleGeometry(1.04, 64).rotateX(-Math.PI / 2), []);
  const lidGeo = useMemo(() => new THREE.CylinderGeometry(0.98, 0.98, 0.2, 48), []);
  const knobGeo = useMemo(() => new THREE.SphereGeometry(0.17, 24, 24), []);
  const recordGeo = useMemo(() => new THREE.BoxGeometry(0.17, 0.17, 0.17), []);
  const label = useMemo(labelTexture, []);
  const hatch = useMemo(hatchTexture, []);

  const records = useMemo(() => Array.from({ length: 16 }, (_, i) => ({
    color: recordColors[i % recordColors.length],
    x: (Math.random() - 0.5) * 1.1,
    z: (Math.random() - 0.5) * 0.9,
    y: 2.2 + Math.random() * 3,
    speed: 0.8 + Math.random() * 0.8,
    spin: new THREE.Vector3(Math.random(), Math.random(), Math.random())
  })), []);
  const recordRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock, pointer }, dt) => {
    const t = clock.getElapsedTime();
    const lvl = level.current;
    if (sway.current) {
      sway.current.rotation.y += ((Math.sin(t * 0.35) * 0.35 + pointer.x * 0.45) - sway.current.rotation.y) * 0.05;
      sway.current.rotation.x += ((-pointer.y * 0.12) - sway.current.rotation.x) * 0.05;
    }
    const height = 0.12 + lvl * 1.55;
    if (liquid.current) liquid.current.scale.y = height;
    if (surface.current) {
      surface.current.position.y = FLOOR + height;
      surface.current.rotation.x = Math.sin(t * 1.8) * 0.03;
      surface.current.rotation.z = Math.cos(t * 1.5) * 0.03;
    }
    if (lid.current) {
      lid.current.position.y = 1.62 + Math.sin(t * 1.2) * 0.07 + lvl * 0.12;
      lid.current.rotation.z = -0.32 + Math.sin(t * 0.9) * 0.05;
    }
    const surfaceY = FLOOR + height;
    records.forEach((r, i) => {
      const g = recordRefs.current[i];
      if (!g) return;
      r.y -= r.speed * dt * (0.8 + lvl * 1.4);
      if (r.y < surfaceY + 0.05) { r.y = 2.0 + Math.random() * 2.2; r.x = (Math.random() - 0.5) * 1.1; }
      g.position.set(r.x, r.y, r.z);
      g.rotation.x += r.spin.x * dt * 2; g.rotation.y += r.spin.y * dt * 2;
      const inside = r.y < 1.0;
      g.scale.setScalar(inside ? 0.85 : 1);
    });
  });

  return (
    <group ref={sway} position={[0, -0.15, 0]}>
      {/* ground shadow, hatched like a pen drawing */}
      <mesh position={[0.25, FLOOR - 0.08, 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.7, 1, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial map={hatch} transparent opacity={0.35} depthWrite={false} />
      </mesh>
      {/* liquid */}
      <group ref={liquid} position={[0, FLOOR, 0]}>
        <Inked geometry={liquidGeo} color="#4FC9E0" ink={inkThin} ramp={ramp} />
      </group>
      <group ref={surface}>
        <mesh geometry={surfaceGeo}>
          <meshToonMaterial color="#B5F1FA" gradientMap={ramp} />
        </mesh>
      </group>
      {/* falling records */}
      {records.map((r, i) => (
        <group key={i} ref={(el) => { recordRefs.current[i] = el; }}>
          <Inked geometry={recordGeo} color={r.color} ink={inkThin} ramp={ramp} />
        </group>
      ))}
      {/* glass */}
      <mesh geometry={glass} material={glassMask} renderOrder={-2} />
      <mesh geometry={glass} material={glassInk} renderOrder={-1} />
      <mesh geometry={glass} renderOrder={3}>
        <meshToonMaterial color="#E4F7FB" gradientMap={ramp} transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* glints */}
      <mesh position={[-0.62, 0.15, 0.86]} rotation={[0, -0.6, 0]} renderOrder={4}>
        <planeGeometry args={[0.09, 1.25]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} depthWrite={false} />
      </mesh>
      <mesh position={[-0.44, 0.38, 0.99]} rotation={[0, -0.45, 0]} renderOrder={4}>
        <planeGeometry args={[0.05, 0.55]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.7} depthWrite={false} />
      </mesh>
      {/* label sticker */}
      <group position={[0.1, -0.35, 1.13]} rotation={[0, 0.08, -0.04]}>
        <mesh renderOrder={5}>
          <planeGeometry args={[1.32, 0.66]} />
          <meshBasicMaterial map={label} />
        </mesh>
      </group>
      {/* floating lid */}
      <group ref={lid} position={[0.25, 2.0, 0]}>
        <Inked geometry={lidGeo} color="#F5C451" ink={ink} ramp={ramp} />
        <Inked geometry={knobGeo} color="#F5C451" ink={ink} ramp={ramp} position={[0, 0.2, 0]} />
      </group>
    </group>
  );
}

export default function JarScene({ level, paused }: { level: MutableRefObject<number>; paused: boolean }) {
  return (
    <Canvas frameloop={paused ? 'never' : 'always'} dpr={[1, 1.75]} camera={{ position: [0, 0.7, 7], fov: 36 }} gl={{ antialias: true, alpha: true, stencil: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[-3, 4, 5]} intensity={2.2} />
      <Jar level={level} />
    </Canvas>
  );
}
