import { type CSSProperties, type ReactNode, type PointerEvent } from 'react';
export default function DepthSurface({children,className='',reduced=false,style}:{children:ReactNode;className?:string;reduced?:boolean;style?:CSSProperties}){
 const move=(e:PointerEvent<HTMLDivElement>)=>{if(reduced||e.pointerType==='touch')return;const rect=e.currentTarget.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;e.currentTarget.style.setProperty('--tilt-x',`${(y-.5)*-8}deg`);e.currentTarget.style.setProperty('--tilt-y',`${(x-.5)*10}deg`);e.currentTarget.style.setProperty('--shine-x',`${x*100}%`);e.currentTarget.style.setProperty('--shine-y',`${y*100}%`);};
 return <div className={`depth-surface ${className}`} style={style} onPointerMove={move} onPointerLeave={e=>{e.currentTarget.style.setProperty('--tilt-x','0deg');e.currentTarget.style.setProperty('--tilt-y','0deg');}}>{children}</div>;
}
