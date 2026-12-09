import { Component, lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, BrainCircuit, Download, Layers3, Pause, Play, Database, Waypoints } from 'lucide-react';
import { chapterOpacity, clamp, smooth } from './storyTimeline';
import type { Category } from './data';
import './story.css';
const Network=lazy(()=>import('./Network'));
function PortalFallback(){return <div className="data-fallback"><div>EVENT_ID · SOURCE · STATE</div><div>INGEST → VALIDATE → PARTITION</div><div>QUERYABLE ANALYTICS TABLES</div></div>;}
class SceneBoundary extends Component<{children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}render(){return this.state.failed?<PortalFallback/>:this.props.children;}}
const chapters=[{name:'The spark',at:0},{name:'The scale',at:.49},{name:'The intelligence',at:.73},{name:'The impact',at:.96}];
export default function ScrollStory({reduced,choose}:{reduced:boolean;choose:(category:Category)=>void}){
 const section=useRef<HTMLElement>(null), progress=useRef(0),frame=useRef(0);
 const [layer,setLayer]=useState(0);
 const [p,setP]=useState(0),[paused,setPaused]=useState(false),[inView,setInView]=useState(true),[visible,setVisible]=useState(!document.hidden);
 useEffect(()=>{const update=()=>setVisible(!document.hidden);document.addEventListener("visibilitychange",update);return()=>document.removeEventListener("visibilitychange",update);},[]);
 useEffect(()=>{
  if(reduced){progress.current=0;setP(0);return;}
  const update=()=>{frame.current=0;if(!section.current)return;const rect=section.current.getBoundingClientRect();const next=clamp(-rect.top/Math.max(1,rect.height-window.innerHeight));progress.current=next;setP(next);setInView(rect.bottom>0&&rect.top<window.innerHeight);};
  const schedule=()=>{if(!frame.current)frame.current=requestAnimationFrame(update);};
  update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);cancelAnimationFrame(frame.current);};
 },[reduced]);
 const active=p<.39?0:p<.65?1:p<.85?2:3;
 const jump=(at:number)=>{if(!section.current)return;window.scrollTo({top:window.scrollY+section.current.getBoundingClientRect().top+at*(section.current.offsetHeight-window.innerHeight),behavior:reduced?'instant':'smooth'});};
 const intro=1-smooth(.035,.135,p),tension=chapterOpacity(p,.145,.345),scale=chapterOpacity(p,.405,.65),ai=chapterOpacity(p,.665,.87),impact=smooth(.885,.95,p);
 const panel=(opacity:number):CSSProperties=>({opacity,transform:`translate3d(0,${(1-opacity)*26}px,0)`,visibility:opacity<.01?'hidden':'visible',pointerEvents:opacity>.8?'auto':'none'});
 return <section id="home" ref={section} className={`scroll-story possibility-engine ${reduced?'reduced-story':''}`} data-layer={layer} aria-label="An interactive journey through my work" style={{'--story-progress':p} as CSSProperties}>
  <div className="story-stage">
   <div className="story-ambient" aria-hidden="true"/>
   <div className="story-canvas" aria-hidden="true"><SceneBoundary><Suspense fallback={<PortalFallback/>}>{reduced?<PortalFallback/>:<Network progress={progress} paused={paused||!inView||!visible} layer={layer} onLayerChange={()=>setLayer(v=>(v+1)%3)}/>}</Suspense></SceneBoundary></div>
   <div className="story-grain" aria-hidden="true"/><div className="world-word" aria-hidden="true" style={{opacity:.08*(1-smooth(.05,.18,p))}}>DATA.</div>
   <div className="story-coordinate coordinate-top" aria-hidden="true">DATA SYSTEMS / A SCROLL-DRIVEN EXPLORATION</div>
   <div className="journey-depth" aria-hidden="true"><span>DATA JOURNEY</span><i><b style={{height:`${p*100}%`}}/></i></div>
   <div className="story-intro story-panel" style={panel(reduced?1:intro)} inert={!reduced&&intro<.8}>
    <p className="eyebrow"><span className="tiny-line"/> Satya Prakash Tadisetti</p>
    <h1>From raw data.<br/>To real <span>decisions.</span></h1>
    <p className="story-description">I build the pipelines, platforms, and AI systems<br/>that turn financial data into usable intelligence.</p>
    <div className="story-identity"><span>Data & AI Engineer</span><i/><span>New York City</span></div>
    <div className="story-intro-actions"><button className="enter-story" onClick={()=>reduced?choose('All work'):jump(.2)}>{reduced?'Explore my work':'Let’s explore'} <ArrowDown size={16}/></button><a href={`${import.meta.env.BASE_URL}Satya_Tadisetti_Resume.pdf`} download className="story-resume">Download resume <Download size={14}/></a></div>
   </div>
   {!reduced&&<>
    <div className="sculpture-notes" style={panel(intro)} aria-hidden="true"><span className="creative-sticker sticker-one">EVENT STREAM / FINANCIAL DATA</span><span className="creative-sticker sticker-two">INGEST · VALIDATE · PARTITION</span><span className="sculpture-hint">Illustrative records · conceptual architecture</span></div>
    <div className="story-tension story-panel" style={panel(tension)} inert={tension<.8}><p className="eyebrow">Follow a record through the system.</p><h2>Millions of events.<br/><em>One connected flow.</em></h2><p>Scroll deeper. Follow each record through ingestion, validation, and routing.</p></div>
    <div className="story-scale story-panel" style={panel(scale)} inert={scale<.8}><p className="eyebrow">From records to reliable tables.</p><h2>Data, structured.<br/><em>Built to scale.</em></h2><p className="story-description">Partitioned tables. Automated recovery.<br/>Reliable pipelines that deliver usable data.</p><div className="story-proof"><strong>70M<span>+</span></strong><p>records, every day.<br/><span>Equity data modernization at Vanguard</span></p></div><button className="chapter-link" onClick={()=>choose('Data platforms')}>Explore data platforms <Layers3 size={16}/></button></div>
    <div className="story-ai story-panel" style={panel(ai)} inert={ai<.8}><p className="eyebrow">Connect the evidence.</p><h2>Market signals.<br/><em>Shared intelligence.</em></h2><p className="story-description">Market data, SEC filings, and news.<br/>Specialized agents working toward one research answer.</p><div className="story-proof"><strong>80<span>%</span></strong><p>faster research turnaround.<br/><span>Multi-agent investment research at Vanguard</span></p></div><button className="chapter-link" onClick={()=>choose('AI systems')}>Explore AI systems <BrainCircuit size={16}/></button></div>
    <div className="story-impact story-panel" style={panel(impact)} inert={impact<.8}><p className="eyebrow">From ingestion to insight.</p><h2>Better data.<br/><em>Better decisions.</em></h2><p>Explore the engineering behind the outcomes.</p><a href="#work" className="enter-story">Discover the work <ArrowDown size={16}/></a></div>
    <div className="burst-wash" style={{opacity:Math.sin(smooth(.292,.39,p)*Math.PI)*.18}} aria-hidden="true"/>
   </>}
   <div className="story-footer">
    {!reduced?<><div className="scroll-invitation"><span className="scroll-pulse"/><span>{p<.29?'SCROLL TO EXPAND THE DATA':p<.4?'MOVING THROUGH THE PIPELINE':p<.85?'KEEP EXPLORING':'THE WORK CONTINUES BELOW'}</span></div><div className="chapter-nav" aria-label="Story chapters">{chapters.map((c,i)=><button key={c.name} className={active===i?'current':''} aria-current={active===i?'step':undefined} onClick={()=>jump(c.at)}><span className="chapter-dot"/>{c.name}</button>)}</div><button className="story-pause" aria-label={paused?'Play animation':'Pause animation'} onClick={()=>setPaused(!paused)}>{paused?<Play size={13}/>:<Pause size={13}/>}</button></>:<p className="reduced-caption">Data. Systems. Intelligence.</p>}
   </div>
   <button className="color-remix layer-inspector" onClick={()=>setLayer(v=>(v+1)%3)} aria-label="Inspect data layers"><Database size={14}/><span>{["Raw records","Validated data","Analytics tables"][layer]}</span><span className="layer-action">Inspect layers</span></button>
   <div className="story-progress" style={{transform:`scaleX(${p})`}} aria-hidden="true"/>
  </div>
  <div className="story-exits" aria-label="Explore engineering disciplines">{[{label:'Systems',category:'Distributed systems',icon:Waypoints},{label:'Data',category:'Data platforms',icon:Layers3},{label:'Intelligence',category:'AI systems',icon:BrainCircuit}].map(({label,category,icon:Icon})=><button key={label} onClick={()=>choose(category as Category)}><Icon size={18}/>{label}<span aria-hidden="true">Explore</span></button>)}</div>
 </section>;
}
