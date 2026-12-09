import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { expansionState, sceneState, smooth } from './storyTimeline';
import { DataLake, EvidenceGraph, RecordPanel, dataColors } from './DataModels';
type SceneProps={progress:RefObject<number>;paused:boolean;layer:number;onLayerChange:()=>void};
const pointVertex=`
 attribute vec3 aStream;attribute vec3 aTable;attribute vec3 aGraph;attribute vec3 aChart;attribute float aSeed;
 uniform float uTime;uniform float uStream;uniform float uTable;uniform float uGraph;uniform float uChart;uniform float uPixelRatio;
 varying float vSeed;
 void main(){vec3 p=mix(position,aStream,uStream);p=mix(p,aTable,uTable);p=mix(p,aGraph,uGraph);p=mix(p,aChart,uChart);
 p.x+=sin(uTime*.5+aSeed*20.)*.025;vec4 mv=modelViewMatrix*vec4(p,1.);vSeed=aSeed;
 gl_PointSize=clamp((1.4+aSeed*1.4)*uPixelRatio*7./-mv.z,1.,5.);gl_Position=projectionMatrix*mv;}`;
const pointFragment=`uniform float uOpacity;varying float vSeed;
 void main(){vec2 uv=abs(gl_PointCoord-.5);if(max(uv.x,uv.y)>.43)discard;
 vec3 col=mix(vec3(.18,.45,.65),vec3(.43,.83,.9),vSeed);if(vSeed>.93)col=vec3(.88,.65,.32);
 gl_FragColor=vec4(col,uOpacity*(.4+vSeed*.6));}`;
function DataJourney({progress,paused,layer,onLayerChange}:SceneProps){
 const frames=useRef<THREE.Group>(null),stream=useRef<THREE.Group>(null),lake=useRef<THREE.Group>(null),agents=useRef<THREE.Group>(null),chart=useRef<THREE.Group>(null),cloud=useRef<THREE.Points>(null),packets=useRef<THREE.Group>(null),material=useRef<THREE.ShaderMaterial>(null);
 const lakeSpread=useRef(0),agentSpread=useRef(0),panelFade=useRef(1);
 const panelBack=useRef<THREE.Group>(null),panelMiddle=useRef<THREE.Group>(null),panelFront=useRef<THREE.Group>(null),scanner=useRef<THREE.Mesh>(null);
 const clock=useRef(0),current=useRef(0);const invalidate=useThree(s=>s.invalidate);
 useEffect(()=>{if(paused)invalidate();},[paused,progress.current,layer,invalidate]);
 const attributes=useMemo(()=>{
  const n=4200,raw=new Float32Array(n*3),flow=new Float32Array(n*3),table=new Float32Array(n*3),graph=new Float32Array(n*3),plot=new Float32Array(n*3),seed=new Float32Array(n);
  const rand=(i:number)=>{const t=Math.sin(i*127.1+311.7)*43758.54;return t-Math.floor(t);};
  for(let i=0;i<n;i++){const t=i/n,j=i%7,s=rand(i),x=(t-.5)*6;
   raw.set([(i%35-17)*.145,(Math.floor(i/35)%20-10)*.14,(Math.floor(i/700)-2)*.24],i*3);
   flow.set([x*2.5,Math.sin(t*Math.PI*2)*.5+(j-3)*.3,-t*12+4],i*3);
   table.set([(i%35-17)*.1,(Math.floor(i/35)%4)*.57-.3,(Math.floor(i/140)%30-15)*.08],i*3);
   const a=t*Math.PI*6,r=.8+(i%4)*.28;graph.set([Math.cos(a)*r,Math.sin(a)*r,Math.sin(a*2)*.4],i*3);
   plot.set([x,Math.sin(t*9)*.3+t*2-1+(j-3)*.035,(j-3)*.27],i*3);seed[i]=s;
  }return {raw,flow,table,graph,plot,seed};
 },[]);
 const uniforms=useMemo(()=>({uTime:{value:0},uStream:{value:0},uTable:{value:0},uGraph:{value:0},uChart:{value:0},uPixelRatio:{value:Math.min(window.devicePixelRatio,1.5)},uOpacity:{value:.45}}),[]);
 const rails=useMemo(()=>new Float32Array(Array.from({length:7},(_,i)=>[-7,(i-3)*.32,-8,7,(i-3)*.32,4]).flat()),[]);
 useFrame((state,delta)=>{
  const d=Math.min(delta,.05);if(!paused)clock.current+=d;current.current=paused?progress.current:THREE.MathUtils.damp(current.current,progress.current,10,d);
  const p=current.current,s=sceneState(p),e=expansionState(p),t=clock.current,mobile=state.size.width<760,x=mobile?0:2.45,y=mobile?-1.7:0;
  panelFade.current=e.panelPresence;
  const intro=e.panelPresence,streamPhase=e.streamPresence,lakePhase=e.lakePresence,agentPhase=e.agentPresence,end=smooth(.86,.96,p);
  state.camera.position.z=9-e.cameraPush*(mobile?.65:1.25);
  const orient=(g:THREE.Group|null,amount:number,scale:number)=>{if(!g)return;g.visible=amount>.005;g.position.set(x,y,0);g.scale.setScalar(scale);g.rotation.set(.08+state.pointer.y*.05,-.24+state.pointer.x*.08,0);};
  orient(frames.current,intro,(mobile?.72:1.08)*(1+e.panelGrowth*(mobile?1.75:2.2)));
  if(frames.current){frames.current.position.set(x*(1-e.panelGrowth),y*(1-e.panelGrowth*.9),-e.panelGrowth*.8);frames.current.rotation.y=-.24*(1-e.panelGrowth)+state.pointer.x*.08;}
  if(panelBack.current){panelBack.current.position.set(.45-e.panelSpread*.9,.25+e.panelSpread*.9,-.7-e.panelSpread*.65);panelBack.current.rotation.set(e.panelSpread*.1,-.12,0);}
  if(panelMiddle.current){panelMiddle.current.position.set(-.1-e.panelSpread*.25,-.18,.15);panelMiddle.current.rotation.y=.12*(1-e.panelSpread);}
  if(panelFront.current){panelFront.current.position.set(.35+e.panelSpread*.4,-.55-e.panelSpread*.9,.9+e.panelSpread*.45);panelFront.current.rotation.y=-.1*(1-e.panelSpread);}
  orient(lake.current,lakePhase,(mobile?.64:.95)*(.08+smooth(.37,.48,p)*.92+e.lakeSpread*.43));
  lakeSpread.current=e.lakeSpread;
  if(lake.current){lake.current.position.y=y-e.lakeSpread*.32;lake.current.rotation.set(.38-e.lakeSpread*.15,.45-e.lakeSpread*.22+state.pointer.x*.08,0);}
  orient(agents.current,agentPhase,(mobile?.67:1.07)*(.08+smooth(.65,.74,p)*.92+e.agentSpread*.14));
  agentSpread.current=e.agentSpread;
  orient(chart.current,end,(mobile?.72:1.1)*(.08+e.chartGrowth*1.47));
  if(chart.current){chart.current.position.x=x*(1-e.chartGrowth);chart.current.position.z=-e.chartGrowth*.4;}
  if(stream.current){stream.current.visible=streamPhase>.01;stream.current.position.set(x*(1-smooth(.13,.23,p)),y*(1-smooth(.13,.23,p)),-5+e.streamTravel*8);stream.current.rotation.set(.12,.65*(1-e.streamTravel),.035);stream.current.scale.setScalar(.7+e.streamTravel*1.15);}
  if(packets.current)packets.current.children.forEach((m,i)=>{const z=((t*.9+p*45+i*.51)%12)-10;m.position.set((i%7-3)*.3,(Math.floor(i/7)%3-1)*.3,z);});
  if(scanner.current){scanner.current.position.z=-8+((e.streamTravel*13+t*.25)%10);(scanner.current.material as THREE.MeshBasicMaterial).opacity=streamPhase*.22;}
  if(cloud.current){cloud.current.position.set(x*(1-e.cameraPush),y*(1-e.cameraPush),-.4);cloud.current.rotation.set(.1,-.25*(1-e.cameraPush),0);cloud.current.scale.setScalar((mobile?.7:1)*(1+e.cameraPush*.6));}
  if(material.current){const u=material.current.uniforms;u.uTime.value=t;u.uStream.value=smooth(.08,.3,p);u.uTable.value=smooth(.36,.5,p);u.uGraph.value=s.intelligence;u.uChart.value=end;u.uOpacity.value=.16+streamPhase*.6+end*.25;}
 });
 return <>
  <ambientLight intensity={1.6}/><directionalLight position={[3,5,7]} intensity={2.8} color="#e5f2ff"/><pointLight position={[-3,1,3]} color="#3d9ec7" intensity={9}/>
  <points ref={cloud} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[attributes.raw,3]}/><bufferAttribute attach="attributes-aStream" args={[attributes.flow,3]}/><bufferAttribute attach="attributes-aTable" args={[attributes.table,3]}/><bufferAttribute attach="attributes-aGraph" args={[attributes.graph,3]}/><bufferAttribute attach="attributes-aChart" args={[attributes.plot,3]}/><bufferAttribute attach="attributes-aSeed" args={[attributes.seed,1]}/></bufferGeometry><shaderMaterial ref={material} vertexShader={pointVertex} fragmentShader={pointFragment} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending}/></points>
  <group ref={frames} onClick={onLayerChange}>
   <group ref={panelBack} position={[.45,.25,-.7]} rotation={[0,-.12,.025]}><RecordPanel title="MARKET SIGNALS" variant={1} fade={panelFade}/></group>
   <group ref={panelMiddle} position={[-.1,-.18,.15]} rotation={[0,.12,-.025]}><RecordPanel title="EVENT INGESTION" fade={panelFade}/></group>
   <group ref={panelFront} position={[.35,-.55,.9]} rotation={[-.03,-.1,0]}><RecordPanel title={['RAW RECORDS','VALIDATED DATA','ANALYTICS TABLES'][layer]} variant={2} width={2.8} height={1.55} fade={panelFade}/></group>
  </group>
  <group ref={stream}>
   <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[rails,3]}/></bufferGeometry><lineBasicMaterial color="#3a718d" transparent opacity={.65}/></lineSegments>
   {Array.from({length:8},(_,i)=><mesh key={i} position={[0,0,-i*1.5]}><boxGeometry args={[3.2,2.4,.018]}/><meshBasicMaterial color={i%3===0?'#c9934b':'#2d6784'} wireframe transparent opacity={.4}/></mesh>)}
   <mesh ref={scanner}><planeGeometry args={[3.2,2.4]}/><meshBasicMaterial color="#66c9df" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide}/></mesh>
   <group ref={packets}>{Array.from({length:60},(_,i)=><mesh key={i}><boxGeometry args={[.07,.05,.18]}/><meshBasicMaterial color={dataColors[i%4]}/></mesh>)}</group>
  </group>
  <group ref={lake} onClick={onLayerChange}><DataLake layer={layer} separation={lakeSpread}/></group>
  <group ref={agents}><EvidenceGraph paused={paused} separation={agentSpread}/></group>
  <group ref={chart}><RecordPanel title="FROM RECORDS TO DECISIONS" variant={1} width={4.5} height={2.6}/><group position={[0,-1.8,-.4]} rotation={[-.7,0,0]}><RecordPanel title="ANALYTICS TABLES" variant={2} width={4.5} height={1.4}/></group></group>
 </>;
}
export default function Network(props:SceneProps){return <Canvas dpr={[1,1.5]} camera={{position:[0,0,9],fov:46,near:.1,far:100}} gl={{alpha:true,antialias:true}} frameloop={props.paused?'demand':'always'}><DataJourney {...props}/></Canvas>;}
