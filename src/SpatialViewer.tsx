import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import type { WorkSceneProps } from './WorkScene';
const WorkScene=lazy(()=>import('./WorkScene'));
function Fallback({kind,node=0}:{kind:string;node?:number}){return <div className={`spatial-fallback fallback-${kind}`} aria-hidden="true"><div className="fallback-plinth"/>{Array.from({length:kind==='lakehouse'?4:3},(_,i)=><span key={i} className={node===i?'lit':''} style={{'--piece':i} as React.CSSProperties}><i/><i/><i/></span>)}<div className="fallback-orbit"/></div>;}
class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}render(){return this.state.failed?this.props.fallback:this.props.children;}}
export default function SpatialViewer(props:Omit<WorkSceneProps,'paused'>&{reduced:boolean;label:string}){
 const root=useRef<HTMLDivElement>(null);const [seen,setSeen]=useState(false),[visible,setVisible]=useState(false),[tabVisible,setTabVisible]=useState(!document.hidden);
 useEffect(()=>{const observer=new IntersectionObserver(([e])=>{setVisible(e.isIntersecting);if(e.isIntersecting)setSeen(true);},{rootMargin:'120px'});if(root.current)observer.observe(root.current);const update=()=>setTabVisible(!document.hidden);document.addEventListener('visibilitychange',update);return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};},[]);
 const fallback=<Fallback kind={props.selected} node={props.activeNode}/>;
 return <div ref={root} className="spatial-viewer" role="img" aria-label={props.label}><SceneBoundary fallback={fallback}><Suspense fallback={fallback}>{!props.reduced&&seen?<WorkScene {...props} paused={!visible||!tabVisible}/>:fallback}</Suspense></SceneBoundary><span className="spatial-viewer-hint" aria-hidden="true">{props.reduced?'Conceptual system model':'Drag to orbit · select a component'}</span></div>;
}
