import { Component, lazy, Suspense, useEffect, useRef, useState, type MutableRefObject, type PointerEvent, type ReactNode } from 'react';
import { studies, type Category } from './data';
import type { PlanetId } from './GalaxyScene';

const GalaxyScene = lazy(() => import('./GalaxyScene'));

function canUseWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function StaticGalaxy() {
  return (
    <div className="static-galaxy" aria-hidden="true">
      <div className="sg-plane">
        <span className="sg-ring sg-ring-3"><i className="sg-planet sg-violet" /></span>
        <span className="sg-ring sg-ring-2"><i className="sg-planet sg-cyan" /></span>
        <span className="sg-ring sg-ring-1"><i className="sg-planet sg-amber" /></span>
      </div>
      <span className="sg-core" />
    </div>
  );
}

const chips: { label: string; stack: string; category: Category; pos: string }[] = [
  { label: 'Data platforms', stack: 'Spark · Iceberg', category: 'Data platforms', pos: 'chip-a' },
  { label: 'Distributed systems', stack: 'Kafka · Step Functions', category: 'Distributed systems', pos: 'chip-b' },
  { label: 'AI systems', stack: 'LangGraph · Bedrock', category: 'AI systems', pos: 'chip-c' }
];

export default function Galaxy({ reduced, choose, open, progress }: { reduced: boolean; choose: (c: Category) => void; open: (id: PlanetId) => void; progress: MutableRefObject<number> }) {
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, y: 0 });
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const [hover, setHover] = useState<PlanetId | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const visible = inView && tabVisible;
  const [webgl] = useState(() => !reduced && canUseWebGL());

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVis); };
  }, []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    start.current = { px: e.clientX, py: e.clientY, ...drag.current };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    drag.current = { x: s.x + (e.clientX - s.px) * 0.008, y: Math.max(-0.35, Math.min(0.5, s.y + (e.clientY - s.py) * 0.004)) };
  };
  const up = () => { start.current = null; };
  const hovered = studies.find((s) => s.id === hover);
  const animate = !reduced && webgl;

  return (
    <div className="galaxy" ref={root}>
      <div
        className={`galaxy-canvas ${animate ? 'is-live' : ''}`}
        aria-hidden="true"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
      >
        {animate ? (
          <SceneBoundary fallback={<StaticGalaxy />}>
            <Suspense fallback={<StaticGalaxy />}>
              <GalaxyScene onSelect={open} onHover={setHover} drag={drag} scroll={progress} paused={!visible} />
            </Suspense>
          </SceneBoundary>
        ) : (
          <StaticGalaxy />
        )}
      </div>
      {chips.map((c) => (
        <button key={c.label} className={`galaxy-chip ${c.pos}`} onClick={() => choose(c.category)}>
          <span className="chip-dot" aria-hidden="true" />
          <span className="chip-label">{c.label}</span>
          <span className="chip-stack">{c.stack}</span>
        </button>
      ))}
      <p className="galaxy-caption" aria-live="polite">
        {hovered ? <><strong>{hovered.subtitle}</strong> · click to land</> : animate ? 'Drag to orbit · click a planet to land' : 'Three systems, one galaxy'}
      </p>
    </div>
  );
}
