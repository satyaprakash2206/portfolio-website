import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';

export type PlanetId = 'async' | 'lakehouse' | 'agents';
export type GalaxySceneProps = {
  onSelect: (id: PlanetId) => void;
  onHover: (id: PlanetId | null) => void;
  drag: MutableRefObject<{ x: number; y: number }>;
  scroll: MutableRefObject<number>;
  paused: boolean;
};

const planets: { id: PlanetId; color: string; deep: string; radius: number; size: number; speed: number; phase: number; tilt: [number, number, number]; ring?: boolean }[] = [
  { id: 'async', color: '#F5C451', deep: '#6B4A0E', radius: 2.1, size: 0.24, speed: 0.34, phase: 0.6, tilt: [0.14, 0, 0.08] },
  { id: 'lakehouse', color: '#7DE3F4', deep: '#123E5C', radius: 3.15, size: 0.33, speed: 0.21, phase: 2.9, tilt: [-0.1, 0, -0.06], ring: true },
  { id: 'agents', color: '#A78BFA', deep: '#33206B', radius: 4.25, size: 0.29, speed: 0.14, phase: 4.6, tilt: [0.06, 0, 0.16] }
];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function Stars() {
  const geometry = useMemo(() => {
    const rnd = seeded(11);
    const count = 2400;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 14 + rnd() * 40;
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      positions.set([r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);
  const ref = useRef<THREE.Points>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.008;
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.09} color="#C9D3E3" transparent opacity={0.75} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function Disk() {
  const geometry = useMemo(() => {
    const rnd = seeded(3);
    const count = 5200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const inner = new THREE.Color('#7DE3F4');
    const outer = new THREE.Color('#A78BFA');
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const arm = i % 3;
      const r = 0.75 + Math.pow(rnd(), 1.4) * 5.2;
      const spin = r * 0.95 + (arm * Math.PI * 2) / 3 + (rnd() - 0.5) * (0.9 / (r * 0.35 + 0.4));
      const spread = (rnd() - 0.5) * 0.35 * r * 0.25;
      positions.set([Math.cos(spin) * r + spread, (rnd() - 0.5) * 0.14, Math.sin(spin) * r + spread], i * 3);
      c.copy(inner).lerp(outer, Math.min(1, r / 5.5));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);
  const ref = useRef<THREE.Points>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.045;
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.035} vertexColors transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

function OrbitLine({ radius }: { radius: number }) {
  const line = useMemo(() => {
    const pts = Array.from({ length: 160 }, (_, i) => {
      const a = (i / 160) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    });
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: '#3A5078', transparent: true, opacity: 0.55 }));
  }, [radius]);
  return <primitive object={line} />;
}

function Planet({ spec, onSelect, onHover }: { spec: (typeof planets)[number]; onSelect: (id: PlanetId) => void; onHover: (id: PlanetId | null) => void }) {
  const body = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  useFrame(({ clock }) => {
    if (!body.current) return;
    const a = spec.phase + clock.getElapsedTime() * spec.speed;
    body.current.position.set(Math.cos(a) * spec.radius, 0, Math.sin(a) * spec.radius);
    body.current.rotation.y += 0.01;
    const target = hovered ? 1.35 : 1;
    body.current.scale.lerp(new THREE.Vector3(target, target, target), 0.12);
  });
  return (
    <group rotation={spec.tilt}>
      <OrbitLine radius={spec.radius} />
      <group
        ref={body}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); onHover(spec.id); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); onHover(null); document.body.style.cursor = ''; }}
        onClick={(e) => { e.stopPropagation(); onSelect(spec.id); }}
      >
        <mesh>
          <sphereGeometry args={[spec.size, 48, 48]} />
          <meshStandardMaterial color={spec.color} emissive={spec.deep} emissiveIntensity={0.9} roughness={0.45} metalness={0.1} />
        </mesh>
        <mesh scale={1.35}>
          <sphereGeometry args={[spec.size, 32, 32]} />
          <meshBasicMaterial color={spec.color} transparent opacity={hovered ? 0.22 : 0.1} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.BackSide} />
        </mesh>
        {spec.ring && (
          <mesh rotation={[Math.PI / 2.4, 0, 0]}>
            <ringGeometry args={[spec.size * 1.5, spec.size * 2.2, 64]} />
            <meshBasicMaterial color={spec.color} transparent opacity={0.45} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(232,253,255,1)');
  g.addColorStop(0.18, 'rgba(125,227,244,.55)');
  g.addColorStop(0.45, 'rgba(125,227,244,.12)');
  g.addColorStop(1, 'rgba(125,227,244,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function Core() {
  const glow = useRef<THREE.Sprite>(null);
  const texture = useMemo(glowTexture, []);
  useFrame(({ clock }) => {
    if (glow.current) glow.current.scale.setScalar(3.2 + Math.sin(clock.getElapsedTime() * 1.4) * 0.18);
  });
  return (
    <group>
      <pointLight color="#BFF6FF" intensity={28} distance={14} decay={1.6} />
      <mesh>
        <sphereGeometry args={[0.24, 64, 64]} />
        <meshBasicMaterial color="#E8FDFF" />
      </mesh>
      <sprite ref={glow}>
        <spriteMaterial map={texture} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}

function System(props: GalaxySceneProps) {
  const group = useRef<THREE.Group>(null);
  const { camera, pointer } = useThree();
  useFrame(() => {
    const g = group.current;
    if (g) {
      g.rotation.y += (props.drag.current.x - g.rotation.y) * 0.08;
      g.rotation.x += (0.42 + props.drag.current.y - g.rotation.x) * 0.08;
    }
    const s = props.scroll.current;
    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (1.4 + pointer.y * 0.5 + s * 2.6 - camera.position.y) * 0.06;
    camera.position.z += (10 - s * 5.6 - camera.position.z) * 0.08;
    camera.lookAt(0, 0, 0);
  });
  return (
    <>
      <group ref={group}>
        <Disk />
        <Core />
        {planets.map((p) => <Planet key={p.id} spec={p} onSelect={props.onSelect} onHover={props.onHover} />)}
      </group>
    </>
  );
}

function FrameDriver({ paused }: { paused: boolean }) {
  const { invalidate } = useThree();
  useEffect(() => { if (!paused) invalidate(); }, [paused, invalidate]);
  return null;
}

export default function GalaxyScene(props: GalaxySceneProps) {
  return (
    <Canvas
      frameloop={props.paused ? 'never' : 'always'}
      dpr={[1, 1.75]}
      camera={{ position: [0, 1.4, 10], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => props.onHover(null)}
    >
      <ambientLight intensity={0.35} />
      <Stars />
      <System {...props} />
      <FrameDriver paused={props.paused} />
    </Canvas>
  );
}
