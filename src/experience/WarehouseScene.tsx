import { useEffect, useRef } from "react"; import * as THREE from "three"; import { gsap } from "gsap"; import { ScrollTrigger } from "gsap/ScrollTrigger"; import { storageSystems, type StorageSystemId } from "../data/storageSystems";
type Props={activeId:StorageSystemId; onZoneChange:(id:StorageSystemId)=>void; onHotspot:(id:string)=>void; reduced:boolean};
const colors=[0x465b68,0xef7138,0xb68b5c,0x82999b,0xc3b69e,0x718b9b,0x263e50];
export default function WarehouseScene({activeId,onZoneChange,onHotspot,reduced}:Props){
 const host=useRef<HTMLDivElement>(null); const callback=useRef(onZoneChange); callback.current=onZoneChange;
 useEffect(()=>{const root=host.current;if(!root)return;let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});}catch{return;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xe9ece9);scene.fog=new THREE.Fog(0xe9ece9,42,100);
 const camera=new THREE.PerspectiveCamera(42,root.clientWidth/root.clientHeight,.1,140);camera.position.set(0,17,30);
 scene.add(new THREE.HemisphereLight(0xffffff,0x667078,2));const sun=new THREE.DirectionalLight(0xfff0d8,3);sun.position.set(12,28,15);sun.castShadow=true;scene.add(sun);
 const shared=new THREE.BoxGeometry(1,1,1);const mats=colors.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:.18}));const objects:THREE.Object3D[]=[];
 const add=(parent:THREE.Object3D,mat:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{const mesh=new THREE.Mesh(shared,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);objects.push(mesh);return mesh;};
 const floor=add(scene,new THREE.MeshStandardMaterial({color:0xc9ceca}),0,-.3,0,38,.5,58);
 const shell=new THREE.Group();scene.add(shell);add(shell,mats[0],0,7,-28,38,14,.35);add(shell,mats[0],-19,7,0,.35,56,14);add(shell,mats[0],19,7,0,.35,56,14);
 for(let x=-17;x<=17;x+=5.5){add(shell,mats[0],x,7,27,.4,14,.5);add(shell,mats[0],x,13.8,0,.18,.18,56);}
 const groups:THREE.Group[]=[];const hotspots:{id:string;position:THREE.Vector3;zone:number}[]=[];
 storageSystems.forEach((system,i)=>{const g=new THREE.Group();g.position.set((i%2===0?-1:1)*9,0,-20+Math.floor(i/2)*12);scene.add(g);groups.push(g);const mat=mats[i];
 const bays=i===2?3:4;for(let b=0;b<bays;b++){const x=b*1.25; if(i===2){add(g,mat,x,2,0,.18,4,.2);for(let y=1;y<=3;y++)add(g,mats[1],x+.8,y,0,1.6,.12,.55);}else if(i===4){add(g,mat,x,2,0,.16,4,.16);add(g,mat,x,3.8,0,1.4,.16,1.2);}else if(i===6){add(g,mat,x,2,0,.18,4,.2);add(g,mats[1],x+.55,2.2,0,.9,3,.8);}else{add(g,mat,x,2,0,.12,4,.12);add(g,mat,x+.55,1.3,0,1.1,.14,1.4);add(g,mat,x+.55,2.6,0,1.1,.14,1.4);add(g,mat,x+.55,3.8,0,1.1,.14,1.4);}}
 hotspots.push({id:system.hotspots[0].id,position:new THREE.Vector3(g.position.x+.3,2.8,g.position.z),zone:i});});
 const aisle=new THREE.Mesh(new THREE.BoxGeometry(2,.03,54),new THREE.MeshStandardMaterial({color:0xe6b94e}));aisle.position.set(0,.01,0);scene.add(aisle);
 const positions=[[-16,11,30],[-12,10,17],[16,9,7],[-13,9,-5],[13,10,-16],[-13,9,-26],[4,10,-34]];
 const targets=[[-5,2,18],[-8,2,7],[9,2,0],[-8,2,-7],[9,3,-16],[-8,2,-23],[5,4,-28]];
 const curve=new THREE.CatmullRomCurve3(positions.map(p=>new THREE.Vector3(...p)));const targetCurve=new THREE.CatmullRomCurve3(targets.map(p=>new THREE.Vector3(...p)));
 let progress=0,raf=0;const render=()=>{raf=0;const p=reduced?Math.round(progress*6)/6:progress;camera.position.copy(curve.getPoint(p));camera.lookAt(targetCurve.getPoint(p));renderer.render(scene,camera);};const queue=()=>{if(!raf)raf=requestAnimationFrame(render);};
 const trigger=gsap.to({p:0},{p:1,ease:"none",onUpdate:function(){progress=this.targets()[0].p;queue();const idx=Math.min(6,Math.floor(progress*7));callback.current(storageSystems[idx].id);scrollTrigger?.update();},scrollTrigger:{trigger:root.closest(".journey") as Element,start:"top top",end:"bottom bottom",scrub:1,invalidateOnRefresh:true}});
 const scrollTrigger=trigger.scrollTrigger;
 const resize=()=>{if(!root.isConnected)return;camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight);queue();};const observer=new ResizeObserver(resize);observer.observe(root);queue();
 const onLost=(e:Event)=>{e.preventDefault();root.dataset.webgl="lost";};renderer.domElement.addEventListener("webglcontextlost",onLost);
 return()=>{observer.disconnect();trigger.scrollTrigger?.kill();trigger.kill();cancelAnimationFrame(raf);renderer.domElement.removeEventListener("webglcontextlost",onLost);renderer.dispose();shared.dispose();mats.forEach(m=>m.dispose());scene.traverse(o=>{if(o instanceof THREE.Mesh&&o.geometry!==shared){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});renderer.domElement.remove();};
 },[reduced]);
 useEffect(()=>{const index=storageSystems.findIndex(s=>s.id===activeId);const node=document.getElementById("visit-scroll");if(node){const max=node.scrollHeight-window.innerHeight;window.scrollTo({top:max*(index/6),behavior:reduced?"auto":"smooth"});}},[activeId,reduced]);
 return <div className="scene" ref={host} aria-label="Modelo tridimensional conceptual de nave con siete zonas de almacenaje"><div className="scene-hint">MODELO 3D · RECORRIDO INTERACTIVO</div>{storageSystems.map((s,i)=><button className="scene-hotspot" key={s.id} style={{left:`${13+(i%2)*37}%`,top:`${18+Math.floor(i/2)*12}%`}} onClick={()=>onHotspot(s.hotspots[0].id)} aria-label={`Explorar ${s.name}`}>{s.number}</button>)}</div>;
}