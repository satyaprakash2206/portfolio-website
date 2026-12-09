import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Study } from './data';
import { DataLake, EvidenceGraph, RecordPanel } from './DataModels';
export type WorkSceneProps={studies:Study[];selected:string;onSelect:(id:string)=>void;paused:boolean;architecture?:boolean;activeNode?:number;onNode?:(index:number)=>void};
const colors=['#65c9df','#4a86c8','#d5a45d','#86a9b9'];
function Controls({paused,architecture}:{paused:boolean;architecture:boolean}){
 const {camera,gl,invalidate}=useThree();const controls=useRef<OrbitControls|null>(null);
 useEffect(()=>{const c=new OrbitControls(camera,gl.domElement);c.target.set(0,.45,0);c.enablePan=false;c.enableZoom=false;c.enableDamping=true;c.dampingFactor=.08;c.minDistance=5;c.maxDistance=13;c.minPolarAngle=.25;c.maxPolarAngle=Math.PI*.7;c.autoRotate=false;c.update();const onChange=()=>invalidate();c.addEventListener('change',onChange);controls.current=c;return()=>{c.removeEventListener('change',onChange);c.dispose();};},[camera,gl,invalidate,architecture]);
 useFrame(()=>{if(!paused)controls.current?.update();});return null;
}
function Satellite({kind,active=false,label}:{kind:string;active?:boolean;label:string}){
 return <group><mesh><boxGeometry args={[.86,kind==='lakehouse'?.26:.6,.46]}/><meshStandardMaterial color={active?'#678ea0':'#294c64'} metalness={.6} roughness={.3} emissive={active?'#387b93':'#102638'} emissiveIntensity={active?.22:.05}/></mesh><group position={[0,0,.25]}><RecordPanel title={label} width={.73} height={kind==='lakehouse'?.2:.46}/></group></group>;
}
function AsyncWorld(){
 return <>
  {[-1.2,0,1.2].map((x,i)=><group key={i} position={[x,.65,i%2?-.3:.2]}><mesh><boxGeometry args={[.75,.9,.75]}/><meshStandardMaterial color={colors[i]} roughness={.3} metalness={.2}/></mesh><mesh position={[0,.59,0]}><boxGeometry args={[.3,.05,.3]}/><meshStandardMaterial color="#edf3f6" emissive="#dbe7ee" emissiveIntensity={.25}/></mesh><group position={[0,-.03,.4]}><RecordPanel title={['ORCHESTRATE','QUEUE','PROCESS'][i]} width={.64} height={.43}/></group>{[0,1,2].map(j=><mesh key={j} position={[0,-.22+j*.2,.383]}><boxGeometry args={[.43,.035,.025]}/><meshBasicMaterial color="#edf3f6"/></mesh>)}</group>)}
  {[0,1].map(i=><mesh key={i} position={[-.6+i*1.2,.65,.1]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.035,.035,.65,8]}/><meshStandardMaterial color="#dbe7ee" emissive="#a8c5d2" emissiveIntensity={.5}/></mesh>)}
 </>;
}
function LakeWorld(){return <group scale={.72}><DataLake layer={1}/></group>;}
function AgentWorld(){return <group scale={.72}><EvidenceGraph/></group>;}
function World({study,index,selected,onSelect,paused}:{study:Study;index:number;selected:number;onSelect:()=>void;paused:boolean}){
 const group=useRef<THREE.Group>(null),spinner=useRef<THREE.Group>(null),packets=useRef<THREE.Group>(null);
 useFrame((state,delta)=>{if(!group.current)return;const d=Math.min(delta,.05),offset=index-selected;const x=offset*3.75,z=offset===0?0:-2.8;
  group.current.position.lerp(new THREE.Vector3(x,offset===0?0:.3,z),1-Math.exp(-d*7));const s=offset===0?1:.62;group.current.scale.lerp(new THREE.Vector3(s,s,s),1-Math.exp(-d*7));
  if(!paused){if(spinner.current)spinner.current.rotation.y+=d*.1;if(packets.current){packets.current.children.forEach((p,i)=>{const t=(state.clock.elapsedTime*.27+i*.33)%1;p.position.set(-1.2+t*2.4,1.55+Math.sin(t*Math.PI)*.25,.2);});}}
 });
 return <group ref={group} onClick={e=>{e.stopPropagation();onSelect();}}>
  <group ref={spinner}>{study.id==='async'?<AsyncWorld/>:study.id==='lakehouse'?<LakeWorld/>:<AgentWorld/>}</group>
  <mesh position={[0,-.12,0]}><cylinderGeometry args={[1.95,1.65,.2,64]}/><meshStandardMaterial color={index===selected?'#193549':'#102638'} roughness={.45} metalness={.3}/></mesh>
  <mesh position={[0,-.23,0]}><cylinderGeometry args={[1.65,1.1,.22,6]}/><meshStandardMaterial color={colors[index]} roughness={.3} metalness={.25}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.01,0]}><torusGeometry args={[1.84,.018,6,100]}/><meshBasicMaterial color={colors[index]}/></mesh>
  {study.id==='async'&&<group ref={packets}>{[0,1,2].map(i=><mesh key={i}><sphereGeometry args={[.06,8,8]}/><meshBasicMaterial color="#edf3f6"/></mesh>)}</group>}
 </group>;
}
function Architecture({study,node,onNode,paused}:{study:Study;node:number;onNode:(index:number)=>void;paused:boolean}){
 const ring=useRef<THREE.Mesh>(null),flow=useRef<THREE.Group>(null);const vectors=useMemo(()=>[new THREE.Vector3(-1.6,.5,1),new THREE.Vector3(-.6,1.1,-.8),new THREE.Vector3(1.2,.5,-.5),new THREE.Vector3(1.5,1,1.2)],[]);
 const lines=useMemo(()=>new Float32Array(vectors.slice(0,-1).flatMap((v,i)=>[...v.toArray(),...vectors[i+1].toArray()])),[vectors]);
 useFrame((state,d)=>{if(ring.current){ring.current.position.lerp(vectors[node],1-Math.exp(-Math.min(d,.05)*8));if(!paused)ring.current.rotation.z+=d*.3;}if(flow.current&&!paused)flow.current.children.forEach((p,i)=>{const t=(state.clock.elapsedTime*.4+i*.2)%3;const k=Math.floor(t);p.position.copy(vectors[k]).lerp(vectors[k+1],t-k);});});
 return <>
  <mesh position={[0,-.2,0]}><cylinderGeometry args={[2.7,2.3,.14,6]}/><meshStandardMaterial color="#102638" metalness={.3} roughness={.4}/></mesh>
  <gridHelper args={[5,12,'#477d96','#193549']} position={[0,-.12,0]}/>
  <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[lines,3]}/></bufferGeometry><lineBasicMaterial color="#a8c5d2"/></lineSegments>
  {vectors.map((v,i)=><group key={i} position={v} onClick={e=>{e.stopPropagation();onNode(i);}} scale={i===node?1.12:.85}><Satellite kind={study.id} active={node===i} label={study.nodes[i].title.toUpperCase()}/><mesh position={[0,-.4,0]}><cylinderGeometry args={[.48,.56,.1,6]}/><meshStandardMaterial color={colors[i]} roughness={.25} metalness={.3}/></mesh></group>)}
  <mesh ref={ring} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.7,.022,6,60]}/><meshBasicMaterial color={colors[node]}/></mesh>
  <group ref={flow}>{[0,1,2,3].map(i=><mesh key={i}><sphereGeometry args={[.045,8,8]}/><meshBasicMaterial color="#dbe7ee"/></mesh>)}</group>
 </>;
}
export default function WorkScene({studies,selected,onSelect,paused,architecture=false,activeNode=0,onNode}:WorkSceneProps){
 const index=Math.max(0,studies.findIndex(s=>s.id===selected));
 return <Canvas camera={{position:[4.7,3.5,7],fov:40}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}} frameloop={paused?'demand':'always'}><ambientLight intensity={2}/><directionalLight position={[2,6,6]} intensity={3} color="#edf3f6"/><pointLight position={[-3,2,2]} color="#6eacbf" intensity={14}/><pointLight position={[4,1,-2]} color="#a8c5d2" intensity={12}/><Controls paused={paused} architecture={architecture}/>{architecture?<Architecture study={studies[index]} node={activeNode} onNode={onNode??(()=>{})} paused={paused}/>:studies.map((study,i)=><World key={study.id} study={study} index={i} selected={index} onSelect={()=>onSelect(study.id)} paused={paused}/>)}</Canvas>;
}
