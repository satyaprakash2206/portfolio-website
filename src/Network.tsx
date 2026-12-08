import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function System({paused}:{paused:boolean}) {
 const group = useRef<THREE.Group>(null);
 const points = useMemo(() => Array.from({length:90},(_,i)=>{const a=i*2.39996;const y=1-(i/89)*2;const r=Math.sqrt(1-y*y);return new THREE.Vector3(Math.cos(a)*r*2.35,y*2.35,Math.sin(a)*r*2.35);}),[]);
 const links=useMemo(()=>{const a:number[]=[];points.forEach((p,i)=>points.slice(i+1).forEach(q=>{if(p.distanceTo(q)<.86)a.push(...p.toArray(),...q.toArray());}));return new Float32Array(a);},[points]);
 const dots=useMemo(()=>new Float32Array(points.flatMap(p=>p.toArray())),[points]);
 useFrame((state,delta)=>{if(group.current&&!paused){group.current.rotation.y+=delta*.065;group.current.rotation.z=Math.sin(state.clock.elapsedTime*.15)*.08;group.current.rotation.x=THREE.MathUtils.lerp(group.current.rotation.x,state.pointer.y*.12,.025);}});
 return <group ref={group} rotation={[.25,0,-.2]}>
  <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[links,3]}/></bufferGeometry><lineBasicMaterial color="#74d9bf" transparent opacity={.22}/></lineSegments>
  <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[dots,3]}/></bufferGeometry><pointsMaterial color="#c4ffe5" size={.045} sizeAttenuation transparent opacity={.95}/></points>
  {[1.4,1.75,2.8].map((r,i)=><mesh key={r} rotation={[Math.PI/2+i*.4,.3+i*.8,i*.5]}><torusGeometry args={[r,.008,5,140]}/><meshBasicMaterial color={i===2?'#5e8f9d':'#97e7cb'} transparent opacity={.22}/></mesh>)}
  <mesh><icosahedronGeometry args={[.9,1]}/><meshBasicMaterial color="#70c9ad" wireframe transparent opacity={.2}/></mesh>
  <mesh><sphereGeometry args={[.58,32,32]}/><meshBasicMaterial color="#a7edcd" transparent opacity={.07}/></mesh>
 </group>;
}
export default function Network({paused}:{paused:boolean}) {return <Canvas dpr={[1,1.5]} camera={{position:[0,0,8.1],fov:47}} gl={{alpha:true,antialias:true}} frameloop={paused?'demand':'always'}><System paused={paused}/></Canvas>;}
