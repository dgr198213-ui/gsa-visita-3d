import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storageSystems, type StorageSystemId } from "../data/storageSystems";
gsap.registerPlugin(ScrollTrigger);

type Props = { onZoneChange: (id: StorageSystemId) => void; reduced: boolean };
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
function upright(p:THREE.Object3D,x:number,z:number,height=6.2) {
  box(p,M.blue,x,height/2,z,.095,height,.075);
  for(let y=.22;y<height-.15;y+=.1) box(p,M.dark,x,y,z+.039,.035,.025,.008);
  box(p,M.zinc,x,.055,z,.34,.11,.28);
  [-.09,.09].forEach(dx=>box(p,M.dark,x+dx,.025,z,.035,.05,.035));
}
function beam(p:THREE.Object3D,x:number,y:number,z:number,length:number) {
  box(p,M.orange,x,y,z,length,.105,.075);
  [-length/2+.055,length/2-.055].forEach(dx=>{
    box(p,M.orange,x+dx,y-.02,z,.11,.2,.08);
    for(let n=0;n<3;n++) box(p,M.dark,x+dx,y-.07+n*.045,z+.044,.018,.018,.009);
  });
}
function palletLoad(p:THREE.Object3D,x:number,y:number,z:number,variant=0) {
  const wood=variant%2?M.box2:M.wood;
  [-.42,0,.42].forEach(dx=>box(p,wood,x+dx,y+.055,z, .34,.11,.96));
  [-.42,0,.42].forEach(dx=>box(p,M.wood,x+dx,y+.015,z,.12,.03,.96));
  const cargo=variant%3===0?M.box:variant%3===1?M.box2:M.green;
  box(p,cargo,x,y+.55,z,.98,1.0,.78);
  box(p,M.zinc,x,y+.55,z,.99,.035,.79);
}
function diagonalBay(p:THREE.Object3D,x:number,z1:number,z2:number,y1:number,y2:number) {
  strut(p,new THREE.Vector3(x,y1,z1),new THREE.Vector3(x,y2,z2),M.zinc,.035);
}

function conventional(g:THREE.Group) {
  // Tres módulos de paletización: bastidores triangulados, largueros y unidades de carga.
  const bays=[-2.65,0,2.65], frames=[-4,-1.33,1.33,4];
  frames.forEach((z)=>{
    upright(g,-3.15,z,6.1); upright(g,3.15,z,6.1);
    diagonalBay(g,-3.15,z-.0,z+.88,.25,2.9); diagonalBay(g,-3.15,z+.88,z,2.9,5.75);
    diagonalBay(g,3.15,z-.0,z+.88,.25,2.9); diagonalBay(g,3.15,z+.88,z,2.9,5.75);
    box(g,M.zinc,0,5.95,z,6.3,.07,.07);
  });
  [1.55,3.35,5.15].forEach((y,level)=>{
    bays.forEach((z,i)=>{
      beam(g,0,y,z,6.15);
      [-2.25,2.25].forEach(x=>palletLoad(g,x,y+.12,z,i+level));
    });
  });
  // Protectores de puntal y placas de identificación ilustrativas.
  [-3.15,3.15].forEach(x=>[-4,-1.33,1.33,4].forEach(z=>{
    box(g,M.yellow,x,.32,z,.22,.62,.22);
    box(g,M.dark,x,.68,z,.26,.06,.26);
  }));
}
function compact(g:THREE.Group) {
  // Bloque drive-in con calles profundas; carriles de apoyo a ambos lados de cada palet.
  const aisles=[-2.55,0,2.55];
  [-3.7,-1.25,1.25,3.7].forEach(x=>[-2.35,2.35].forEach(z=>{
    upright(g,x,z,5.8);
    diagonalBay(g,x,z,z+.8,.3,2.8); diagonalBay(g,x,z+.8,z,2.8,5.5);
  }));
  aisles.forEach((x,lane)=>{
    [1.0,2.45,3.9].forEach((y,level)=>{
      [-1.65,-.55,.55,1.65].forEach((z,depth)=>{
        [-.48,.48].forEach(dx=>box(g,M.zinc,x+dx,y,z,.075,.09,1.0));
        palletLoad(g,x,y+.08,z,lane+depth+level);
      });
    });
    box(g,M.yellow,x,.035,0,.09,.07,5.5);
  });
  [-3.7,3.7].forEach(x=>box(g,M.orange,x,.18,0,.16,.3,5.2));
}
function cantilever(g:THREE.Group) {
  // Columnas en voladizo con bases extendidas, brazos y paquetes de material largo.
  [-3,-1,1,3].forEach(x=>{
    box(g,M.blue,x,2.9,0,.2,5.8,.22);
    box(g,M.dark,x,.18,0,1.25,.22,1.05);
    strut(g,new THREE.Vector3(x,.3,0),new THREE.Vector3(x,2.7,-.65),M.zinc,.07);
    [-2.2,-1.1,0,1.1,2.2].forEach(z=>{
      [-.0,.0].forEach(()=>box(g,M.orange,x,1.0,z,1.65,.13,.14));
      box(g,M.orange,x,2.25,z,1.65,.13,.14);
      box(g,M.orange,x,3.5,z,1.65,.13,.14);
    });
  });
  // Perfiles, tubos y tableros representados como haces longitudinales.
  for(let i=0;i<5;i++){
    const z=-1.55+i*.72;
    box(g,i%2?M.zinc:M.dark,0,1.12,z,7.4,.11,.12);
    box(g,M.wood,0,2.37,z,7.4,.16,.18);
    roller(g,0,3.62,z,7.4,.07);
  }
  [-3,-1,1,3].forEach(x=>box(g,M.yellow,x,.08,0,1.35,.08,1.15));
}
function dynamic(g:THREE.Group) {
  // Canales FIFO inclinados: rodillos transversales, frenos y separador en descarga.
  [-3.3,-1.1,1.1,3.3].forEach(x=>[-2.1,2.1].forEach(z=>upright(g,x,z,4.7)));
  [-2.2,0,2.2].forEach((x,lane)=>{
    for(let r=0;r<13;r++){
      const z=-2.25+r*.36, y=2.1-r*.018;
      roller(g,x,y,z,1.85,.055);
    }
    [-.92,.92].forEach(dx=>box(g,M.blue,x+dx,2.05,0,.055,.14,4.8));
    box(g,M.orange,x,1.92,-2.25,1.95,.16,.16);
    box(g,M.yellow,x,2.02,2.12,1.95,.2,.12);
    palletLoad(g,x,2.2,1.45,lane);
  });
  // Bastidores y arriostramiento trasero.
  [-3.3,3.3].forEach(x=>diagonalBay(g,x,-2.1,2.1,.3,4.4));
}
function mezzanine(g:THREE.Group) {
  // Entreplanta de estructura metálica con piso, escalera y protección perimetral.
  [-3.2,3.2].forEach(x=>[-1.8,1.8].forEach(z=>{
    box(g,M.blue,x,2.0,z,.2,4,.2);
    box(g,M.dark,x,.12,z,.48,.18,.48);
  }));
  [-3.2,0,3.2].forEach(x=>box(g,M.blue,x,3.95,0,.22,.24,4.1));
  [-3.2,3.2].forEach(z=>box(g,M.dark,0,3.95,z,6.6,.24,.22));
  box(g,M.zinc,0,4.12,0,6.4,.16,3.8);
  // Paneles de piso modulares.
  for(let x=-2.8;x<=2.81;x+=.7) box(g,M.zinc,x,4.22,0,.66,.055,3.65);
  // Barandilla con montantes, pasamanos y rodapié.
  [-2.8,-1.4,0,1.4,2.8].forEach(x=>box(g,M.blue,x,4.78,-1.83,.055,1.05,.055));
  box(g,M.orange,0,5.28,-1.83,6.0,.07,.07); box(g,M.orange,0,4.35,-1.83,6.0,.07,.07);
  box(g,M.dark,0,4.3,-1.72,6.0,.15,.08);
  // Escalera inclinada con peldaños y dos zancas.
  strut(g,new THREE.Vector3(-2.2,.25,2.5),new THREE.Vector3(-2.2,4.1,-1.2),M.dark,.1);
  strut(g,new THREE.Vector3(-1.0,.25,2.5),new THREE.Vector3(-1.0,4.1,-1.2),M.dark,.1);
  for(let i=0;i<12;i++) box(g,M.zinc,-1.6,.35+i*.31,2.35-i*.3,1.25,.07,.34);
}
function picking(g:THREE.Group) {
  // Estantería manual de media carga: montantes, largueros, paneles y cajas.
  [-3.1,-1.05,1.05,3.1].forEach(x=>[-1,1].forEach(z=>{
    upright(g,x,z,3.8);
    diagonalBay(g,x,z,z+.55,.2,1.9); diagonalBay(g,x,z+.55,z,1.9,3.6);
  }));
  [.65,1.55,2.45,3.35].forEach((y,level)=>{
    [-2.1,0,2.1].forEach(x=>{
      beam(g,x,y,0,1.9);
      box(g,M.zinc,x,y+.08,0,1.85,.055,1.85);
      for(let b=0;b<3;b++){
        const bx=x-.55+b*.55;
        box(g,level%2?M.green:M.box,bx,y+.38,0,.46,.58,1.2);
      }
    });
  });
  box(g,M.dark,0,.08,2.2,7.8,.16,.45);
}
function automated(g:THREE.Group) {
  // AS/RS de paletas: dos calles altas y mástil de transelevador con carro extractor.
  [-3.2,-1.0,1.0,3.2].forEach(x=>{
    [-1.25,1.25].forEach(z=>{
      upright(g,x,z,8.5);
      diagonalBay(g,x,z,z+.8,.3,4.2); diagonalBay(g,x,z+.8,z,4.2,8.2);
    });
    [1.25,2.8,4.35,5.9,7.45].forEach((y,level)=>{
      [-1.25,1.25].forEach(z=>{
        beam(g,x,y,z,1.95);
        palletLoad(g,x,y+.12,z,level);
      });
    });
  });
  // Carriles de guiado inferior/superior y transportadores de cabecera.
  box(g,M.dark,0,.12,0,.18,.16,6.5); box(g,M.dark,0,8.35,0,.18,.16,6.5);
  box(g,M.orange,0,4.0,0,.22,7.6,.24);
  box(g,M.zinc,0,4.0,0,.78,.28,.7);
  box(g,M.dark,0,4.0,.48,1.15,.12,.12);
  for(let i=0;i<12;i++) roller(g,-4.0+i*.72,.55,3.8,1.1,.055);
  box(g,M.orange,0,.48,3.8,8.2,.12,.18);
  box(g,M.yellow,0,.08,3.8,8.5,.08,.28);
}
function mobile(g:THREE.Group) {
  // Bloques de estantería sobre chasis y una única calle de acceso activa.
  [-3.3,-1.8,1.8,3.3].forEach((x)=>{
    box(g,M.blue,x,2.7,0,.28,5.4,1.65);
    [1.0,2.35,3.7,5.05].forEach((y)=>box(g,M.orange,x,y,0,1.55,.09,1.5));
    box(g,M.dark,x,.16,0,1.9,.14,1.9); box(g,M.zinc,x,.035,0,2.1,.05,2.05);
  });
  box(g,M.yellow,0,.018,0,1.25,.035,6.8);
  box(g,M.orange,0,.2,0,1.1,.08,6.8);
  [-.62,.62].forEach((x)=>box(g,M.zinc,x,.08,0,.06,.08,7.0));
  box(g,M.yellow,0,1.0,-3.35,1.35,.12,.1); box(g,M.yellow,0,1.0,3.35,1.35,.12,.1);
}
function shuttle(g:THREE.Group) {
  // Canales profundos con carriles de rodadura y carro satélite visible.
  [-3.3,-1.1,1.1,3.3].forEach((x)=>[-2.2,2.2].forEach((z)=>upright(g,x,z,5.2)));
  [-2.2,0,2.2].forEach((x,lane)=>{
    [-1.55,1.55].forEach((z)=>box(g,M.zinc,x,1.15,z,.09,.12,4.1));
    [1.1,2.45,3.8].forEach((y,level)=>{
      box(g,M.orange,x,y,0,2.9,.08,.08);
      [-1.35,0,1.35].forEach((z,depth)=>palletLoad(g,x,y+.08,z,lane+level+depth));
    });
    box(g,M.orange,x,.2,0,2.8,.12,.22); box(g,M.yellow,x,.12,-2.1,2.8,.1,.12);
  });
  box(g,M.dark,0,1.0,-2.55,8.0,.12,.12);
}
function miniload(g:THREE.Group) {
  // Estantería alta para cubetas, carro extractor y transportador de cabecera.
  [-3.1,-1.05,1.05,3.1].forEach((x)=>[-1.3,1.3].forEach((z)=>{
    upright(g,x,z,7.2);
    [1.1,2.35,3.6,4.85,6.1].forEach((y)=>{
      beam(g,x,y,z,1.85);
      box(g,M.box,x,y+.28,z,.95,.42,1.05);
    });
  }));
  box(g,M.orange,0,3.6,0,.22,7.0,.2);
  box(g,M.zinc,0,3.6,0,.8,.18,.55);
  for(let i=0;i<10;i++) roller(g,-3.5+i*.78,.45,3.5,.9,.05);
  box(g,M.orange,0,.48,3.5,7.8,.12,.18); box(g,M.yellow,0,.08,3.5,8.2,.08,.25);
}
function autoportant(g:THREE.Group) {
  // Envolvente conceptual: racks, prolongadores, cubierta y fachadas.
  [-3.2,-1.6,0,1.6,3.2].forEach((x)=>{
    [-1.65,1.65].forEach((z)=>{
      upright(g,x,z,9.2);
      [1.3,2.8,4.3,5.8,7.3,8.6].forEach((y)=>beam(g,x,y,z,1.95));
    });
  });
  box(g,M.dark,0,9.25,0,8.2,.22,4.2);
  box(g,M.glass,0,5.0,-2.35,8.0,8.0,.08);
  box(g,M.glass,-4.15,5.0,0,.08,8.0,4.8);
  strut(g,new THREE.Vector3(-4,8.9,0),new THREE.Vector3(0,10.4,0),M.zinc,.1);
  strut(g,new THREE.Vector3(0,10.4,0),new THREE.Vector3(4,8.9,0),M.zinc,.1);
  box(g,M.yellow,0,.03,0,8.8,.06,4.8);
}
function shell(s:THREE.Scene) {
  box(s,M.floor,0,-.28,-9,52,.55,150);
  box(s,M.dark,0,9.5,-84,52,19,.45);box(s,M.dark,-25.8,9.5,-9,.45,19,150);box(s,M.dark,25.8,9.5,-9,.45,19,150);
  for(let z=60;z>=-78;z-=12){[-24,24].forEach(x=>box(s,M.blue,x,9.3,z,.32,18.6,.32));strut(s,new THREE.Vector3(-24,18.2,z),new THREE.Vector3(24,18.2,z),M.dark,.16);strut(s,new THREE.Vector3(-24,18.2,z),new THREE.Vector3(0,14.8,z),M.zinc,.09);strut(s,new THREE.Vector3(0,14.8,z),new THREE.Vector3(24,18.2,z),M.zinc,.09);}
  for(let z=58;z>=-76;z-=8){box(s,M.yellow,-4.2,.012,z,.055,.025,6.5);box(s,M.yellow,4.2,.012,z,.055,.025,6.5);}
  box(s,M.yellow,0,.015,-9,3.2,.03,142);
  for(let z=55;z>=-73;z-=12){box(s,M.glass,-9,17.4,z,.8,.08,.16);box(s,M.glass,9,17.4,z,.8,.08,.16);}
}
export default function WarehouseScene({onZoneChange,reduced}:Props) {
  const host=useRef<HTMLDivElement>(null);const callback=useRef(onZoneChange);const reducedMotion=useRef(reduced);callback.current=onZoneChange;
  useEffect(()=>{reducedMotion.current=reduced;},[reduced]);
  useEffect(()=>{
    const root=host.current;if(!root)return;let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});}catch{root.dataset.webgl="unavailable";return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;root.appendChild(renderer.domElement);
    const scene=new THREE.Scene();scene.background=new THREE.Color(0xe8ece9);scene.fog=new THREE.Fog(0xe8ece9,65,125);
    const isMobile=()=>root.clientWidth<850;const camera=new THREE.PerspectiveCamera(isMobile()?58:43,root.clientWidth/root.clientHeight,.1,220);camera.position.set(0,14,isMobile()?64:58);
    scene.add(new THREE.HemisphereLight(0xf5f7f5,0x68777a,2.15));const sun=new THREE.DirectionalLight(0xffe6c6,3.2);sun.position.set(-18,30,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;scene.add(sun);
    const fill=new THREE.DirectionalLight(0xc8e0ee,1.15);fill.position.set(18,12,-35);scene.add(fill);shell(scene);
    const builders=[conventional,compact,cantilever,dynamic,mobile,shuttle,mezzanine,picking,miniload,automated,autoportant],zs=[48,36,24,12,0,-12,-24,-36,-48,-60,-72],xs=[-12,12,-12,12,-12,12,-12,12,-12,12,0];
    builders.forEach((build,i)=>{const x=xs[i],z=zs[i];const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);build(g);
      // Delimitación visual de cada sector y su zona de trabajo.
      const w=i===10?13:12,d=11.2;
      box(scene,M.yellow,x,.018,z-d/2,w,.035,.07);box(scene,M.yellow,x,.018,z+d/2,w,.035,.07);
      box(scene,M.yellow,x-w/2,.018,z,.07,.035,d);box(scene,M.yellow,x+w/2,.018,z,.07,.035,d);
    });
    // Cada parada centra la cámara en el sistema correspondiente; antes los objetivos
    // estaban desplazados respecto a varias zonas y la vista acababa mostrando suelo vacío.
    const cameraPoints=[[0,14,68],...zs.map((z,i)=>[xs[i],9.3,z+10] as [number,number,number])];
    const targetPoints=[[0,2.5,48],...zs.map((z,i)=>[xs[i],3.1,z] as [number,number,number])];
    const path=new THREE.CatmullRomCurve3(cameraPoints.map(p=>new THREE.Vector3(p[0],p[1]+(isMobile()?0.8:0),p[2]))),aim=new THREE.CatmullRomCurve3(targetPoints.map(p=>new THREE.Vector3(p[0],p[1],p[2])));
    const zoneCount=storageSystems.length;let progress=0,raf=0;const render=()=>{raf=0;const p=reducedMotion.current?Math.round(progress*zoneCount)/zoneCount:progress;camera.position.copy(path.getPoint(p));camera.lookAt(aim.getPoint(p));renderer.render(scene,camera);};const queue=()=>{if(!raf)raf=requestAnimationFrame(render);};
    const state={p:0};const tween=gsap.to(state,{p:1,ease:"none",onUpdate:()=>{progress=state.p;queue();callback.current(storageSystems[Math.min(zoneCount-1,Math.floor(progress*zoneCount))].id);},scrollTrigger:{trigger:"#scroll-runway",start:"top top",end:"bottom bottom",scrub:1,invalidateOnRefresh:true}});
    const resize=()=>{if(!root.isConnected)return;camera.aspect=root.clientWidth/root.clientHeight;camera.fov=isMobile()?58:43;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight);queue();};const observer=new ResizeObserver(resize);observer.observe(root);queue();
    const lost=(e:Event)=>{e.preventDefault();root.dataset.webgl="lost";};renderer.domElement.addEventListener("webglcontextlost",lost);
    return()=>{observer.disconnect();tween.scrollTrigger?.kill();tween.kill();cancelAnimationFrame(raf);renderer.domElement.removeEventListener("webglcontextlost",lost);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>{if(!Object.values(M).includes(m as never))m.dispose();});else if(!Object.values(M).includes(o.material as never))o.material.dispose();}});renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <div className="scene" ref={host} aria-label="Showroom tridimensional de once sistemas de almacenaje"><div className="scene-hint">SHOWROOM LOGÍSTICO · MODELO 3D</div><div className="webgl-fallback"><strong>Vista 3D no disponible</strong><p>El recorrido sigue disponible mediante las once fichas de sistemas de almacenaje.</p></div></div>;
}
