import React, { useEffect, useRef, useState, type PointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Check, Copy, Download, Linkedin, Mail, MapPin, Menu, Minus, Plus, X } from 'lucide-react';
import { categories, experience, skillGroups, studies, type Category, type Study } from './data';
import Galaxy from './Galaxy';
import DataDrip from './DataDrip';
import DataJar from './DataJar';
import CaseStudy from './CaseStudy';
import './galaxy.css';

const resume = `${import.meta.env.BASE_URL}Satya_Tadisetti_Resume.pdf`;
const linkedin = 'https://www.linkedin.com/in/satya-tadisetti-6847b416a/';
const email = 'tsprakash2206@gmail.com';
const nav = [['work', 'Systems'], ['trajectory', 'Trajectory'], ['stack', 'Stack'], ['contact', 'Contact']];
const metrics = [
  { value: '20×', label: 'throughput on investment analysis' },
  { value: '70M+', label: 'equity records processed daily' },
  { value: '300TB', label: 'unstructured text engineered' },
  { value: '80%', label: 'faster research with AI agents' }
];
const planetHue: Record<string, string> = { async: 'amber', lakehouse: 'cyan', agents: 'violet' };
const companyShort = ['V', 'PSU', 'FB', 'A'];

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === 'touch') return;
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.setProperty('--rx', `${y * -10}deg`);
  e.currentTarget.style.setProperty('--ry', `${x * 12}deg`);
}
function untilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
}

function Constellation({ seed, count }: { seed: number; count: number }) {
  const pts = Array.from({ length: count }, (_, i) => {
    const a = seed * 1.7 + i * 2.39996;
    const r = 18 + ((i * 37 + seed * 11) % 26);
    return [60 + Math.cos(a) * r * 1.6, 50 + Math.sin(a) * r * 0.9];
  });
  return (
    <svg className="constellation" viewBox="0 0 120 100" aria-hidden="true">
      <polyline points={pts.map((p) => p.join(',')).join(' ')} />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 0 ? 2.6 : 1.6} />)}
    </svg>
  );
}

export function App() {
  const [filter, setFilter] = useState<Category>('All work');
  const [study, setStudy] = useState<Study | null>(null);
  const [expanded, setExpanded] = useState<number | null>(0);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('home');
  const [copied, setCopied] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const workRef = useRef<HTMLElement>(null);
  const heroP = useRef(0);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const spy = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-35% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
    const reveal = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); reveal.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));
    return () => { spy.disconnect(); reveal.disconnect(); };
  }, []);
  useEffect(() => {
    const track = document.querySelector<HTMLElement>('.hero-track');
    if (reduced) { heroP.current = 0; track?.style.setProperty('--p', '0'); return; }
    let frame = 0;
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      if (track) {
        const r = track.getBoundingClientRect();
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        heroP.current = p;
        track.style.setProperty('--p', p.toFixed(4));
      }
      document.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) return;
        // 0 when the element's top enters the bottom of the viewport, 1 once it reaches 25% from the top
        el.style.setProperty('--s', clamp((vh - r.top) / (vh * 0.75)).toFixed(4));
        // 0→1 across the element's full pass through the viewport centre
        el.style.setProperty('--t', clamp((vh * 0.6 - r.top) / Math.max(1, r.height)).toFixed(4));
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, [reduced]);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); document.getElementById('menu-toggle')?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  const choose = (c: Category) => { setFilter(c); workRef.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }); };
  const open = (s: Study) => { triggerRef.current = document.activeElement as HTMLElement; setStudy(s); };
  const close = () => { setStudy(null); triggerRef.current?.focus(); };
  const openById = (id: string) => { const s = studies.find((x) => x.id === id); if (s) open(s); };
  async function copy() {
    try { await navigator.clipboard.writeText(email); setCopied(true); window.setTimeout(() => setCopied(false), 2200); }
    catch { window.location.href = `mailto:${email}`; }
  }
  const shown = studies.filter((s) => filter === 'All work' || s.category === filter);

  return (
    <>
      <div className="starfield" aria-hidden="true" />
      <a className="skip-link" href="#work">Skip to selected work</a>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Satya, back to top">satya<span>■</span></a>
        <nav aria-label="Main navigation" className={menu ? 'open' : ''}>
          {nav.map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} onClick={() => setMenu(false)}>{label}</a>)}
        </nav>
        <a className="pill pill-cyan header-resume" href={resume} target="_blank" rel="noreferrer">resume.pdf <Download size={14} /></a>
        <button id="menu-toggle" className="menu-toggle" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={20} /> : <Menu size={20} />}</button>
      </header>

      <main>
        <div className={`hero-track ${reduced ? 'is-static' : ''}`}>
        <section id="home" className="hero">
          <div className="hero-copy">
            <p className="mono-eyebrow">SENIOR DATA ENGINEER · VANGUARD</p>
            <h1>Every system<br />is a <span className="accent">galaxy</span><br />of data.</h1>
            <p className="lede">I'm Satya Tadisetti. I build the platforms, pipelines and AI agents that turn financial data into decisions. Drag the galaxy to explore how they connect.</p>
            <div className="hero-actions">
              <a className="pill pill-light" href="#work">Explore the galaxy <ArrowDown size={16} /></a>
              <a className="pill pill-ghost" href={resume} download>Download resume <Download size={15} /></a>
            </div>
          </div>
          <Galaxy reduced={reduced} choose={choose} open={openById} progress={heroP} />
          {!reduced && <DataDrip progress={heroP} />}
          {!reduced && (
            <div className="dive" aria-hidden="true">
              <p className="mono-eyebrow">ENTERING THE GALAXY</p>
              <p className="dive-line">Every point of light is a record.<br /><span className="accent">70M+</span> of them move every day.</p>
            </div>
          )}
          {!reduced && <span className="scroll-cue" aria-hidden="true"><i />Scroll to dive in</span>}
        </section>
        </div>

        <div className="metrics" data-reveal data-scroll>
          {metrics.map((m) => <div key={m.label} className="metric"><strong>{m.value}</strong><span>{m.label}</span></div>)}
        </div>

        <DataJar reduced={reduced} />

        <section id="work" ref={workRef} className="section">
          <div className="section-head" data-reveal>
            <div>
              <p className="mono-eyebrow violet">SELECTED SYSTEMS</p>
              <h2>Each project is a planet.<br /><span className="muted">Click one to land.</span></h2>
            </div>
            <div className="filters" role="group" aria-label="Filter selected work">
              {categories.map((c) => <button key={c} aria-pressed={c === filter} onClick={() => setFilter(c)}>{c}</button>)}
            </div>
          </div>
          <div className="planets" data-scroll data-reveal>
            {shown.map((s, i) => (
              <button
                key={s.id}
                className={`planet-card hue-${planetHue[s.id]}`}
                style={{ '--i': i } as React.CSSProperties}
                onPointerMove={reduced ? undefined : tilt}
                onPointerLeave={untilt}
                onClick={() => open(s)}
                aria-label={`Read case study: ${s.subtitle}`}
              >
                <span className="orb" aria-hidden="true"><i /></span>
                <span className="card-kind">{s.category}</span>
                <span className="card-metric">{s.metric}</span>
                <span className="card-metric-label">{s.metricLabel}</span>
                <span className="card-title">{s.subtitle}</span>
                <span className="card-tags">{s.tags.join(' · ')}</span>
                <span className="card-land">Land on this system <ArrowUpRight size={16} /></span>
              </button>
            ))}
          </div>
          <p className="footnote">Architecture models are conceptual, based on my professional work. They don't reproduce internal implementation details.</p>
        </section>

        <section id="trajectory" className="section trajectory">
          <div className="trajectory-intro" data-reveal>
            <div className="mini-orbit" aria-hidden="true">
              <span className="mo-ring" /><span className="mo-ring mo-ring-2" />
              <span className="mo-core">{expanded === null ? 'ST' : companyShort[expanded]}</span>
            </div>
            <p className="mono-eyebrow">TRAJECTORY</p>
            <h2>Six years in orbit<br /><span className="muted">around data.</span></h2>
            <p className="body-muted">From banking infrastructure to investment intelligence, each stop added a new layer to the stack.</p>
            <a className="text-link" href={resume} target="_blank" rel="noreferrer">View full resume <ArrowUpRight size={15} /></a>
          </div>
          <ol className="timeline" data-scroll>
            {experience.map((e, i) => (
              <li key={e.company} className={expanded === i ? 'open' : ''} data-reveal>
                <button className="timeline-toggle" aria-expanded={expanded === i} aria-controls={`exp-${i}`} onClick={() => setExpanded(expanded === i ? null : i)}>
                  <span className="node" aria-hidden="true" />
                  <span className="t-head">
                    <span className="t-date">{e.date}</span>
                    <span className="t-company">{e.company}</span>
                    <span className="t-role">{e.role}</span>
                  </span>
                  {expanded === i ? <Minus size={18} /> : <Plus size={18} />}
                </button>
                <div id={`exp-${i}`} className="t-detail" hidden={expanded !== i}>
                  <p>{e.text}</p>
                  <ul>{e.details.map((d) => <li key={d}>{d}</li>)}</ul>
                  <div className="chips">{e.tags.map((t) => <span key={t}>{t}</span>)}</div>
                  <p className="t-place"><MapPin size={12} /> {e.place}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="stack" className="section">
          <div className="section-head" data-reveal>
            <div>
              <p className="mono-eyebrow">THE STACK</p>
              <h2>Three constellations<br /><span className="muted">I navigate by.</span></h2>
            </div>
            <p className="body-muted head-note">My work lives where data, infrastructure and intelligence meet: systems that stay reliable at scale and are useful to the people making decisions.</p>
          </div>
          <div className="constellations" data-scroll>
            {skillGroups.map((g, i) => (
              <article key={g.title} className={`const-card hue-${['cyan', 'amber', 'violet'][i]}`} data-reveal onPointerMove={reduced ? undefined : tilt} onPointerLeave={untilt}>
                <Constellation seed={i + 1} count={g.skills.length} />
                <h3>{g.title}</h3>
                <div className="chips">{g.skills.map((s) => <span key={s}>{s}</span>)}</div>
                <button className="text-link" onClick={() => choose(g.category)}>Explore related systems <ArrowUpRight size={15} /></button>
              </article>
            ))}
          </div>
          <div className="education" data-reveal>
            <p className="mono-eyebrow">FOUNDATIONS</p>
            <div><h3>Master's, Computational Science</h3><p>Penn State University · 2022–2023 · GPA 4.0</p></div>
            <div><h3>Bachelor's, Electronics &amp; Communication Engineering</h3><p>GITAM · 2016–2020 · GPA 3.2</p></div>
          </div>
        </section>

        <section id="contact" className="section contact" data-scroll>
          <div className="horizon" aria-hidden="true" />
          <div className="contact-inner" data-reveal>
            <p className="mono-eyebrow">OPEN CHANNEL</p>
            <h2>Let's connect<br />the next <span className="accent">system.</span></h2>
            <p className="body-muted">Have an interesting data challenge or a role in mind? I'd love to hear about it.</p>
            <div className="hero-actions center">
              <a className="pill pill-light" href={`mailto:${email}`}><Mail size={17} /> Say hello</a>
              <a className="pill pill-ghost" href={linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> Connect on LinkedIn</a>
            </div>
            <button className="copy-email" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}<span>{copied ? 'Email copied' : email}</span></button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark" href="#home">satya<span>■</span></a>
        <p>Built with React and Three.js. Always evolving.</p>
        <span>© {new Date().getFullYear()} Satya Tadisetti</span>
      </footer>
      {study && <CaseStudy study={study} onClose={close} reduced={reduced} />}
    </>
  );
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<React.StrictMode><App /></React.StrictMode>);
