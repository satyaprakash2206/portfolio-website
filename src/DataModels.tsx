import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
export const dataColors=['#65c9df','#4a86c8','#d5a45d','#86a9b9'];
export function RecordPanel({title,variant=0,width=2.8,height=1.7,fade}:{title:string;variant?:number;width?:number;height?:number;fade?:RefObject<number>}){
 const base=useRef<THREE.MeshStandardMaterial>(null),face=useRef<THREE.MeshBasicMaterial>(null);
 useFrame(()=>{if(fade){if(base.current)base.current.opacity=fade.current;if(face.current)face.current.opacity=fade.current;}});
 const texture=useMemo(()=>{
  const c=document.createElement('canvas');c.width=768;c.height=448;const ctx=c.getContext('2d')!;
  ctx.fillStyle='#0c2030';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#294b60';ctx.strokeRect(1,1,766,446);
  ctx.fillStyle='#73ccdf';ctx.font='bold 22px monospace';ctx.fillText(title,30,43);ctx.fillStyle='#738fa0';ctx.font='14px monospace';ctx.fillText('ILLUSTRATIVE DATA / CONCEPTUAL VIEW',30,71);ctx.fillStyle='#18384b';ctx.fillRect(24,90,720,1);
  if(variant===1){
   ctx.strokeStyle='#244457';ctx.lineWidth=1;for(let j=0;j<5;j++){ctx.beginPath();ctx.moveTo(30,120+j*57);ctx.lineTo(735,120+j*57);ctx.stroke();}
   ctx.strokeStyle='#68c6d9';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<38;i++){const x=35+i*18.5,y=315-i*3.2+Math.sin(i*.65)*33+Math.cos(i*.23)*17;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
   for(let i=0;i<25;i++){const x=40+i*27,y=300-i*4+Math.sin(i*.8)*30;ctx.fillStyle=i%4===0?'#d5a45d':'#477f9b';ctx.fillRect(x,y,9,25+Math.sin(i)*9);}
  }else if(variant===2){
   for(let row=0;row<6;row++)for(let col=0;col<14;col++){const a=.15+((row*7+col*13)%19)/25;ctx.fillStyle=`rgba(83,189,211,${a})`;ctx.fillRect(30+col*51,114+row*46,41,32);}ctx.fillStyle='#9db5c5';ctx.font='14px monospace';ctx.fillText('PARTITIONED / QUERYABLE / RECOVERABLE',30,417);
  }else{
   ctx.fillStyle='#7495a8';ctx.font='16px monospace';ctx.fillText('EVENT_ID    SOURCE      PAYLOAD       STATE',30,125);
   const rows=['evt_001     market      equity.tick   received','evt_002     filings     document      parsed','evt_003     market      position      validated','evt_004     news        article       indexed','evt_005     market      equity.tick   committed','evt_006     filings     evidence      retrieved'];
   rows.forEach((r,i)=>{ctx.fillStyle=i===2?'#d5a45d':'#8eb8c7';ctx.fillText(r,30,168+i*42);});
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
 },[title,variant]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <group><mesh><boxGeometry args={[width+.05,height+.05,.045]}/><meshStandardMaterial ref={base} color="#29475b" metalness={.65} roughness={.3} transparent={Boolean(fade)}/></mesh><mesh position={[0,0,.025]}><planeGeometry args={[width,height]}/><meshBasicMaterial ref={face} map={texture} toneMapped={false} transparent={Boolean(fade)} depthWrite={!fade}/></mesh></group>;
}
export function DataLake({layer=0,separation}:{layer?:number;separation?:RefObject<number>}){
 const root=useRef<THREE.Group>(null);
 useFrame((_,delta)=>{if(!root.current||!separation)return;root.current.children.slice(0,3).forEach((g,i)=>{g.position.y=THREE.MathUtils.damp(g.position.y,i*(.62+separation.current*.68)-.3,12,Math.min(delta,.05));g.position.x=Math.sin(i*1.4)*separation.current*.16;});});
 return <group ref={root}>
 {[0,1,2].map(i=><group key={i} position={[0,i*.62-.3,0]}>
  <mesh><boxGeometry args={[3.15,.12,2.15]}/><meshStandardMaterial color={layer===i?'#4d8fa9':'#234155'} roughness={.3} metalness={.6} transparent opacity={.9}/></mesh>
  {Array.from({length:24},(_,j)=><mesh key={j} position={[(j%6-2.5)*.45,.12,(Math.floor(j/6)-1.5)*.43]}><boxGeometry args={[.32,.07,.29]}/><meshStandardMaterial color={dataColors[i]} emissive={dataColors[i]} emissiveIntensity={layer===i?.45:.06} roughness={.3} metalness={.3}/></mesh>)}
  <mesh position={[0,.015,1.09]}><boxGeometry args={[2.8,.035,.015]}/><meshBasicMaterial color={dataColors[i]}/></mesh>
 </group>)}
 <mesh position={[0,-.5,0]}><boxGeometry args={[3.7,.12,2.7]}/><meshStandardMaterial color="#142c3f" metalness={.6} roughness={.35}/></mesh>
 </group>;
}
export function EvidenceGraph({paused=false,separation}:{paused?:boolean;separation?:RefObject<number>}){
 const moving=useRef<THREE.Group>(null);
 const sources=useRef<THREE.Group>(null),edges=useRef<THREE.BufferGeometry>(null);
 const nodes=useMemo(()=>[new THREE.Vector3(-1.8,1.1,-.45),new THREE.Vector3(-.5,-.9,.4),new THREE.Vector3(1.6,1,-.25)],[]);
 const center=new THREE.Vector3(.2,.25,0);
 const points=useMemo(()=>new Float32Array(nodes.flatMap(v=>[...v.toArray(),.2,.25,0])),[nodes]);
 useFrame((state)=>{
  const spread=1+(separation?.current??0)*.35;
  if(sources.current)sources.current.children.forEach((g,i)=>g.position.copy(nodes[i]).multiplyScalar(spread));
  if(edges.current){const a=edges.current.getAttribute('position');nodes.forEach((v,i)=>{a.setXYZ(i*2,v.x*spread,v.y*spread,v.z*spread);});a.needsUpdate=true;}
  if(moving.current&&!paused)moving.current.children.forEach((p,i)=>{p.position.copy(nodes[i]).multiplyScalar(spread).lerp(center,(state.clock.elapsedTime*.35+i*.3)%1);});
 });
 return <>
  <lineSegments><bufferGeometry ref={edges}><bufferAttribute attach="attributes-position" args={[points,3]}/></bufferGeometry><lineBasicMaterial color="#58a9c6" transparent opacity={.8}/></lineSegments>
  <group ref={sources}>{nodes.map((v,i)=><group key={i} position={v} rotation={[0,i===0?.25:-.2,i===1?-.1:.08]}><RecordPanel title={['MARKET DATA','SEC FILINGS','NEWS ANALYSIS'][i]} variant={i===0?1:0} width={1.65} height={1.05}/></group>)}</group>
  <group position={center}><mesh><boxGeometry args={[.78,.78,.7]}/><meshStandardMaterial color="#274c65" metalness={.7} roughness={.22}/></mesh><mesh><boxGeometry args={[.81,.81,.73]}/><meshBasicMaterial color="#65c9df" wireframe transparent opacity={.65}/></mesh>{[0,1,2].map(i=><mesh key={i} position={[0,-.23+i*.23,.36]}><boxGeometry args={[.51,.045,.025]}/><meshBasicMaterial color={i===1?'#d5a45d':'#65c9df'}/></mesh>)}</group>
  <group ref={moving}>{[0,1,2].map(i=><mesh key={i}><boxGeometry args={[.075,.075,.075]}/><meshBasicMaterial color={dataColors[i]}/></mesh>)}</group>
 </>;
}
