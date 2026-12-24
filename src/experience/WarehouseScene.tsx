import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storageSystems, type StorageSystemId } from "../data/storageSystems";
import { mezzanineLayout } from "./mezzanineLayout";
import { hotspotAnchors } from "./hotspotAnchors";
import { createUprightPerforations } from "./perforationInstances";
gsap.registerPlugin(ScrollTrigger);

type Props = { onZoneChange: (id: StorageSystemId) => void; onHotspotSelect: (systemId: StorageSystemId, hotspotId: string) => void; focusHotspot: string | null; reduced: boolean; compactMode: "drive-in" | "drive-through" };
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
  glass: new THREE.MeshStandardMaterial({ color: 0x91b6bd, metalness: .15, roughness: .25, transparent: true, opacity: .16, depthWrite: false }),
};
const geo = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(.5, .5, 1, 12);
const pendingPerforations = new WeakMap<THREE.Object3D, THREE.Matrix4[]>();
const perforationDummy = new THREE.Object3D();
function queueUprightPerforations(parent: THREE.Object3D, x: number, z: number, height: number) {
  const transforms = pendingPerforations.get(parent) ?? [];
  for (const [px, py, pz, sx, sy, sz] of createUprightPerforations(x, z, height)) {
    perforationDummy.position.set(px, py, pz);
    perforationDummy.rotation.set(0, 0, 0);
    perforationDummy.scale.set(sx, sy, sz);
    perforationDummy.updateMatrix();
    transforms.push(perforationDummy.matrix.clone());
  }
  pendingPerforations.set(parent, transforms);
}
function flushUprightPerforations(parent: THREE.Object3D) {
  const transforms = pendingPerforations.get(parent);
  if (!transforms?.length) return;
  const mesh = new THREE.InstancedMesh(geo, M.dark, transforms.length);
  transforms.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = true;
  mesh.name = "upright-perforations-instanced";
  parent.add(mesh);
  pendingPerforations.delete(parent);
}

function box(p: THREE.Object3D, m: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
  const o = new THREE.Mesh(geo, m); o.position.set(x,y,z); o.scale.set(w,h,d); o.castShadow = m !== M.glass; o.receiveShadow = m !== M.glass; p.add(o); return o;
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
  queueUprightPerforations(p, x, z, height);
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
function beamZ(p:THREE.Object3D,x:number,y:number,z:number,length:number) {
  box(p,M.orange,x,y,z,.075,.105,length);
  [-length/2+.055,length/2-.055].forEach(dz=>{
    box(p,M.orange,x,y-.02,z+dz,.08,.2,.11);
    for(let n=0;n<3;n++) box(p,M.dark,x+.044,y-.07+n*.045,z+dz,.009,.018,.018);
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
function rackFrameBrace(p:THREE.Object3D,z:number,left:number,right:number) {
  strut(p,new THREE.Vector3(-3.15,left,z),new THREE.Vector3(3.15,right,z),M.zinc,.04);
  strut(p,new THREE.Vector3(3.15,left,z),new THREE.Vector3(-3.15,right,z),M.zinc,.04);
}

function conventional(g:THREE.Group) {
  // APR: bastidores en planos verticales, largueros entre puntales y cargas dentro del vano.
  const bays=[-2.65,0,2.65], frames=[-4,-1.33,1.33,4];
  frames.forEach((z)=>{
    upright(g,-3.15,z,6.1); upright(g,3.15,z,6.1);
    [0.28,2.85,5.7].forEach(y=>box(g,M.zinc,0,y,z,6.25,.055,.055));
    rackFrameBrace(g,z,.35,2.75); rackFrameBrace(g,z,2.75,5.55);
    [-3.15,3.15].forEach(x=>{box(g,M.yellow,x,.32,z,.22,.62,.22);box(g,M.dark,x,.68,z,.26,.06,.26);[-.07,.07].forEach(dx=>box(g,M.zinc,x+dx,.09,z,.035,.08,.06));});
  });
  [1.55,3.35,5.15].forEach((y,level)=>bays.forEach((z,i)=>{
    beam(g,0,y,z,6.15);
    [-2.25,2.25].forEach(x=>palletLoad(g,x,y+.12,z,i+level));
    [-2.72,2.72].forEach(x=>box(g,M.yellow,x,y+.08,z,.035,.12,.05));
  }));
  // Largueros superiores y cruces de bastidor visibles desde el frente del recorrido.
  [-4,-1.33,1.33,4].forEach(z=>{beam(g,0,5.88,z,6.15);rackFrameBrace(g,z,5.72,6.02);});
}
function compact(g:THREE.Group, compactMode: "drive-in" | "drive-through" = "drive-through") {
  // Compactación: variante explícita Drive-Through, con dos frentes operativos.
  // Drive-In puede reutilizar la misma construcción pasando compactMode = "drive-in".
  const supports=[-3.7,-1.25,1.25,3.7], lanes=[-2.5,0,2.5];
  supports.forEach(x=>[-2.35,2.35].forEach(z=>{upright(g,x,z,5.8);[.35,2.8,5.35].forEach(y=>box(g,M.zinc,x,y,z,.055,.055,.055));}));
  [-2.35,2.35].forEach(z=>{strut(g,new THREE.Vector3(-3.7,.35,z),new THREE.Vector3(3.7,2.8,z),M.zinc,.04);strut(g,new THREE.Vector3(3.7,2.8,z),new THREE.Vector3(-3.7,5.35,z),M.zinc,.04);});
  [-2.35,2.35].forEach(z=>[.35,2.8,5.35].forEach(y=>beam(g,0,y,z,7.35)));
  lanes.forEach((x,lane)=>{
    [1.0,2.45,3.9].forEach((y,level)=>{
      [-.48,.48].forEach(dx=>{box(g,M.zinc,x+dx,y,0,.07,.09,4.6);box(g,M.dark,x+dx,y+.13,0,.13,.06,4.7);});
      [-1.65,-.55,.55,1.65].forEach((z,depth)=>palletLoad(g,x,y+.08,z,lane+depth+level));
    });
    box(g,M.yellow,x,.035,0,.09,.07,5.5);
    if(compactMode === "drive-in") {
      // Un único tope posterior y un frente de operación abierto.
      box(g,M.orange,x,.28,2.45,.16,.32,.16);
      box(g,M.yellow,x,.09,-2.8,.12,.04,.7);
    } else {
      // Dos frentes abiertos: las guías rematan el canal sin crear topes equivalentes.
      [-2.45,2.45].forEach(z=>{
        box(g,M.orange,x,.2,z,.16,.2,.1);
        box(g,M.yellow,x,.09,z,.12,.04,.7);
      });
    }
  });
  [-3.7,3.7].forEach(x=>box(g,M.orange,x,.18,0,.16,.3,5.2));
  // Flechas conceptuales de entrada y salida para que el modo Drive-Through sea legible.
  if(compactMode === "drive-through") {
    [-2.9,2.9].forEach(z=>box(g,M.orange,0,.06,z,1.15,.035,.08));
  }
}
function cantilever(g:THREE.Group) {
  // Cantilever: columnas alineadas longitudinalmente; brazos transversales y haces de carga longitudinales.
  [-3,-1,1,3].forEach(x=>{
    box(g,M.blue,x,2.9,0,.2,5.8,.22); box(g,M.dark,x,.18,0,1.25,.22,1.05);
    strut(g,new THREE.Vector3(x,.3,0),new THREE.Vector3(x,2.7,-.65),M.zinc,.07);
    [1.0,2.25,3.5].forEach(y=>[-2.2,-1.1,0,1.1,2.2].forEach(z=>{
      box(g,M.orange,x,y,z,.14,.13,1.65); box(g,M.yellow,x,y+.18,z,.18,.06,.06);
    }));
  });
  for(let i=0;i<5;i++){const z=-1.55+i*.72;box(g,i%2?M.zinc:M.dark,0,1.12,z,7.4,.11,.12);box(g,M.wood,0,2.37,z,7.4,.16,.18);roller(g,0,3.62,z,7.4,.07);}
  [-3,-1,1,3].forEach(x=>{box(g,M.yellow,x,.08,0,1.35,.08,1.15);box(g,M.dark,x,.55,0,.28,.08,1.25);});
  [-2,0,2].forEach(z=>{strut(g,new THREE.Vector3(-3,.45,z),new THREE.Vector3(-1,2.8,z),M.zinc,.045);strut(g,new THREE.Vector3(1,.45,z),new THREE.Vector3(3,2.8,z),M.zinc,.045);});
  // Puentes longitudinales y retenciones continuas para leer la estabilidad y el apoyo de la carga.
  [-2.2,2.2].forEach(z=>{box(g,M.dark,0,4.65,z,6.4,.09,.09);[-3,-1,1,3].forEach(x=>strut(g,new THREE.Vector3(x,4.2,z),new THREE.Vector3(x,5.0,z),M.zinc,.04));});
  [1.0,2.25,3.5].forEach(y=>[-2.2,2.2].forEach(z=>box(g,M.yellow,0,y+.12,z,6.2,.07,.07)));
}
function dynamic(g:THREE.Group) {
  // Dinámica FIFO: canales inclinados, frenos diferenciados, separador de salida y doble frente operativo.
  [-3.3,-1.1,1.1,3.3].forEach(x=>[-2.1,2.1].forEach(z=>upright(g,x,z,4.7)));
  [-2.2,0,2.2].forEach((x,lane)=>{
    for(let r=0;r<13;r++){const z=-2.25+r*.36,y=2.28-r*.028;roller(g,x,y,z,1.85,.055);if(r%4===0)box(g,M.dark,x,y+.08,z,.25,.07,.12);}
    [-.92,.92].forEach(dx=>box(g,M.blue,x+dx,2.05,0,.055,.14,4.8));
    box(g,M.orange,x,2.02,-2.25,1.95,.16,.16);box(g,M.yellow,x,2.02,2.12,1.95,.2,.12);
    box(g,M.yellow,x,2.16,-2.05,.12,.42,.08);box(g,M.orange,x,2.22,-1.84,.2,.08,.32);palletLoad(g,x,2.33,1.45,lane);palletLoad(g,x,2.20,.35,lane+1);
  });
  [-3.3,3.3].forEach(x=>{diagonalBay(g,x,-2.1,2.1,.35,4.35);box(g,M.yellow,x,.3,0,.28,.55,.28);});
  [-2.1,2.1].forEach(z=>[.35,2.35,4.35].forEach(y=>beam(g,0,y,z,6.6)));
}
function mezzanine(g:THREE.Group) {
  // Modelo didáctico: forjado modular con hueco de escalera y transferencia protegida.
  const L = mezzanineLayout;
  const deckY = L.deckY;
  const overlaps = (aMin:number,aMax:number,bMin:number,bMax:number) => aMin < bMax && aMax > bMin;

  [-3.2,3.2].forEach(x=>[-1.8,1.8].forEach(z=>{
    box(g,M.blue,x,2.0,z,.2,4,.2);
    box(g,M.dark,x,.12,z,.48,.18,.48);
  }));
  [-3.2,0,3.2].forEach(x=>box(g,M.blue,x,3.95,0,.22,.24,4.1));
  [-3.2,3.2].forEach(z=>box(g,M.dark,0,3.95,z,6.6,.24,.22));

  // Paneles de piso separados: se dejan libres el hueco de escalera y el de transferencia.
  for(let x=-2.9;x<=2.91;x+=.6) {
    for(let z=-1.5;z<=1.51;z+=.6) {
      const stairHole = overlaps(x-.28,x+.28,L.stairOpening.minX,L.stairOpening.maxX) &&
        overlaps(z-.28,z+.28,L.stairOpening.minZ,L.stairOpening.maxZ);
      const transferHole = overlaps(x-.28,x+.28,L.transferOpening.minX,L.transferOpening.maxX) &&
        overlaps(z-.28,z+.28,L.transferOpening.minZ,L.transferOpening.maxZ);
      if(!stairHole && !transferHole) box(g,M.zinc,x,deckY-.08,z,.56,.16,.56);
    }
  }

  // Barandilla perimetral: pasamanos superior, travesaño intermedio y rodapié.
  const railSegment=(x1:number,x2:number,z:number)=>{
    const length=x2-x1, mid=(x1+x2)/2;
    box(g,M.orange,mid,deckY+L.guardrailHeight,z,length,.07,.07);
    box(g,M.orange,mid,deckY+.5,z,length,.055,.055);
    box(g,M.yellow,mid,deckY+L.toeBoardHeight/2,z,length,.07,L.toeBoardHeight);
    for(let x=x1;x<=x2+.01;x+=1.2) box(g,M.blue,x,deckY+.5,z,.055,1,.055);
  };
  const sideRail=(x:number,z1:number,z2:number)=>{
    const length=z2-z1, mid=(z1+z2)/2;
    box(g,M.orange,x,deckY+L.guardrailHeight,mid,.07,.07,length);
    box(g,M.orange,x,deckY+.5,mid,.055,.055,length);
    box(g,M.yellow,x,deckY+L.toeBoardHeight/2,mid,.07,L.toeBoardHeight,length);
    for(let z=z1;z<=z2+.01;z+=1.2) box(g,M.blue,x,deckY+.5,z,.055,1,.055);
  };
  sideRail(-3.2,-1.8,1.8);
  sideRail(3.2,-1.8,1.8);
  railSegment(-3.2,3.2,-1.83);
  // El frente queda abierto únicamente donde desembarca la escalera.
  railSegment(-3.2,L.stairOpening.minX,1.83);
  railSegment(L.stairOpening.maxX,3.2,1.83);

  // Hueco de escalera en el borde del forjado y pequeño descansillo de llegada.
  const stairX=L.stair.centerX;
  box(g,M.zinc,stairX,deckY-.035,.36,1.5,.07,.58);
  [-.82,.82].forEach(dx=>{
    const x=stairX+dx;
    strut(g,new THREE.Vector3(x,L.stair.startY,L.stair.startZ),
      new THREE.Vector3(x,deckY,L.stair.topZ),M.dark,.1);
    // Pasamanos doble inclinado y montantes de apoyo.
    strut(g,new THREE.Vector3(x,L.stair.startY+.95,L.stair.startZ),
      new THREE.Vector3(x,deckY+.95,L.stair.topZ-.35),M.orange,.055);
    strut(g,new THREE.Vector3(x,L.stair.startY+.5,L.stair.startZ),
      new THREE.Vector3(x,deckY+.5,L.stair.topZ-.35),M.orange,.045);
    for(let i=0;i<=L.stair.stepCount;i+=4) {
      const y=L.stair.startY+i*L.stair.riser;
      const z=L.stair.startZ-i*L.stair.tread;
      strut(g,new THREE.Vector3(x,y+.12,z),
        new THREE.Vector3(x,y+.9,z),M.orange,.045);
    }
  });
  for(let i=0;i<L.stair.stepCount;i++) {
    const topY=L.stair.startY+(i+1)*L.stair.riser;
    const z=L.stair.startZ-(i+1)*L.stair.tread+L.stair.tread/2;
    box(g,M.zinc,stairX,topY-.035,z,L.stair.width,.07,L.stair.tread*.92);
    box(g,M.yellow,stairX-L.stair.width/2+.035,topY-.012,z,.07,.025,L.stair.tread*.88);
  }

  // Hueco interior para trasvase de paletas: perímetro señalizado y puerta cerrada.
  const T=L.transferOpening;
  const tx=(T.minX+T.maxX)/2, tz=(T.minZ+T.maxZ)/2;
  const tw=T.maxX-T.minX, td=T.maxZ-T.minZ;
  box(g,M.yellow,tx,deckY+.015,T.minZ,tw,.045,.045);
  box(g,M.yellow,tx,deckY+.015,T.maxZ,tw,.045,.045);
  box(g,M.yellow,T.minX,deckY+.015,tz,.045,.045,td);
  box(g,M.yellow,T.maxX,deckY+.015,tz,.045,.045,td);
  // Protección en tres lados; la puerta basculante/corredera queda representada cerrada.
  [-.72,.72].forEach(dx=>{
    const x=tx+dx;
    [T.minZ+.08,T.maxZ-.08].forEach(z=>box(g,M.blue,x,deckY+.5,z,.06,1,.06));
    box(g,M.orange,x,deckY+L.guardrailHeight,tz,.07,.07,td);
    box(g,M.orange,x,deckY+.5,tz,.055,.055,td);
    box(g,M.yellow,x,deckY+L.toeBoardHeight/2,tz,.07,L.toeBoardHeight,td);
  });
  box(g,M.orange,tx,deckY+L.guardrailHeight,T.minZ+.08,tw,.07,.07);
  box(g,M.orange,tx,deckY+.5,T.minZ+.08,tw,.055,.055);
  box(g,M.yellow,tx,deckY+L.toeBoardHeight/2,T.maxZ,tw,.07,L.toeBoardHeight);
  // Hoja de puerta en el lado de acceso, con jambas y dos travesaños visibles.
  [T.minX+.03,T.maxX-.03].forEach(x=>box(g,M.blue,x,deckY+.5,T.maxZ-.04,.06,1,.06));
  box(g,M.orange,tx,deckY+.5,T.maxZ-.04,.055,1,.055);
  box(g,M.orange,tx,deckY+L.guardrailHeight,T.maxZ-.04,tw,.07,.07);
  box(g,M.orange,tx,deckY+.5,T.maxZ-.04,tw,.055,.055);
  strut(g,new THREE.Vector3(T.minX+.08,deckY+.18,T.maxZ-.04),
    new THREE.Vector3(T.maxX-.08,deckY+.9,T.maxZ-.04),M.orange,.035);

  // Rodapié lateral del hueco de escalera, sin cerrar el desembarco.
  [-.82,.82].forEach(dx=>{
    box(g,M.yellow,stairX+dx,deckY+L.toeBoardHeight/2,.95,.07,L.toeBoardHeight,.95);
  });
}
function picking(g:THREE.Group) {
  // Picking/media carga: cuatro niveles dentro de la coronación, cajas, divisores y protecciones.
  [-3.1,-1.05,1.05,3.1].forEach(x=>[-1,1].forEach(z=>{upright(g,x,z,4.2);[.35,1.9,3.45].forEach(y=>box(g,M.zinc,x,y,z,.05,.05,.05));}));
  [.65,1.55,2.45,3.35].forEach((y,level)=>[-2.1,0,2.1].forEach(x=>{beam(g,x,y,0,1.9);box(g,M.zinc,x,y+.08,0,1.85,.055,1.85);for(let b=0;b<3;b++){const bx=x-.55+b*.55;box(g,level%2?M.green:M.box,bx,y+.38,0,.46,.58,1.2);box(g,M.dark,bx,y+.38,-.62,.025,.58,.035);}}));
  box(g,M.dark,0,.08,2.2,7.8,.16,.45);[-3.1,3.1].forEach(x=>box(g,M.yellow,x,.38,0,.3,.72,.3));
  // Pasarela baja de reposición, separada de las ubicaciones de picking.
  box(g,M.zinc,0,.22,1.55,7.3,.08,.72);box(g,M.orange,0,.65,1.88,7.3,.06,.06);box(g,M.orange,0,.65,1.22,7.3,.06,.06);
  [-1,1].forEach(z=>{strut(g,new THREE.Vector3(-3.1,.35,z),new THREE.Vector3(-1.05,1.9,z),M.zinc,.035);strut(g,new THREE.Vector3(1.05,1.9,z),new THREE.Vector3(3.1,.35,z),M.zinc,.035);});
}
function automated(g:THREE.Group) {
  // AS/RS: dos alineaciones de rack enfrentadas a una calle central y transelevador vertical.
  const rackX=[-3.2,3.2], bays=[-2.2,0,2.2];
  rackX.forEach(x=>bays.forEach(z=>{upright(g,x,z,8.5);[.35,4.2,8.1].forEach(y=>box(g,M.zinc,x,y,z,.05,.05,.05));}));
  [1.25,2.8,4.35,5.9,7.45].forEach((y,level)=>rackX.forEach(x=>bays.forEach(z=>{
    const inward=x<0?.62:-.62;
    beam(g,x+inward,y,z,1.15);palletLoad(g,x+inward*1.2,y+.12,z,level);
  })));
  rackX.forEach(x=>{[1.25,2.8,4.35,5.9,7.45].forEach(y=>beamZ(g,x,y,0,6.0));diagonalBay(g,x,-2.2,0,.45,3.0);diagonalBay(g,x,0,2.2,3.0,5.8);});
  box(g,M.dark,0,.12,0,.18,.16,6.5);box(g,M.dark,0,8.35,0,.18,.16,6.5);
  // Transelevador centrado en la calle, con carro extractor y paleta capturada.
  box(g,M.orange,0,4.0,0,.22,7.6,.24);box(g,M.zinc,-.78,3.05,0,1.55,.28,.7);box(g,M.dark,-1.48,3.05,0,.7,.12,.12);palletLoad(g,-1.35,3.05,0,1);
  for(let i=0;i<12;i++)roller(g,-4.0+i*.72,.55,3.8,1.1,.055);box(g,M.orange,0,.48,3.8,8.2,.12,.18);box(g,M.yellow,0,.08,3.8,8.5,.08,.28);
  [-4.0,4.0].forEach(x=>box(g,M.yellow,x,4.2,0,.08,8.2,.08));
}
function mobile(g:THREE.Group) {
  // Bases móviles: cuatro carros separados, raíles bajo cada carro y una única calle central de trabajo.
  [-4.5,-1.5,1.5,4.5].forEach((x,row)=>{
    [-.62,.62].forEach(z=>upright(g,x,z,5.4));
    box(g,M.dark,x,.16,0,1.7,.14,1.7);box(g,M.zinc,x,.035,0,1.9,.05,1.85);
    [1.0,2.35,3.7,5.05].forEach((y,level)=>{beamZ(g,x,y,0,1.5);palletLoad(g,x,y+.1,0,row+level);});
  });
  // Los carros se desplazan longitudinalmente: los raíles deben ser continuos en X,
  // no repetirse en la misma coordenada mediante z+w*.0.
  [-.62,.62].forEach(z=>{
    box(g,M.dark,0,.08,z,11.6,.08,.12);
    for(let x=-5.4;x<=5.41;x+=1.2) roller(g,x,.16,z,.42,.09);
  });
  [-4.5,-1.5,1.5,4.5].forEach(x=>{strut(g,new THREE.Vector3(x,.45,-.62),new THREE.Vector3(x,2.8,.62),M.zinc,.04);strut(g,new THREE.Vector3(x,2.8,.62),new THREE.Vector3(x,5.1,-.62),M.zinc,.04);});
  // Calle activa de 1,25 m entre los chasis centrales situados en x = ±1,5.
  box(g,M.yellow,0,.018,0,1.25,.035,6.8);box(g,M.orange,0,.2,0,1.1,.08,6.8);
  [-.72,.72].forEach(x=>box(g,M.yellow,x,1.05,0,.06,1.05,6.8));
  [-3.8,3.8].forEach(z=>box(g,M.yellow,0,1.9,z,7.9,.12,.06));
  // Barreras laterales y señalización de la calle activa.
  [-3.8,3.8].forEach(z=>{box(g,M.yellow,0,.42,z,.12,.75,.08);box(g,M.dark,0,.8,z,.08,.05,.08);});
}
function shuttle(g:THREE.Group) {
  // Pallet shuttle: carriles y paletas por nivel, carro satélite visible y frente de transferencia.
  [-3.3,-1.1,1.1,3.3].forEach((x)=>[-2.2,2.2].forEach((z)=>{upright(g,x,z,5.2);diagonalBay(g,x,z,z+.65,.35,2.7);diagonalBay(g,x,z+.65,z,2.7,5.0);}));
  [-2.2,0,2.2].forEach((x,lane)=>{
    [1.1,2.45,3.8].forEach((y,level)=>{
      [-1.35,0,1.35].forEach((z,depth)=>{box(g,M.zinc,x,y,z,.09,.12,1.85);if(!(lane===1 && level===1 && z===0))palletLoad(g,x,y+.08,z,lane+level+depth);});
      box(g,M.orange,x,y,0,2.8,.08,.08);box(g,M.yellow,x,y+.16,-2.05,2.8,.1,.1);box(g,M.yellow,x,y+.16,2.05,2.8,.1,.1);
    });
  });
  // Un único shuttle activo en el canal central y nivel intermedio; su ubicación queda libre.
  box(g,M.dark,0,2.42,0,.65,.18,.9);box(g,M.orange,0,2.57,0,.5,.12,.7);
  [-.32,.32].forEach(z=>box(g,M.zinc,0,2.35,z,.12,.08,.18));box(g,M.box,0,2.88,0,.55,.38,.72);
  box(g,M.dark,0,1.0,-2.55,8.0,.12,.12);box(g,M.yellow,0,.15,2.55,8.0,.12,.12);box(g,M.orange,0,1.18,-2.78,1.5,.12,.65);box(g,M.yellow,0,1.32,-2.45,1.65,.08,.08);
  [-2.2,2.2].forEach(z=>[1.1,2.45,3.8].forEach(y=>beam(g,0,y,z,7.0)));
}
function miniload(g:THREE.Group) {
  // Miniload: dos frentes de rack enfrentados a un pasillo central de transelevador.
  const rackX=[-2.65,2.65], bays=[-2.1,-.7,.7,2.1];
  rackX.forEach(x=>bays.forEach(z=>{
    upright(g,x,z,7.2);
    [1.1,2.35,3.6,4.85,6.1].forEach(y=>{
      const inward=x<0?.48:-.48;
      beam(g,x+inward,y,z,.92);
      box(g,M.box,x+inward*1.35,y+.28,z,.72,.42,1.0);
    });
  }));
  rackX.forEach(x=>{[1.1,2.35,3.6,4.85,6.1].forEach(y=>beamZ(g,x,y,0,4.8));diagonalBay(g,x,-2.1,.7,.55,2.35);diagonalBay(g,x,.7,2.1,2.35,4.15);});
  // Mástil, carriles y carro extractor: la carga visible queda fuera del pasillo.
  box(g,M.orange,0,3.65,0,.18,7.0,.18);box(g,M.zinc,0,3.65,0,.55,.12,.5);box(g,M.dark,0,.12,0,.18,.16,4.8);box(g,M.dark,0,7.05,0,.18,.16,4.8);
  box(g,M.orange,-1.35,3.65,0,2.7,.12,.2);box(g,M.zinc,-2.35,3.65,0,.72,.38,.86);box(g,M.box,-2.35,4.05,0,.62,.42,.76);
  // Transportador y puesto de entrada/salida en cabecera.
  box(g,M.orange,0,.48,2.9,7.8,.12,.18);box(g,M.yellow,0,.08,2.9,8.2,.08,.25);for(let i=0;i<10;i++)roller(g,-3.5+i*.78,.45,2.9,.9,.05);
  box(g,M.orange,0,.6,4.1,1.4,.12,1.0);box(g,M.yellow,0,.72,4.6,1.5,.08,.08);
}
function autoportant(g:THREE.Group) {
  // Autoportante: envolvente conceptual completa, pórticos repetidos y cargas dentro de vanos.
  const xs=[-3.2,-1.6,0,1.6,3.2],zs=[-1.65,1.65];
  xs.forEach(x=>zs.forEach(z=>{upright(g,x,z,9.2);[.35,4.7,8.9].forEach(y=>box(g,M.zinc,x,y,z,.05,.05,.05));strut(g,new THREE.Vector3(x,.35,z),new THREE.Vector3(x,4.5,z+(z<0?.55:-.55)),M.zinc,.04);}));
  [1.3,2.8,4.3,5.8,7.3,8.6].forEach((y,level)=>xs.slice(0,-1).forEach((x,i)=>[-1.65,1.65].forEach(z=>{beam(g,x+.8,y,z,1.5);if(y<8)palletLoad(g,x+.8,y+.1,z,i+level);})));
  box(g,M.dark,0,9.25,0,8.2,.22,4.2);box(g,M.glass,0,5.0,-2.35,8.0,8.0,.08);box(g,M.glass,0,5.0,2.35,8.0,8.0,.08);box(g,M.glass,-4.15,5.0,0,.08,8.0,4.8);box(g,M.glass,4.15,5.0,0,.08,8.0,4.8);
  // Modulación de paneles y transferencia frontal, sin convertirla en una fachada de proyecto.
  [-2.4,-1.2,0,1.2,2.4].forEach(x=>{box(g,M.zinc,x,5.0,-2.4,.025,7.8,.025);box(g,M.zinc,x,5.0,2.4,.025,7.8,.025);});
  box(g,M.orange,0,2.0,2.5,1.8,.12,.08);box(g,M.orange,-.85,2.8,2.5,.08,1.7,.08);box(g,M.orange,.85,2.8,2.5,.08,1.7,.08);box(g,M.yellow,0,.12,2.5,2.0,.08,.18);
  [-3.2,0,3.2].forEach(x=>strut(g,new THREE.Vector3(x,8.9,-1.65),new THREE.Vector3(x,8.9,1.65),M.zinc,.08));box(g,M.yellow,0,.03,0,8.8,.06,4.8);[-4.3,4.3].forEach(x=>box(g,M.yellow,x,3.7,0,.08,7.4,.08));
  // Placas base y anclajes visibles en el perímetro, como detalle conceptual.
  xs.forEach(x=>zs.forEach(z=>{box(g,M.yellow,x,.08,z,.3,.08,.24);[-.08,.08].forEach(dx=>box(g,M.dark,x+dx,.14,z,.035,.1,.035));}));
  xs.forEach(x=>{[1.3,2.8,4.3,5.8,7.3].forEach(y=>beamZ(g,x,y,0,3.6));diagonalBay(g,x,-1.65,1.65,.45,4.2);});
}
function shell(s:THREE.Scene) {
  box(s,M.floor,0,-.28,-9,52,.55,150);
  box(s,M.dark,0,9.5,-84,52,19,.45);box(s,M.dark,-25.8,9.5,-9,.45,19,150);box(s,M.dark,25.8,9.5,-9,.45,19,150);
  for(let z=60;z>=-78;z-=12){[-24,24].forEach(x=>box(s,M.blue,x,9.3,z,.32,18.6,.32));strut(s,new THREE.Vector3(-24,18.2,z),new THREE.Vector3(24,18.2,z),M.dark,.16);strut(s,new THREE.Vector3(-24,18.2,z),new THREE.Vector3(0,14.8,z),M.zinc,.09);strut(s,new THREE.Vector3(0,14.8,z),new THREE.Vector3(24,18.2,z),M.zinc,.09);}
  for(let z=58;z>=-76;z-=8){box(s,M.yellow,-4.2,.012,z,.055,.025,6.5);box(s,M.yellow,4.2,.012,z,.055,.025,6.5);}
  box(s,M.yellow,0,.015,-9,3.2,.03,142);
  for(let z=55;z>=-73;z-=12){box(s,M.glass,-9,17.4,z,.8,.08,.16);box(s,M.glass,9,17.4,z,.8,.08,.16);}
}
export default function WarehouseScene({onZoneChange,onHotspotSelect,focusHotspot,reduced,compactMode}:Props) {
  const host=useRef<HTMLDivElement>(null);const callback=useRef(onZoneChange);const reducedMotion=useRef(reduced);const queueRef=useRef<()=>void>(()=>{});callback.current=onZoneChange;
  const focusRef=useRef(focusHotspot);focusRef.current=focusHotspot;
  useEffect(()=>{reducedMotion.current=reduced;},[reduced]);
  useEffect(()=>{queueRef.current();},[focusHotspot]);
  useEffect(()=>{
    const root=host.current;if(!root)return;let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});}catch{root.dataset.webgl="unavailable";return;}
    const isMobile=()=>root.clientWidth<850;renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=isMobile()?.94:1.02;root.appendChild(renderer.domElement);
    const scene=new THREE.Scene();scene.background=new THREE.Color(0xdfe6e2);scene.fog=new THREE.Fog(0xdfe6e2,58,118);
    const camera=new THREE.PerspectiveCamera(isMobile()?58:43,root.clientWidth/root.clientHeight,.1,220);camera.position.set(0,14,isMobile()?70:58);
    scene.add(new THREE.HemisphereLight(0xf5f7f5,0x52656b,isMobile()?1.7:2.0));const sun=new THREE.DirectionalLight(0xffe6c6,isMobile()?2.55:3.0);sun.position.set(-18,30,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;scene.add(sun);
    const fill=new THREE.DirectionalLight(0xb8d2de,isMobile()?.78:1.0);fill.position.set(18,12,-35);scene.add(fill);shell(scene);
    const builders: Array<(group: THREE.Group) => void>=[conventional,(group)=>compact(group,compactMode),cantilever,dynamic,mobile,shuttle,mezzanine,picking,miniload,automated,autoportant],zs=[48,36,24,12,0,-12,-24,-36,-48,-60,-72],xs=[-12,12,-12,12,-12,12,-12,12,-12,12,0];
    const marker=new THREE.Mesh(new THREE.TorusGeometry(.58,.055,10,32),M.yellow);marker.rotation.x=Math.PI/2;marker.visible=false;marker.castShadow=true;scene.add(marker);
    const hotspotGeometry=new THREE.SphereGeometry(.38,12,8);const hotspotMaterial=new THREE.MeshBasicMaterial({color:0xef7138,transparent:true,opacity:.12,wireframe:true,depthWrite:false});const hotspotRingGeometry=new THREE.TorusGeometry(.22,.035,8,20);const hotspotRingMaterial=new THREE.MeshBasicMaterial({color:0xef7138,transparent:true,opacity:.95});const hotspotNodes:THREE.Mesh[]=[];
    builders.forEach((build,i)=>{const x=xs[i],z=zs[i];const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);build(g);flushUprightPerforations(g);
      for(const [hotspotId,position] of Object.entries(hotspotAnchors[storageSystems[i].id])){const node=new THREE.Mesh(hotspotGeometry,hotspotMaterial);node.position.set(x+position[0],position[1]+.2,z+position[2]);node.userData={systemId:storageSystems[i].id,hotspotId,zoneIndex:i};const ring=new THREE.Mesh(hotspotRingGeometry,hotspotRingMaterial);ring.rotation.x=Math.PI/2;node.add(ring);node.visible=false;scene.add(node);hotspotNodes.push(node);}
      // Delimitación visual de cada sector y su zona de trabajo.
      const w=i===10?13:12,d=11.2;
      box(scene,M.yellow,x,.018,z-d/2,w,.035,.07);box(scene,M.yellow,x,.018,z+d/2,w,.035,.07);
      box(scene,M.yellow,x-w/2,.018,z,.07,.035,d);box(scene,M.yellow,x+w/2,.018,z,.07,.035,d);
    });
    // Cada parada centra la cámara en el sistema correspondiente; antes los objetivos
    // estaban desplazados respecto a varias zonas y la vista acababa mostrando suelo vacío.
    const cameraPoints=[[0,14,68],...zs.map((z,i)=>{
      const closeX=isMobile()?(xs[i]===0?0:xs[i]+(xs[i]>0?-5:5)):xs[i];
      if(i===0) return [isMobile()?xs[i]-2.2:xs[i]-3.0,isMobile()?8.2:8.3,z+(isMobile()?13.5:9.0)] as [number,number,number];
      return [closeX,isMobile()?8.0:9.3,z+(isMobile()?13:10)] as [number,number,number];
    })];
    const targetPoints=[[0,2.5,48],...zs.map((z,i)=>[xs[i],i===0?4.5:3.1,z] as [number,number,number])];
    const path=new THREE.CatmullRomCurve3(cameraPoints.map(p=>new THREE.Vector3(p[0],p[1]+(isMobile()?0.8:0),p[2]))),aim=new THREE.CatmullRomCurve3(targetPoints.map(p=>new THREE.Vector3(p[0],p[1],p[2])));const firstZoneCamera=new THREE.Vector3(...cameraPoints[1]),firstZoneTarget=new THREE.Vector3(...targetPoints[1]);
    const zoneCount=storageSystems.length;let progress=0,raf=0;const render=()=>{raf=0;const p=reducedMotion.current?Math.round(progress*zoneCount)/zoneCount:progress;const zoneIndex=Math.min(zoneCount-1,Math.floor(progress*zoneCount));const firstZoneLocked=zoneIndex===0&&progress>.015;camera.position.copy(firstZoneLocked?firstZoneCamera:path.getPoint(p));camera.lookAt(firstZoneLocked?firstZoneTarget:aim.getPoint(p));const system=storageSystems[zoneIndex];const target=focusRef.current?hotspotAnchors[system.id][focusRef.current]:undefined;hotspotNodes.forEach(node=>{node.visible=node.userData.zoneIndex===zoneIndex;});if(target){marker.visible=true;marker.position.set(xs[zoneIndex]+target[0],target[1]+.2,zs[zoneIndex]+target[2]);const pulse=1+Math.sin(performance.now()*.006)*.12;marker.scale.setScalar(pulse);}else marker.visible=false;renderer.render(scene,camera);};const queue=()=>{if(!raf)raf=requestAnimationFrame(render);};queueRef.current=queue;
    const state={p:0};const tween=gsap.to(state,{p:1,ease:"none",onUpdate:()=>{progress=state.p;queue();callback.current(storageSystems[Math.min(zoneCount-1,Math.floor(progress*zoneCount))].id);},scrollTrigger:{trigger:"#scroll-runway",start:"top top",end:"bottom bottom",scrub:1,invalidateOnRefresh:true}});
    const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();const onPointerUp=(event:PointerEvent)=>{if(event.button!==0)return;const rect=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(hotspotNodes.filter(node=>node.visible),false)[0];if(!hit)return;const data=hit.object.userData as {systemId:StorageSystemId;hotspotId:string};onHotspotSelect(data.systemId,data.hotspotId);};renderer.domElement.addEventListener("pointerup",onPointerUp);renderer.domElement.style.cursor="pointer";const resize=()=>{if(!root.isConnected)return;camera.aspect=root.clientWidth/root.clientHeight;camera.fov=isMobile()?58:43;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight);queue();};const observer=new ResizeObserver(resize);observer.observe(root);queue();
    const lost=(e:Event)=>{e.preventDefault();root.dataset.webgl="lost";};renderer.domElement.addEventListener("webglcontextlost",lost);
    return()=>{observer.disconnect();tween.scrollTrigger?.kill();tween.kill();cancelAnimationFrame(raf);renderer.domElement.removeEventListener("webglcontextlost",lost);renderer.domElement.removeEventListener("pointerup",onPointerUp);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>{if(!Object.values(M).includes(m as never))m.dispose();});else if(!Object.values(M).includes(o.material as never))o.material.dispose();}});renderer.dispose();renderer.domElement.remove();};
  },[compactMode]);
  return <div className="scene" ref={host} aria-label="Showroom tridimensional de once sistemas de almacenaje"><div className="scene-hint">SHOWROOM LOGÍSTICO · MODELO 3D</div><div className="webgl-fallback"><strong>Vista 3D no disponible</strong><p>El recorrido sigue disponible mediante las once fichas de sistemas de almacenaje.</p></div></div>;
}
