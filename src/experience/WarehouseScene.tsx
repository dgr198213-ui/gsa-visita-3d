import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storageSystems, type StorageSystemId } from "../data/storageSystems";
gsap.registerPlugin(ScrollTrigger);

type Props = { onZoneChange: (id: StorageSystemId) => void; onHotspot: (id: string) => void; reduced: boolean };
const M = {
  blue: new THREE.MeshStandardMaterial({ color: 0x31566a, metalness: .55, roughness: .4 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x243b49, metalness: .5, roughness: .45 }),
  orange: new THREE.MeshStandardMaterial({ color: 0xef7138, metalness: .2, roughness: .5 }),
  zinc: new THREE.MeshStandardMaterial({ color: 0xaeb9b8, metalness: .7, roughness: .35 }),
  floor: new THREE.MeshStandardMaterial({ color: 0xc8ceca, roughness: .9 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xe7b84d }),
  wood: new THREE.MeshStandardMaterial({ color: 0xb88b5d }),
  box: new THREE.MeshStandardMaterial({ color: 0xc9a878 }),
  box2: new THREE.MeshStandardMaterial({ color: 0xd9c29d }),
  green: new THREE.MeshStandardMaterial({ color: 0x6f927b }),
  glass: new THREE.MeshStandardMaterial({ color: 0x91b6bd, metalness: .15, roughness: .25 }),
};
const geo = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(.5, .5, 1, 12);
function box(p: THREE.Object3D, m: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
  const o = new THREE.Mesh(geo, m); o.position.set(x,y,z); o.scale.set(w,h,d); o.castShadow = true; o.receiveShadow = true; p.add(o); return o;
}
function roller(p: THREE.Object3D, x: number, y: number, z: number, length: number, radius = .07) {
  const o = new THREE.Mesh(cyl, M.zinc); o.position.set(x,y,z); o.scale.set(radius*2,length,radius*2); o.rotation.z = Math.PI/2; o.castShadow = true; p.add(o);
}
function strut(p: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material, thick = .06) {
  const d = b.clone().sub(a); const o = new THREE.Mesh(new THREE.BoxGeometry(thick,d.length(),thick),m);
  o.position.copy(a.clone().add(b).multiplyScalar(.5)); o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); o.castShadow=true; p.add(o);
}
function load(p: THREE.Object3D, x:number,y:number,z:number, variant=0, w=1.15,d=1) {
  [-.34,0,.34].forEach(dx=>box(p,M.wood,x+dx*w,y+.08,z,w*.25,.16,d));
  const mat=variant%2?M.box2:M.box;
  [-.24,.24].forEach(dx=>{box(p,mat,x+dx*w,y+.48,z,w*.43,.62,d*.82);box(p,mat,x+dx*w,y+.84,z,w*.43,.62,d*.82);});
}
function conventional(g:THREE.Group) {
  const xs=[-3.1,-1.05,1.05,3.1];
  xs.forEach(x=>{[-.85,.85].forEach(z=>box(g,M.blue,x,2.7,z,.14,5.4,.14));strut(g,new THREE.Vector3(x,.3,-.85),new THREE.Vector3(x,5,.85),M.zinc);strut(g,new THREE.Vector3(x,.3,.85),new THREE.Vector3(x,5,-.85),M.zinc);});
  [1.5,3.2,4.8].forEach(y=>{for(let i=0;i<3;i++){const x=(xs[i]+xs[i+1])/2;[-.85,.85].forEach(z=>box(g,M.orange,x,y,z,2.1,.12,.12));load(g,x,y+.12,0,i);}});
}
function compact(g:THREE.Group) {
  [-3.1,-1,1,3.1].forEach(x=>[-2.2,2.2].forEach(z=>box(g,M.blue,x,2.7,z,.15,5.4,.15)));
  [-2.1,0,2.1].forEach((x,lane)=>[.8,2.2,3.6].forEach(y=>{box(g,M.orange,x,y,0,.13,.12,4.3);[-1.4,0,1.4].forEach((z,i)=>load(g,x,y+.1,z,i+lane));}));
  [-2.1,0,2.1].forEach(x=>[-2.2,2.2].forEach(z=>strut(g,new THREE.Vector3(x,.4,z),new THREE.Vector3(x,5,z+(z>0?-.5:.5)),M.zinc)));
}
function cantilever(g:THREE.Group) {
  [-3,-1,1,3].forEach(x=>{box(g,M.blue,x,2.6,0,.22,5.2,.25);box(g,M.dark,x,.2,0,1,.25,1.1);[-1.5,-.5,.5,1.5].forEach(z=>[.6,1.8,3].forEach(y=>box(g,M.orange,x,y,z,1.7,.13,.13)));});
  for(let i=0;i<5;i++){const z=-1.5+i*.75;roller(g,0,.78,z,6.8,.14);roller(g,0,2,z,6.8,.11);}
  [-1,0,1].forEach(y=>box(g,M.wood,0,3.7+y*.2,0,7,.16,.12));
}
function dynamic(g:THREE.Group) {
  [-2.6,-.85,.85,2.6].forEach(x=>[-.2,2].forEach(z=>box(g,M.blue,x,2.3,z,.14,4.6,.14)));
  [-1.7,0,1.7].forEach((x,lane)=>[.9,2.3,3.7].forEach(y=>{for(let r=0;r<11;r++)roller(g,x,y,-2+r*.39,1.45,.065);box(g,M.orange,x,y+.08,-2,1.55,.1,.1);load(g,x,y+.1,1.1,lane);}));
}
function mezzanine(g:THREE.Group) {
  [-3,3].forEach(x=>[-1.8,1.8].forEach(z=>box(g,M.blue,x,1.9,z,.22,3.8,.22)));
  [-3,0,3].forEach(x=>box(g,M.dark,x,3.65,0,.18,.22,4.2));
  box(g,M.zinc,0,3.82,0,6.1,.16,4);
  [-2.8,-1.4,0,1.4,2.8].forEach(x=>box(g,M.blue,x,4.4,-1.9,.055,1,.055));
  [-1.9,1.9].forEach(z=>box(g,M.orange,0,5,z,6.1,.08,.08));
  for(let i=0;i<9;i++)box(g,M.wood,-2.1,.25+i*.39,3.4-i*.43,1.15,.09,.43);
  strut(g,new THREE.Vector3(-2.7,.2,3.7),new THREE.Vector3(-2.7,3.8,-.15),M.dark,.09);
}
function picking(g:THREE.Group) {
  [-3,-1,1,3].forEach(x=>[-.9,.9].forEach(z=>box(g,M.blue,x,1.75,z,.1,3.5,.1)));
  [-.7,.2,1.1,2,2.9].forEach((y,level)=>{for(let bay=0;bay<3;bay++){const x=-2+bay*2;box(g,M.zinc,x,y,0,1.9,.08,2);for(let b=0;b<3;b++){const bx=x-.62+b*.62;box(g,level%2?M.green:M.box,bx,y+.28,0,.5,.48,1.25);box(g,M.dark,bx,y+.28,.64,.22,.07,.025);}}});
  box(g,M.dark,0,.12,2,7.8,.18,.6);box(g,M.box,-4,.55,1.8,.75,1,.75);
}
function automated(g:THREE.Group) {
  [-3.1,-1.05,1.05,3.1].forEach(x=>{[-1,1].forEach(z=>box(g,M.blue,x,4.1,z,.15,8.2,.14));[1.2,2.6,4,5.4,6.8].forEach((y,l)=>{box(g,M.orange,x+(x<0?.52:-.52),y,-1,1.1,.11,.12);box(g,M.orange,x+(x<0?.52:-.52),y,1,1.1,.11,.12);if(l<4)load(g,x+(x<0?.52:-.52),y+.12,0,l,.9,1.4);});});
  box(g,M.dark,0,.12,0,1.25,.22,6);box(g,M.orange,0,3.8,0,.55,6.8,.5);box(g,M.dark,0,7.2,0,.7,.18,.8);box(g,M.glass,0,4.3,.28,.4,.65,.035);
  for(let i=0;i<4;i++)box(g,M.zinc,-.55+i*.36,.26,3.4,.28,.22,1.1);
}
function shell(s:THREE.Scene) {
  box(s,M.floor,0,-.28,-3,52,.55,92);
  box(s,M.dark,0,9.5,-49,52,19,.45);box(s,M.dark,-25.8,9.5,-3,.45,19,92);box(s,M.dark,25.8,9.5,-3,.45,19,92);
  for(let z=39;z>=-45;z-=12){[-24,24].forEach(x=>box(s,M.blue,x,9.3,z,.32,18.6,.32));strut(s,new THREE.Vector3(-24,18.2,z),new THREE.Vector3(24,18.2,z),M.dark,.16);strut(s,new THREE.Vector3(-24,18.2,z),new THREE.Vector3(0,14.8,z),M.zinc,.09);strut(s,new THREE.Vector3(0,14.8,z),new THREE.Vector3(24,18.2,z),M.zinc,.09);}
  for(let z=35;z>=-43;z-=8){box(s,M.yellow,-4.2,.012,z,.055,.025,6.5);box(s,M.yellow,4.2,.012,z,.055,.025,6.5);}
  box(s,M.yellow,0,.015,-3,3.2,.03,88);
  for(let z=31;z>=-39;z-=12){box(s,M.glass,-9,17.4,z,.8,.08,.16);box(s,M.glass,9,17.4,z,.8,.08,.16);}
}
export default function WarehouseScene({onZoneChange,onHotspot,reduced}:Props) {
  const host=useRef<HTMLDivElement>(null);const callback=useRef(onZoneChange);callback.current=onZoneChange;
  useEffect(()=>{
    const root=host.current;if(!root)return;let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});}catch{root.dataset.webgl="unavailable";return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;root.appendChild(renderer.domElement);
    const scene=new THREE.Scene();scene.background=new THREE.Color(0xe8ece9);scene.fog=new THREE.Fog(0xe8ece9,65,125);
    const camera=new THREE.PerspectiveCamera(43,root.clientWidth/root.clientHeight,.1,180);camera.position.set(0,12,39);
    scene.add(new THREE.HemisphereLight(0xf5f7f5,0x68777a,2.15));const sun=new THREE.DirectionalLight(0xffe6c6,3.2);sun.position.set(-18,30,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;scene.add(sun);
    const fill=new THREE.DirectionalLight(0xc8e0ee,1.15);fill.position.set(18,12,-35);scene.add(fill);shell(scene);
    const builders=[conventional,compact,cantilever,dynamic,mezzanine,picking,automated],zs=[30,18,6,-6,-18,-30,-42],xs=[-12,12,-12,12,-12,12,0];
    builders.forEach((build,i)=>{const g=new THREE.Group();g.position.set(xs[i],0,zs[i]);scene.add(g);build(g);});
    const cameraPoints:[[number,number,number],[number,number,number],[number,number,number],[number,number,number],[number,number,number],[number,number,number],[number,number,number],[number,number,number]]=[[0,12,40],[0,11,29],[0,10.5,17],[0,10.5,5],[0,10.5,-7],[0,10.5,-19],[0,11,-31],[0,12,-45]];
    const targetPoints:[[number,number,number],[number,number,number],[number,number,number],[number,number,number],[number,number,number],[number,number,number],[number,number,number],[number,number,number]]=[[-12,2.5,30],[-12,2.8,30],[12,2.8,18],[-12,2.8,6],[12,3,-6],[-12,2.8,-18],[12,3,-30],[0,3.5,-42]];
    const path=new THREE.CatmullRomCurve3(cameraPoints.map(p=>new THREE.Vector3(...p))),aim=new THREE.CatmullRomCurve3(targetPoints.map(p=>new THREE.Vector3(...p)));
    let progress=0,raf=0;const render=()=>{raf=0;const p=reduced?Math.round(progress*7)/7:progress;camera.position.copy(path.getPoint(p));camera.lookAt(aim.getPoint(p));renderer.render(scene,camera);};const queue=()=>{if(!raf)raf=requestAnimationFrame(render);};
    const state={p:0};const tween=gsap.to(state,{p:1,ease:"none",onUpdate:()=>{progress=state.p;queue();callback.current(storageSystems[Math.min(6,Math.floor(progress*7))].id);},scrollTrigger:{trigger:"#scroll-runway",start:"top top",end:"bottom bottom",scrub:1,invalidateOnRefresh:true}});
    const resize=()=>{if(!root.isConnected)return;camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight);queue();};const observer=new ResizeObserver(resize);observer.observe(root);queue();
    const lost=(e:Event)=>{e.preventDefault();root.dataset.webgl="lost";};renderer.domElement.addEventListener("webglcontextlost",lost);
    return()=>{observer.disconnect();tween.scrollTrigger?.kill();tween.kill();cancelAnimationFrame(raf);renderer.domElement.removeEventListener("webglcontextlost",lost);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>{if(!Object.values(M).includes(m as never))m.dispose();});else if(!Object.values(M).includes(o.material as never))o.material.dispose();}});Object.values(M).forEach(m=>m.dispose());geo.dispose();cyl.dispose();renderer.dispose();renderer.domElement.remove();};
  },[reduced]);
  return <div className="scene" ref={host} aria-label="Showroom tridimensional de siete sistemas de almacenaje"><div className="scene-hint">SHOWROOM LOGÍSTICO · MODELO 3D</div>{storageSystems.map((s,i)=><button className="scene-hotspot" key={s.id} style={{left:(18+(i%2)*29)+"%",top:(18+Math.floor(i/2)*12)+"%"}} onClick={()=>{callback.current(s.id);window.scrollTo({top:window.innerHeight*(i+1),behavior:reduced?"auto":"smooth"});onHotspot(s.hotspots[0].id);}} aria-label={"Explorar "+s.name}>{s.number}</button>)}<div className="webgl-fallback"><strong>Vista 3D no disponible</strong><p>El recorrido sigue disponible mediante las siete fichas de sistemas de almacenaje.</p></div></div>;
}
