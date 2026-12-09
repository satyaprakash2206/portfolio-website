import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

const JarScene = lazy(() => import('./JarScene'));

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function JarDrawing() {
  return (
    <svg className="jar-drawing" viewBox="0 0 320 360" role="img" aria-label="Illustration of a glass jar filled with data">
      <ellipse cx="170" cy="330" rx="120" ry="16" fill="none" stroke="#0E1525" strokeWidth="2" strokeDasharray="6 7" />
      <path d="M86 120 Q80 96 108 92 L212 92 Q240 96 234 120 L246 300 Q246 326 220 326 L100 326 Q74 326 74 300 Z" fill="#E4F7FB" stroke="#0E1525" strokeWidth="5" />
      <path d="M78 210 L242 210 L246 300 Q246 326 220 326 L100 326 Q74 326 74 300 Z" fill="#4FC9E0" stroke="#0E1525" strokeWidth="4" />
      <rect x="112" y="226" width="96" height="48" rx="4" fill="#F6F1E3" stroke="#0E1525" strokeWidth="4" />
      <text x="160" y="255" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="15" fill="#0E1525">DATA LAKE</text>
      <rect x="140" y="150" width="20" height="20" fill="#F5C451" stroke="#0E1525" strokeWidth="3" transform="rotate(14 150 160)" />
      <rect x="176" y="120" width="18" height="18" fill="#A78BFA" stroke="#0E1525" strokeWidth="3" transform="rotate(-20 185 129)" />
      <rect x="110" y="180" width="16" height="16" fill="#7DE3F4" stroke="#0E1525" strokeWidth="3" />
      <rect x="96" y="44" width="150" height="26" rx="8" fill="#F5C451" stroke="#0E1525" strokeWidth="5" transform="rotate(-10 170 57)" />
      <path d="M100 130 L104 290" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

const streams = [
  { label: 'equity records / day', total: 70, unit: 'M+', color: 'amber' },
  { label: 'position records per risk run', total: 10, unit: 'M+', color: 'cyan' },
  { label: 'financial documents processed', total: 300, unit: 'K+', color: 'violet' }
];

function canUseWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export default function DataJar({ reduced }: { reduced: boolean }) {
  const section = useRef<HTMLElement>(null);
  const level = useRef(reduced ? 0.75 : 0.05);
  const [fill, setFill] = useState(reduced ? 1 : 0);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const [webgl] = useState(() => !reduced && canUseWebGL());

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    if (reduced) return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVis); };
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height * 0.9)));
      level.current = 0.05 + p * 0.85;
      setFill(Math.round(p * 100) / 100);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  const live = !reduced && webgl;

  return (
    <section id="lake" ref={section} className="section lake">
      <div className="paper">
        <div className="lake-copy">
          <p className="mono-eyebrow ink">THE DATA LAKE, HAND-DRAWN</p>
          <h2>Every pipeline<br />fills something.</h2>
          <p className="paper-body">Records stream in from markets, risk systems and documents. My job is to land every one of them, clean and queryable, without spilling a drop. Scroll to fill the jar.</p>
          <ul className="streams">
            {streams.map((s) => (
              <li key={s.label}>
                <span className={`stream-swatch sw-${s.color}`} aria-hidden="true" />
                <strong aria-hidden="true">{Math.round(s.total * fill)}{s.unit}</strong>
                <span className="sr-only">{s.total}{s.unit}</span>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="jar-stage" aria-hidden={live ? 'true' : undefined}>
          {live ? (
            <SceneBoundary fallback={<JarDrawing />}>
              <Suspense fallback={<JarDrawing />}>
                <JarScene level={level} paused={!(inView && tabVisible)} />
              </Suspense>
            </SceneBoundary>
          ) : (
            <JarDrawing />
          )}
          <span className="jar-meter" aria-hidden="true"><i style={{ height: `${Math.round(fill * 100)}%` }} /></span>
        </div>
      </div>
    </section>
  );
}
