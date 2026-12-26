import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storageSystems, type StorageSystemId } from "../data/storageSystems";
import { getScenePart, getSceneParts, systemPalettes, type ScenePartKind } from "../data/sceneParts";
import { loadPlaqueSpecs } from "../data/loadPlaques";
import { hotspotAnchors } from "./hotspotAnchors";
import { createUprightPerforations } from "./perforationInstances";
import { createSceneCameraNavigation } from "./sceneCameraNavigation";
import { zoneIndexFromProgress } from "./zoneProgress";
gsap.registerPlugin(ScrollTrigger);

type SceneSelection = { systemId: StorageSystemId; kind: ScenePartKind; meshId: string | null } | null;
type Props = {
  onZoneChange: (id: StorageSystemId) => void;
  onHotspotSelect: (systemId: StorageSystemId, hotspotId: string) => void;
  onPartSelect: (systemId: StorageSystemId, kind: ScenePartKind, meshId: string | null) => void;
  onLoadPlaqueSelect: (systemId: StorageSystemId) => void;
  selectedPart: SceneSelection;
  hiddenPartIds: string[];
  exploded: boolean;
  focusHotspot: string | null;
  reduced: boolean;
  animationsEnabled: boolean;
  compactMode: "drive-in" | "drive-through";
};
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
const partMaterials: Array<[THREE.Material, ScenePartKind]> = [
  [M.blue, "structure"], [M.orange, "primary"], [M.yellow, "safety"], [M.dark, "hardware"],
  [M.wood, "cargo"], [M.box, "cargo"], [M.box2, "cargo"], [M.green, "cargo"],
];
const pendingPerforations = new WeakMap<THREE.Object3D, THREE.Matrix4[]>();
const pendingPerforationParents = new Set<THREE.Object3D>();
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
  pendingPerforationParents.add(parent);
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
  pendingPerforationParents.delete(parent);
}

function box(p: THREE.Object3D, m: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
  const o = new THREE.Mesh(geo, m); o.position.set(x,y,z); o.scale.set(w,h,d); o.castShadow = m !== M.glass && m !== M.floor; o.receiveShadow = m !== M.glass; p.add(o); return o;
}
function roller(p: THREE.Object3D, x: number, y: number, z: number, length: number, radius = .07) {
  const o = new THREE.Mesh(cyl, M.zinc); o.position.set(x,y,z); o.scale.set(radius*2,length,radius*2); o.rotation.z = Math.PI/2; o.castShadow = true; p.add(o);
}
function anchorBolt(p:THREE.Object3D,x:number,y:number,z:number) {
  const o=new THREE.Mesh(cyl,M.dark);o.position.set(x,y,z);o.scale.set(.035,.12,.035);o.castShadow=true;p.add(o);
}
function strut(p: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material, thick = .06) {
  const d = b.clone().sub(a);
  const o = new THREE.Mesh(geo, m);
  o.position.copy(a.clone().add(b).multiplyScalar(.5));
  o.scale.set(thick, d.length(), thick);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  o.castShadow=true;
  p.add(o);
}
function upright(p:THREE.Object3D,x:number,z:number,height=6.2) {
  box(p,M.blue,x,height/2,z,.095,height,.075);
  queueUprightPerforations(p, x, z, height);
  box(p,M.zinc,x,.055,z,.34,.11,.28);
  [-.12,.12].forEach(dx=>[-.085,.085].forEach(dz=>anchorBolt(p,x+dx,.055,z+dz)));
}
function beam(p:THREE.Object3D,x:number,y:number,z:number,length:number) {
  box(p,M.orange,x,y,z,length,.105,.075);
  [-1,1].forEach(end=>{
    const endX=x+end*(length/2-.055);
    box(p,M.orange,endX,y-.02,z,.11,.2,.1);
    [-1,1].forEach(side=>{
      box(p,M.orange,endX,y-.105,z+side*.045,.11,.04,.04);
      box(p,M.dark,endX+end*.025,y-.015,z+side*.055,.025,.025,.025);
    });
  });
}

function organizeSystemParts(group: THREE.Group, systemId: StorageSystemId) {
  const parts = new Map<ScenePartKind, THREE.Group>();
  const themedMaterials = new Map<ScenePartKind, THREE.MeshStandardMaterial>();
  const meshes: THREE.Mesh[] = [];
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = Array.isArray(object.material) ? object.material[0] : object.material;
    let kind = partMaterials.find(([partMaterial]) => partMaterial === material)?.[1];
    if (material === M.zinc) kind = object.geometry.type === "CylinderGeometry" ? "rolling" : "bracing";
    if (!kind) return;
    object.userData.partKind = kind;
    meshes.push(object);
  });
  for (const mesh of meshes) {
    const kind = mesh.userData.partKind as ScenePartKind;
    if (kind === "structure" || kind === "primary") {
      const source = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      if (source instanceof THREE.MeshStandardMaterial) {
        let themed = themedMaterials.get(kind);
        if (!themed) {
          themed = source.clone();
          themed.color.setHex(systemPalettes[systemId][kind]);
          themedMaterials.set(kind, themed);
        }
        mesh.material = themed;
      }
    }
    let partGroup = parts.get(kind);
    if (!partGroup) {
      partGroup = new THREE.Group();
      partGroup.name = `${systemId}-${kind}`;
      partGroup.userData = { kind, basePosition: new THREE.Vector3() };
      parts.set(kind, partGroup);
      group.add(partGroup);
    }
    partGroup.attach(mesh);
    mesh.userData.systemId = systemId;
  }
  group.updateMatrixWorld(true);
  for (const [kind, partGroup] of parts) {
    const bounds = new THREE.Box3().setFromObject(partGroup);
    const systemParts = getSceneParts(systemId);
    partGroup.userData.label = getScenePart(systemId, kind)?.title ?? kind;
    partGroup.userData.boundsCenter = bounds.getCenter(new THREE.Vector3()).sub(group.position);
    partGroup.userData.partId = `${systemId}:${kind}`;
    partGroup.userData.available = systemParts.some((part) => part.kind === kind);
    if (!partGroup.userData.available) partGroup.visible = false;
  }
  return parts;
}

function setPartHighlight(mesh: THREE.Mesh, active: boolean) {
  if (active) {
    if (!mesh.userData.highlightMaterial) {
      const original = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const highlight = original.clone();
      if (highlight instanceof THREE.MeshStandardMaterial) {
        highlight.emissive.set(0xef7138);
        highlight.emissiveIntensity = .85;
      }
      mesh.userData.highlightMaterial = highlight;
      mesh.userData.originalMaterial = mesh.material;
    }
    mesh.material = mesh.userData.highlightMaterial as THREE.Material;
  } else if (mesh.userData.originalMaterial) {
    mesh.material = mesh.userData.originalMaterial as THREE.Material | THREE.Material[];
  }
}

function tagAnimRole(target: THREE.Object3D, role: string) {
  target.traverse((obj) => {
    if (obj instanceof THREE.Mesh && !obj.userData.animRole) {
      obj.userData.animRole = role;
    }
  });
}

function createLoadPlaqueMesh(systemId: StorageSystemId, shortName: string): THREE.Mesh {
  const spec = loadPlaqueSpecs[systemId];
  let material: THREE.MeshStandardMaterial;
  const canvas = typeof document !== "undefined" ? document.createElement("canvas") : null;
  const ctx = canvas?.getContext("2d") ?? null;
  if (canvas && ctx) {
    canvas.width = 320;
    canvas.height = 420;
    ctx.fillStyle = "#f8f8f4";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#9d1f2b";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.fillStyle = "#17242b";
    ctx.fillRect(15, 15, canvas.width - 30, 82);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("GSA · PLACA DE CARGA", 28, 48);
    ctx.fillStyle = "#e7b84d";
    ctx.font = "bold 16px monospace";
    ctx.fillText(spec.code, 28, 78);

    ctx.fillStyle = "#17242b";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(shortName.toUpperCase(), 28, 134);

    ctx.fillStyle = "#52636a";
    ctx.font = "bold 14px monospace";
    ctx.fillText("CARGA MÁX. / NIVEL", 28, 178);
    ctx.fillStyle = "#9d1f2b";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(`${spec.maxLevelLoadKg} kg`, 28, 218);

    ctx.fillStyle = "#52636a";
    ctx.font = "bold 14px monospace";
    ctx.fillText("CARGA MÁX. / MÓDULO", 28, 264);
    ctx.fillStyle = "#17242b";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(`${spec.maxBayLoadKg} kg`, 28, 302);

    ctx.fillStyle = "#e9ece9";
    ctx.fillRect(24, 326, canvas.width - 48, 42);
    ctx.fillStyle = "#17242b";
    ctx.font = "bold 14px monospace";
    ctx.fillText("PULSA PARA SIMULAR CARGA", 36, 352);

    ctx.fillStyle = "#69777a";
    ctx.font = "13px monospace";
    ctx.fillText(spec.normRef, 28, 394);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.4, metalness: 0.1 });
  } else {
    material = new THREE.MeshStandardMaterial({ color: 0xf8f8f4, roughness: 0.5 });
  }
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 0.03), material);
  mesh.castShadow = true;
  mesh.userData = { isLoadPlaque: true, systemId };
  return mesh;
}
// Piezas base APR (unidades en metros, proporciones ilustrativas).
const APR = { bay: 2.7, depth: 1.1, height: 6.0, brace: .55 };
// Europaleta manipulada por el lado de 0,8 m: 0,8 de frente x 1,2 de fondo.
function euroPallet(p:THREE.Object3D,x:number,y:number,z:number,variant=0) {
  // Tablas inferiores en el sentido de 1,2 m, unidas por nueve tacos.
  [-.33,0,.33].forEach(dx=>{box(p,M.wood,x+dx,y+.011,z,.14,.022,1.2);[-.53,0,.53].forEach(dz=>box(p,M.wood,x+dx,y+.072,z+dz,.14,.1,.14));});
  box(p,M.wood,x,y+.133,z,.8,.022,1.2);
  box(p,variant%3===0?M.box:variant%3===1?M.box2:M.green,x,y+.644,z,.76,1.0,1.14);
}
// Bastidor: dos puntales en el fondo, unidos por celosía de horizontales y diagonales.
function rackFrame(p:THREE.Object3D,x:number,z:number,height=APR.height,depth=APR.depth) {
  const f=z-depth/2,r=z+depth/2;
  upright(p,x,f,height);upright(p,x,r,height);
  const tie=(y:number)=>box(p,M.zinc,x,y,z,.035,.04,depth);
  tie(.18);
  let y=.18,n=0;
  for(;y+APR.brace<=height-.1;y+=APR.brace,n++)strut(p,new THREE.Vector3(x,y,n%2?r:f),new THREE.Vector3(x,y+APR.brace,n%2?f:r),M.zinc,.03);
  tie(y);
}
function conventional(g:THREE.Group) {
  // APR: bastidores + pareja de largueros (delantero y trasero) por nivel; doble fondo con distanciadores.
  const modules=3,x0=-(modules*APR.bay)/2,rows=[-.65,.65],levels=[1.5,3.0,4.5];
  rows.forEach((z,row)=>{
    for(let i=0;i<=modules;i++)rackFrame(g,x0+i*APR.bay,z);
    for(let m=0;m<modules;m++){
      const cx=x0+(m+.5)*APR.bay;
      levels.forEach(y=>[-APR.depth/2,APR.depth/2].forEach(dz=>beam(g,cx,y-.0525,z+dz,APR.bay-.095)));
      [0,...levels].forEach((y,level)=>[-.86,0,.86].forEach((dx,i)=>euroPallet(g,cx+dx,y,z,m+level+i+row)));
    }
  });
  for(let i=0;i<=modules;i++){const x=x0+i*APR.bay;
    [1.8,4.2].forEach(y=>box(g,M.zinc,x,y,0,.05,.05,.2));
    [-1.29,1.29].forEach(z=>{box(g,M.yellow,x,.2,z,.18,.4,.08);box(g,M.dark,x,.015,z,.24,.03,.14);});
  }
  [-1,1].forEach(end=>{
    const x=end*(modules*APR.bay/2+.38);
    [-.65,.65].forEach(z=>{
      box(g,M.yellow,x,.31,z,.11,.62,.11);
      box(g,M.dark,x,.04,z,.24,.08,.24);
    });
    box(g,M.yellow,x,.57,0,.11,.1,1.3);
  });
}
function compact(g:THREE.Group, compactMode: "drive-in" | "drive-through" = "drive-through") {
  // Drive-in: calles libres de entrada, ménsulas en los puntales, carriles, atado superior y arriostrado trasero.
  const lanes=4,width=1.45,x0=-(lanes*width)/2,height=6.3,posts=[-2.45,-.82,.82,2.45],levels=[1.6,3.15,4.7];
  for(let i=0;i<=lanes;i++){
    const x=x0+i*width;
    posts.forEach(z=>upright(g,x,z,height));
    // Celosía en el plano lateral de la calle: no invade el paso de la carretilla.
    for(let k=0;k<posts.length-1;k+=2){
      for(let y=.18,n=0;y+1<=height;y+=1,n++)strut(g,new THREE.Vector3(x,y,posts[k+(n%2)]),new THREE.Vector3(x,y+1,posts[k+1-(n%2)]),M.zinc,.03);
    }
  }
  for(let l=0;l<lanes;l++){
    const cx=x0+(l+.5)*width;
    [0,...levels].forEach((y,level)=>{
      if(level)[-1,1].forEach(side=>{
        box(g,M.orange,cx+side*.37,y-.04,0,.09,.08,5.05);
        posts.forEach(z=>{
          box(g,M.zinc,cx+side*.535,y-.11,z,.38,.07,.08);
          strut(g,new THREE.Vector3(cx+side*.35,y-.015,z),new THREE.Vector3(cx+side*.53,y-.18,z),M.zinc,.035);
        });
      });
      // Se llena desde el fondo (LIFO); algunos huecos delanteros quedan libres.
      const stored=4-((l+level)%3);
      for(let d=0;d<stored;d++)euroPallet(g,cx,y,-1.83+d*1.22,l+level+d);
    });
    [-1,1].forEach(side=>box(g,M.yellow,cx+side*.66,.05,.15,.06,.1,5.3));
  }
  // Atado superior por encima de las cargas y arriostrado en la cara trasera.
  posts.forEach(z=>box(g,M.blue,0,height,z,lanes*width,.09,.07));
  for(let l=0;l<lanes;l++){
    const a=x0+l*width,c=a+width;
    strut(g,new THREE.Vector3(a,height,posts[0]),new THREE.Vector3(c,height,posts[1]),M.zinc,.035);
    if(l%2===0){
      strut(g,new THREE.Vector3(a,.2,-2.5),new THREE.Vector3(c,height,-2.5),M.zinc,.045);
      strut(g,new THREE.Vector3(c,.2,-2.5),new THREE.Vector3(a,height,-2.5),M.zinc,.045);
    }
    const cx=x0+(l+.5)*width;
    if(compactMode === "drive-in") {
      box(g,M.orange,cx,.28,2.52,.16,.32,.16);
    } else {
      [-1,1].forEach(side=>box(g,M.yellow,cx,.09,side*2.85,.12,.04,.7));
    }
  }
  if(compactMode === "drive-through") {
    [-2.9,2.9].forEach(z=>box(g,M.orange,0,.06,z,1.15,.035,.08));
  }
}
function cantilever(g:THREE.Group) {
  // Doble cara: base tan larga como los brazos, arriostrado entre columnas y brazos inclinados 2,5 grados.
  const columns=[-2.25,-.75,.75,2.25],levels=[1.25,2.5,3.75],arm=1.2,face=.14,rise=Math.tan(THREE.MathUtils.degToRad(2.5));
  columns.forEach(x=>{
    box(g,M.blue,x,2.5,0,.18,5,face*2);
    box(g,M.blue,x,.11,0,.2,.18,(face+arm)*2);
    [-1,1].forEach(side=>{
      [face+.12,face+arm-.08].forEach(d=>box(g,M.dark,x,.015,side*d,.3,.03,.1));
      levels.forEach(y=>{
        strut(g,new THREE.Vector3(x,y,side*face),new THREE.Vector3(x,y+arm*rise,side*(face+arm)),M.orange,.12);
        strut(g,new THREE.Vector3(x,y-.14,side*(face+.04)),new THREE.Vector3(x,y+arm*rise,side*(face+.48)),M.zinc,.05);
        box(g,M.orange,x,y-.085,side*(face+.22),.13,.12,.34);
        box(g,M.yellow,x,y+arm*rise+.14,side*(face+arm-.03),.1,.18,.08);
      });
    });
  });
  // Arriostrado longitudinal en el plano de las columnas.
  for(let i=0;i<columns.length-1;i++){
    const a=columns[i],c=columns[i+1];
    [.45,2.0,3.55,4.9].forEach(y=>box(g,M.zinc,(a+c)/2,y,0,c-a-.18,.06,.06));
    if(i!==1)[[.45,2.0],[2.0,3.55],[3.55,4.9]].forEach(([low,high])=>{
      strut(g,new THREE.Vector3(a,low,0),new THREE.Vector3(c,high,0),M.zinc,.035);
      strut(g,new THREE.Vector3(c,low,0),new THREE.Vector3(a,high,0),M.zinc,.035);
    });
  }
  // Cargas largas apoyadas sobre brazos (o bases), fuera del plano de las columnas.
  const top=(y:number,d:number)=>y+d*rise+.062;
  [-1,1].forEach(side=>[.2,...levels].forEach((y,level)=>{
    const rest=(d:number)=>level?top(y,d):.2;
    const kind=(level+(side>0?1:0))%3;
    for(let n=0;n<(kind===1?3:5);n++){
      if(kind===1){const d=.25+n*.33;[0,1,2].forEach(k=>box(g,n%2?M.box:M.wood,0,rest(d)+.05+k*.1,side*(face+d),5.8,.09,.3));}
      else{const d=.18+n*.21,r=kind===0?.09:.075;if(kind===0)roller(g,0,rest(d)+r,side*(face+d),5.8,r);else box(g,M.dark,0,rest(d)+r,side*(face+d),5.8,r*2,r*2);}
    }
  }));
}
function dynamic(g:THREE.Group) {
  // FIFO: carga por el extremo alto (detrás) y salida por el bajo (delante), con pendiente del 3,5 %.
  const lanes=3,width=1.45,x0=-(lanes*width)/2,slope=.035,posts=[-3.3,-1.1,1.1,3.3],levels=[.75,2.35,3.95],height=5.4;
  for(let i=0;i<=lanes;i++){
    const x=x0+i*width;
    posts.forEach(z=>upright(g,x,z,height));
    for(let k=0;k<posts.length-1;k+=2)for(let y=.18,n=0;y+1.3<=height;y+=1.3,n++)strut(g,new THREE.Vector3(x,y,posts[k+(n%2)]),new THREE.Vector3(x,y+1.3,posts[k+1-(n%2)]),M.zinc,.03);
  }
  posts.forEach(z=>box(g,M.blue,0,height,z,lanes*width,.09,.07));
  for(let l=0;l<lanes;l++){
    const cx=x0+(l+.5)*width;
    levels.forEach((y,level)=>{
      posts.forEach(z=>box(g,M.orange,cx,y-z*slope-.14,z,width-.09,.09,.07));
      const channel=new THREE.Group();channel.position.set(cx,y,0);channel.rotation.x=Math.atan(slope);g.add(channel);
      [-.54,.54].forEach(dx=>box(channel,M.blue,dx,-.04,0,.05,.11,6.7));
      for(let r=0,z=-3.2;z<=3.21;r++,z+=.2){
        roller(channel,0,0,z,1.03,.045);
        // Rodillos de freno intercalados.
        if(r%6===3){
          [-.3,.3].forEach(dx=>roller(channel,dx,.004,z,.46,.052));
          box(channel,M.orange,0,-.025,z,.32,.09,.14);
          box(channel,M.dark,.4,-.07,z,.08,.05,.16);
        }
      }
      const queue=[2.62,1.22,0,-1.22].slice(0,3+((l+level)%2));
      const palletGroup = new THREE.Group();
      queue.forEach((z,i)=>euroPallet(palletGroup,0,.047,z,l+level+i));
      tagAnimRole(palletGroup, level % 2 === 0 ? "fifo-pallet-a" : "fifo-pallet-b");
      channel.add(palletGroup);
      // Separador: retiene la segunda paleta y libera la presión sobre la primera (salida).
      [-.46,.46].forEach(dx=>box(channel,M.orange,dx,.085,1.92,.08,.17,.07));
      box(channel,M.yellow,0,.09,3.34,1.1,.18,.08);
      [-.54,.54].forEach(dx=>box(channel,M.yellow,dx,.09,-3.2,.05,.14,.3));
    });
  }
}
function mezzanine(g:THREE.Group) {
  // Forjado a 3 m: pilares, vigas principales, viguetas, protecciones, escalera y puerta de paletas.
  const half=3.6,depth=2.1,floor=3.0,v=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
  [-half,0,half].forEach(x=>[-depth,depth].forEach(z=>{
    box(g,M.blue,x,1.28,z,.16,2.56,.16);box(g,M.dark,x,.02,z,.34,.04,.34);
    [-1,1].forEach(side=>{if(Math.abs(x+side*.45)<=half)strut(g,v(x,2.1,z),v(x+side*.45,2.56,z),M.blue,.06);});
  }));
  [-depth,depth].forEach(z=>box(g,M.blue,0,2.68,z,half*2+.16,.24,.14));
  for(let x=-half;x<=half+.01;x+=.9)box(g,M.dark,x,2.88,0,.07,.16,depth*2);
  for(let i=0;i<8;i++)box(g,M.zinc,-half+.45+i*.9,floor-.02,0,.885,.04,depth*2+.1);
  // Barandilla de 1 m con listón intermedio y rodapié de 15 cm.
  const rail=(x1:number,z1:number,x2:number,z2:number)=>{
    const len=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.ceil(len/1.2));
    for(let i=0;i<=n;i++)box(g,M.yellow,x1+(x2-x1)*i/n,floor+.5,z1+(z2-z1)*i/n,.05,1.0,.05);
    [.5,.98].forEach(h=>strut(g,v(x1,floor+h,z1),v(x2,floor+h,z2),M.yellow,.045));
    box(g,M.orange,(x1+x2)/2,floor+.075,(z1+z2)/2,Math.abs(x2-x1)||.025,.15,Math.abs(z2-z1)||.025);
  };
  const stairX=-2.4,stairW=1.0,gate=[.9,2.5];
  rail(-half,-depth,half,-depth);rail(-half,-depth,-half,depth);rail(half,-depth,half,depth);
  rail(-half,depth,stairX-stairW/2,depth);rail(stairX+stairW/2,depth,gate[0],depth);rail(gate[1],depth,half,depth);
  // Escalera: 16 peldaños desde el suelo hasta el paso abierto en la barandilla.
  const steps=16,rise=floor/steps,going=.23,foot=depth+going*steps;
  for(let i=1;i<steps;i++)box(g,M.zinc,stairX,i*rise-.02,foot-going*(i-.5),stairW-.08,.04,going+.02);
  [-1,1].forEach(side=>{
    const x=stairX+side*stairW/2;
    strut(g,v(x,.05,foot),v(x,floor-.05,depth),M.blue,.09);
    strut(g,v(x,1.0,foot),v(x,floor+.98,depth),M.yellow,.045);
    for(let i=0;i<steps;i+=4)box(g,M.yellow,x,i*rise+.5,foot-going*i,.045,1.0,.045);
  });
  // Puerta basculante: al recibir una paleta, un lado protege mientras el otro se abre.
  const cx=(gate[0]+gate[1])/2,w=gate[1]-gate[0];
  [-w/2,w/2].forEach(dx=>box(g,M.dark,cx+dx,floor+.75,depth-.02,.08,1.5,.08));
  [depth,depth-1.35].forEach((z,i)=>{
    const h=floor+(i?1.5:1.0);
    const gatePart = new THREE.Group();
    box(gatePart,M.orange,cx,h,z,w,.06,.06);
    [-w/2,w/2].forEach(dx=>strut(gatePart,v(cx+dx,floor+1.45,depth-.02),v(cx+dx,h,z),M.orange,.045));
    tagAnimRole(gatePart, i === 0 ? "mezzanine-gate-front" : "mezzanine-gate-rear");
    g.add(gatePart);
  });
  euroPallet(g,cx,floor,depth-.68,0);
  // Carga de referencia sobre y bajo la entreplanta.
  [-1.8,-.9].forEach((x,i)=>euroPallet(g,x,floor,-1.2,i+1));
  [-2.4,-1.4,1.4,2.4].forEach((x,i)=>euroPallet(g,x,0,-1.1,i));
}
function picking(g:THREE.Group) {
  // Media carga manual: bastidores, dos largueros por nivel, bandeja y ubicaciones etiquetadas.
  const bays=4,bay=1.8,depth=.8,x0=-(bays*bay)/2,levels=[.3,.85,1.4,1.95,2.55];
  for(let i=0;i<=bays;i++)rackFrame(g,x0+i*bay,0,2.9,depth);
  // Cubeta abierta por arriba y con frente rebajado para coger unidades.
  const bin=(x:number,y:number,m:THREE.Material)=>{
    box(g,m,x,y+.015,.02,.46,.03,.66);
    [-.22,.22].forEach(dx=>box(g,m,x+dx,y+.13,.02,.025,.22,.66));
    box(g,m,x,y+.13,-.3,.46,.22,.025);box(g,m,x,y+.07,.34,.46,.1,.025);
    [-.1,.09].forEach(dx=>box(g,M.box,x+dx,y+.11,.08,.15,.16,.36));
  };
  for(let b=0;b<bays;b++){
    const cx=x0+(b+.5)*bay;
    levels.forEach((y,level)=>{
      [-depth/2,depth/2].forEach(dz=>beam(g,cx,y-.0525,dz,bay-.095));
      box(g,M.zinc,cx,y+.012,0,bay-.1,.024,depth-.03);
      [-.54,0,.54].forEach((dx,i)=>{
        const variant=(b+level+i)%3;
        if(level<3)bin(cx+dx,y+.025,variant===0?M.green:variant===1?M.blue:M.orange);
        else{const h=level===3?.34:.28;box(g,variant===2?M.box2:M.box,cx+dx,y+.025+h/2,0,.46,h,.64);}
        // Etiqueta de ubicación en el larguero delantero.
        box(g,M.yellow,cx+dx,y-.05,depth/2+.045,.17,.065,.012);
      });
    });
  }
  // Pasillo de preparación, libre, delante de las ubicaciones.
  [.65,1.95].forEach(z=>box(g,M.yellow,0,.012,z,bays*bay,.018,.05));
}
function automated(g:THREE.Group) {
  // AS/RS: dos estanterías APR a los lados de un pasillo, transelevador de doble mástil y estación de entrada y salida.
  const modules=2,half=APR.bay*modules/2,levels=[.3,1.75,3.2,4.65,6.1],height=7.6;
  [-1,1].forEach(side=>{
    const rack=new THREE.Group();rack.position.x=side*1.5;rack.rotation.y=Math.PI/2;g.add(rack);
    [-half,0,half].forEach(u=>rackFrame(rack,u,0,height));
    for(let m=0;m<modules;m++){
      const cx=-half+(m+.5)*APR.bay;
      levels.forEach((y,level)=>{
        [-APR.depth/2,APR.depth/2].forEach(dz=>beam(rack,cx,y-.0525,dz,APR.bay-.095));
        // Se deja libre el hueco que acaba de atender el transelevador.
        [-.86,0,.86].forEach((dx,i)=>{if(!(side>0&&level===2&&m===0&&i===1))euroPallet(rack,cx+dx,y,0,m+level+i+(side>0?1:0));});
      });
    }
  });
  [-half,0,half].forEach(z=>box(g,M.blue,0,height+.12,z,4.2,.09,.08));
  // Transelevador sobre carril inferior, guiado arriba. El hueco atendido está en z = +1,35.
  const mz=1.35,cy=3.2;
  box(g,M.dark,0,.05,.1,.14,.1,6.6);box(g,M.dark,0,height+.04,.1,.12,.08,6.6);
  const craneBase = new THREE.Group();
  box(craneBase,M.orange,0,.26,mz,.46,.24,2.3);
  [-.95,.95].forEach(dz=>box(craneBase,M.dark,0,.15,mz+dz,.22,.18,.22));
  [-.72,.72].forEach(dz=>box(craneBase,M.orange,0,height/2+.15,mz+dz,.18,height-.35,.16));
  box(craneBase,M.orange,0,height-.1,mz,.26,.18,1.62);
  for(let y=.85;y<height-.5;y+=1.35){
    box(craneBase,M.zinc,0,y,mz,.24,.055,1.34);
    strut(craneBase,new THREE.Vector3(0,y-.08,mz-.68),new THREE.Vector3(0,y+1.2,mz+.68),M.zinc,.035);
    strut(craneBase,new THREE.Vector3(0,y-.08,mz+.68),new THREE.Vector3(0,y+1.2,mz-.68),M.zinc,.035);
  }
  tagAnimRole(craneBase, "asrs-z");
  g.add(craneBase);
  const craneCarriage = new THREE.Group();
  box(craneCarriage,M.yellow,0,cy-.12,mz,1.2,.1,1.12);
  tagAnimRole(craneCarriage, "asrs-zy");
  g.add(craneCarriage);
  const craneForks = new THREE.Group();
  [-.28,.28].forEach(dz=>box(craneForks,M.zinc,.55,cy-.04,mz+dz,1.5,.05,.12));
  const load=new THREE.Group();load.position.set(.42,cy,mz);load.rotation.y=Math.PI/2;craneForks.add(load);
  euroPallet(load,0,0,0,2);
  tagAnimRole(craneForks, "asrs-fork");
  g.add(craneForks);
  // Estación de cabecera: transportador con paleta en espera y vallado perimetral.
  [-.55,.55].forEach(x=>{box(g,M.blue,x,.5,4.35,.08,.14,2.0);[3.45,4.35,5.25].forEach(z=>box(g,M.blue,x,.23,z,.08,.46,.08));});
  for(let z=3.45;z<=5.26;z+=.2)roller(g,0,.52,z,1.04,.055);
  const waiting=new THREE.Group();waiting.position.set(0,.575,4.5);waiting.rotation.y=Math.PI/2;g.add(waiting);
  euroPallet(waiting,0,0,0,0);
  [-2.15,-.9,.9,2.15].forEach(x=>box(g,M.yellow,x,.7,3.1,.07,1.4,.07));
  [-1,1].forEach(side=>[.45,.9,1.35].forEach(h=>box(g,M.yellow,side*1.525,h,3.1,1.25,.04,.04)));
}
function mobile(g:THREE.Group) {
  // Bloques sobre carros que se desplazan en X por raíles perpendiculares a las estanterías; una sola calle abierta.
  const blocks=[-3.7,-2.5,1.3,2.5,3.7],modules=2,half=APR.bay*modules/2,frames=[-half,0,half],base=.24;
  frames.forEach(z=>[-.32,.32].forEach(dz=>box(g,M.dark,0,.02,z+dz*.5,9.4,.04,.07)));
  blocks.forEach((x,n)=>{
    // Misma pieza APR que la convencional, girada 90 grados.
    const block=new THREE.Group();block.position.set(x,base,0);block.rotation.y=Math.PI/2;g.add(block);
    box(block,M.orange,0,-.22,0,modules*APR.bay+.3,.16,APR.depth+.72);
    frames.forEach(u=>{
      rackFrame(block,u,0);
      box(block,M.blue,u,-.09,0,.34,.14,APR.depth+.08);
      [-.42,.42].forEach(dz=>box(block,M.dark,u,-.17,dz,.24,.12,.16));
      [-.42,.42].forEach(dz=>roller(block,u,-.14,dz,.38,.09));
    });
    for(let m=0;m<modules;m++){
      const cx=-half+(m+.5)*APR.bay;
      [.12,1.55,3.0,4.45].forEach((y,level)=>{
        [-APR.depth/2,APR.depth/2].forEach(dz=>beam(block,cx,y-.0525,dz,APR.bay-.095));
        [-.86,0,.86].forEach((dx,i)=>euroPallet(block,cx+dx,y,0,n+m+level+i));
      });
    }
    // Cabecera: cuadro de mando y barrera fotoeléctrica del carro.
    const head = new THREE.Group();
    box(head,M.zinc,x,1.25,half+.16,.36,.5,.1);
    box(head,M.green,x,1.34,half+.22,.09,.09,.03);
    box(head,M.orange,x,1.14,half+.22,.11,.11,.04);
    box(head,M.yellow,x,.2,half+.2,1.04,.08,.08);
    box(head,M.orange,x,.22,-half-.35,.42,.34,.48);
    box(head,M.dark,x,.22,-half-.6,.22,.24,.08);
    if (n === 2) {
      tagAnimRole(block, "mobile-shift");
      tagAnimRole(head, "mobile-shift");
    }
    g.add(head);
  });
}
// Carro satélite: rueda por el ala inferior de los dos canales, por debajo de la paleta.
function satellite(p:THREE.Object3D,x:number,y:number,z:number) {
  box(p,M.orange,x,y-.11,z,.56,.11,1.05);
  box(p,M.zinc,x,y-.047,z,.46,.016,.9);
  [-.29,.29].forEach(dx=>[-.36,.36].forEach(dz=>box(p,M.dark,x+dx,y-.15,z+dz,.06,.11,.16)));
  [-.24,.24].forEach(dx=>[-.36,.36].forEach(dz=>roller(p,x+dx,y-.15,z+dz,.1,.07)));
  [-.53,.53].forEach(dz=>box(p,M.yellow,x,y-.11,z+dz,.5,.06,.03));
  [-.2,.2].forEach(dx=>box(p,M.yellow,x+dx,y-.015,z-.43,.07,.055,.035));
}
function shuttle(g:THREE.Group) {
  const lanes=3,width=1.45,x0=-(lanes*width)/2,posts=[-3.3,-1.1,1.1,3.3],levels=[.45,2.0,3.55,5.1],height=6.5;
  for(let i=0;i<=lanes;i++){
    const x=x0+i*width;
    posts.forEach(z=>upright(g,x,z,height));
    for(let k=0;k<posts.length-1;k+=2)for(let y=.18,n=0;y+1.55<=height;y+=1.55,n++)strut(g,new THREE.Vector3(x,y,posts[k+(n%2)]),new THREE.Vector3(x,y+1.55,posts[k+1-(n%2)]),M.zinc,.03);
  }
  posts.forEach(z=>box(g,M.blue,0,height,z,lanes*width,.09,.07));
  for(let l=0;l<lanes;l++){
    const cx=x0+(l+.5)*width,a=x0+l*width;
    if(l!==1){strut(g,new THREE.Vector3(a,.2,-3.38),new THREE.Vector3(a+width,height,-3.38),M.zinc,.045);strut(g,new THREE.Vector3(a+width,.2,-3.38),new THREE.Vector3(a,height,-3.38),M.zinc,.045);}
    levels.forEach((y,level)=>{
      [-1,1].forEach(side=>{
        // Perfil de canal: apoyo de paleta arriba, alma y vía del carro abajo.
        box(g,M.zinc,cx+side*.385,y-.015,0,.09,.03,6.7);
        box(g,M.zinc,cx+side*.425,y-.12,0,.025,.21,6.7);
        box(g,M.zinc,cx+side*.33,y-.22,0,.19,.025,6.7);
        posts.forEach(z=>box(g,M.blue,cx+side*.58,y-.22,z,.3,.07,.07));
        [-3.36,3.36].forEach(z=>box(g,M.yellow,cx+side*.36,y-.12,z,.12,.2,.05));
      });
      const waiting=l===1&&level===2,carrying=l===0&&level===1;
      const stored=waiting?2:carrying?3:5-((l+level)%3);
      for(let d=0;d<stored;d++)euroPallet(g,cx,y,-2.44+d*1.22,l+level+d);
      if(waiting)satellite(g,cx,y,2.6);
      if(carrying){
        const shuttleRun = new THREE.Group();
        satellite(shuttleRun,cx,y+.04,2.44);
        euroPallet(shuttleRun,cx,y+.04,2.44,1);
        tagAnimRole(shuttleRun, "shuttle-cart");
        g.add(shuttleRun);
      }
    });
  }
}
// Cubeta de plástico abierta, de 0,65 m de fondo en X.
function tote(p:THREE.Object3D,x:number,y:number,z:number,m:THREE.Material) {
  box(p,m,x,y+.02,z,.65,.03,.52);
  [-.31,.31].forEach(dx=>box(p,m,x+dx,y+.14,z,.025,.23,.52));
  [-.247,.247].forEach(dz=>box(p,m,x,y+.14,z+dz,.62,.23,.025));
  box(p,M.box,x,y+.12,z,.45,.14,.36);
}
function miniload(g:THREE.Group) {
  // Dos estanterías enfrentadas y un pasillo paralelo a ellas, recorrido por el transelevador.
  const cell=.6,cols=10,z0=-(cols*cell)/2,height=5.6,levels=Array.from({length:10},(_,i)=>.45+i*.5);
  [-1,1].forEach(side=>{
    const x=side*1.2,inner=x-side*.36,outer=x+side*.36;
    for(let c=0;c<=cols;c++){
      const z=z0+c*cell;
      [inner,outer].forEach(px=>{box(g,M.blue,px,height/2,z,.05,height,.05);box(g,M.dark,px,.015,z,.11,.03,.11);});
      // Ménsulas laterales sobre las que descansan las cubetas.
      levels.forEach(y=>box(g,M.orange,x,y-.014,z,.72,.028,.1));
    }
    levels.forEach((y,l)=>{for(let c=0;c<cols;c++)if((c*3+l*2+(side>0?1:0))%7)tote(g,x,y,z0+(c+.5)*cell,(c+l)%3===0?M.green:(c+l)%3===1?M.blue:M.zinc);});
    for(let c=0;c<cols;c+=2)for(let y=.2;y+1.8<=height;y+=1.8)strut(g,new THREE.Vector3(outer+side*.04,y,z0+c*cell),new THREE.Vector3(outer+side*.04,y+1.8,z0+(c+1)*cell),M.zinc,.025);
  });
  [z0,0,-z0].forEach(z=>box(g,M.blue,0,height,z,3.2,.08,.06));
  // Transelevador: carril inferior y superior, mástil, cuna elevadora y horquilla telescópica.
  const mz=.6,cy=2.45;
  box(g,M.dark,0,.04,0,.1,.08,6.4);box(g,M.dark,0,height-.04,0,.1,.08,6.4);
  const mlMast = new THREE.Group();
  box(mlMast,M.orange,0,.2,mz,.4,.2,1.3);
  [-.5,.5].forEach(dz=>box(mlMast,M.dark,0,.12,mz+dz,.2,.12,.14));
  [-.24,.24].forEach(dz=>box(mlMast,M.orange,0,height/2+.1,mz+.34+dz,.14,height-.3,.1));
  box(mlMast,M.orange,0,height-.16,mz+.34,.2,.12,.66);
  tagAnimRole(mlMast, "miniload-z");
  g.add(mlMast);
  const mlCradle = new THREE.Group();
  box(mlCradle,M.yellow,0,cy-.1,mz-.05,.7,.1,.62);
  [-.2,.2].forEach(dz=>box(mlCradle,M.zinc,.42,cy-.03,mz-.05+dz,.75,.035,.07));
  tote(mlCradle,.34,cy,mz-.05,M.green);
  tagAnimRole(mlCradle, "miniload-zy");
  g.add(mlCradle);
  // Puesto de preparación en la cabecera: transportador de rodillos y pantalla.
  [-.36,.36].forEach(x=>{box(g,M.blue,x,.78,4.1,.05,.1,1.9);[3.25,4.95].forEach(z=>box(g,M.blue,x,.38,z,.05,.76,.05));});
  for(let z=3.25;z<=4.96;z+=.17)roller(g,0,.8,z,.68,.04);
  tote(g,0,.84,3.55,M.zinc);tote(g,0,.84,4.5,M.blue);
  box(g,M.dark,.68,.6,4.5,.08,1.2,.08);box(g,M.dark,.68,1.4,4.5,.06,.34,.46);box(g,M.green,.642,1.4,4.5,.012,.26,.38);
}
function autoportant(g:THREE.Group) {
  // La propia estantería sostiene cubierta y fachadas. El cerramiento se muestra seccionado para ver el interior.
  const modules=2,half=APR.bay*modules/2,levels=[.12,1.57,3.02,4.47,5.92],slope=.2,side=4.15;
  const roofY=(x:number)=>8.35-Math.abs(x)*slope,v=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z),frames=[-half,0,half];
  // Losa de cimentación.
  box(g,M.zinc,0,-.11,0,9.3,.22,6.4);
  [-3.6,-.65,.65,3.6].forEach((x,row)=>{
    const rack=new THREE.Group();rack.position.x=x;rack.rotation.y=Math.PI/2;g.add(rack);
    const low=roofY(Math.abs(x)+APR.depth/2)-.14;
    frames.forEach(z=>{
      rackFrame(rack,z,0,low);
      // Prolongación de cada puntal hasta apoyar la cercha de cubierta.
      [-.55,.55].forEach(dx=>{const top=roofY(x+dx)-.04;if(top>low)box(g,M.blue,x+dx,(low+top)/2,z,.08,top-low,.09);});
    });
    for(let m=0;m<modules;m++){
      const cx=-half+(m+.5)*APR.bay;
      levels.forEach((y,level)=>{
        [-APR.depth/2,APR.depth/2].forEach(dz=>beam(rack,cx,y-.0525,dz,APR.bay-.095));
        [-.86,0,.86].forEach((dx,i)=>euroPallet(rack,cx+dx,y,0,row+m+level+i));
      });
    }
  });
  // Cerchas sobre los bastidores y correas de cubierta.
  frames.forEach(z=>[-1,1].forEach(d=>{
    strut(g,v(d*side,roofY(side),z),v(0,roofY(0),z),M.blue,.1);
    const nodes=[side,3.05,1.2,.1];
    nodes.forEach((x,i)=>{if(i<nodes.length-1){const n=nodes[i+1];strut(g,v(d*x,roofY(x)-.42,z),v(d*n,roofY(n)-.42,z),M.blue,.06);strut(g,v(d*x,roofY(x)-.42,z),v(d*n,roofY(n),z),M.zinc,.035);}});
  }));
  [-4.15,-3.05,-2.1,-1.2,-.1,.1,1.2,2.1,3.05,4.15].forEach(x=>box(g,M.zinc,x,roofY(x)+.07,0,.09,.09,half*2+.3));
  // Correas de fachada, unidas a los puntales exteriores.
  [-1,1].forEach(d=>[.9,2.35,3.8,5.25,6.7,7.45].forEach(y=>{
    box(g,M.zinc,d*4.28,y,0,.08,.1,half*2+.3);
    frames.forEach(z=>box(g,M.dark,d*4.21,y,z,.12,.06,.06));
  }));
  // Paneles sándwich solo en la mitad trasera: cubierta, fachada izquierda y testero.
  [-1,1].forEach(d=>{
    const panel=new THREE.Group();panel.position.set(d*side/2,roofY(side/2)+.15,-1.5);panel.rotation.z=-d*Math.atan(slope);g.add(panel);
    box(panel,M.orange,0,0,0,Math.hypot(side,side*slope)+.1,.06,2.7);
  });
  box(g,M.zinc,-4.36,3.75,-1.5,.06,7.5,2.7);
  for(let i=0;i<8;i++){const x=-4.3+8.6*(i+.5)/8,top=roofY(x)+.1;box(g,M.zinc,x,top/2,-2.92,1.05,top,.05);}
  [-3.6,3.6].forEach(x=>[-2.8,2.8].forEach(z=>box(g,M.yellow,x,.32,z,.24,.64,.24)));
}
const systemBuilders: Record<StorageSystemId, (group: THREE.Group, compactMode: "drive-in" | "drive-through") => void> = {
  conventional: group => conventional(group),
  compact: (group, compactMode) => compact(group, compactMode),
  cantilever: group => cantilever(group),
  dynamic: group => dynamic(group),
  mobile: group => mobile(group),
  shuttle: group => shuttle(group),
  mezzanine: group => mezzanine(group),
  picking: group => picking(group),
  miniload: group => miniload(group),
  automated: group => automated(group),
  autoportant: group => autoportant(group),
};
export function createStorageSystemModel(systemId: StorageSystemId, compactMode: "drive-in" | "drive-through" = "drive-through") {
  const group = new THREE.Group();
  systemBuilders[systemId](group, compactMode);
  for (const parent of [...pendingPerforationParents]) {
    let current: THREE.Object3D | null = parent;
    while (current && current !== group) current = current.parent;
    if (current === group) flushUprightPerforations(parent);
  }
  return { group, parts: organizeSystemParts(group, systemId) };
}
function shell(s:THREE.Scene) {
  box(s,M.floor,0,-.28,-9,52,.55,150);
  box(s,M.dark,0,9.5,-84,52,19,.45);box(s,M.dark,-25.8,9.5,-9,.45,19,150);box(s,M.dark,25.8,9.5,-9,.45,19,150);
  for(let z=60;z>=-78;z-=12){[-24,24].forEach(x=>box(s,M.blue,x,9.3,z,.32,18.6,.32));strut(s,new THREE.Vector3(-24,18.2,z),new THREE.Vector3(24,18.2,z),M.dark,.16);strut(s,new THREE.Vector3(-24,18.2,z),new THREE.Vector3(0,14.8,z),M.zinc,.09);strut(s,new THREE.Vector3(0,14.8,z),new THREE.Vector3(24,18.2,z),M.zinc,.09);}
  for(let z=58;z>=-76;z-=8){box(s,M.yellow,-4.2,.012,z,.055,.025,6.5);box(s,M.yellow,4.2,.012,z,.055,.025,6.5);}
  box(s,M.yellow,0,.015,-9,3.2,.03,142);
  for(let z=55;z>=-73;z-=12){box(s,M.glass,-9,17.4,z,.8,.08,.16);box(s,M.glass,9,17.4,z,.8,.08,.16);}
}
export default function WarehouseScene({onZoneChange,onHotspotSelect,onPartSelect,onLoadPlaqueSelect,selectedPart,hiddenPartIds,exploded,focusHotspot,reduced,animationsEnabled,compactMode}:Props) {
  const host=useRef<HTMLDivElement>(null);
  const callback=useRef(onZoneChange);
  const hotspotSelect=useRef(onHotspotSelect);
  const partSelect=useRef(onPartSelect);
  const loadPlaqueSelect=useRef(onLoadPlaqueSelect);
  const selectedPartRef=useRef(selectedPart);
  const hiddenPartsRef=useRef(hiddenPartIds);
  const explodedRef=useRef(exploded);
  const reducedMotion=useRef(reduced);
  const animationsEnabledRef=useRef(animationsEnabled);
  const queueRef=useRef<()=>void>(()=>{});
  callback.current=onZoneChange;
  hotspotSelect.current=onHotspotSelect;
  partSelect.current=onPartSelect;
  loadPlaqueSelect.current=onLoadPlaqueSelect;
  selectedPartRef.current=selectedPart;
  hiddenPartsRef.current=hiddenPartIds;
  explodedRef.current=exploded;
  animationsEnabledRef.current=animationsEnabled;
  const focusRef=useRef(focusHotspot);
  focusRef.current=focusHotspot;
  useEffect(()=>{reducedMotion.current=reduced;},[reduced]);
  useEffect(()=>{queueRef.current();},[focusHotspot,selectedPart,hiddenPartIds,exploded,animationsEnabled]);
  useEffect(()=>{
    if(!selectedPart)return;
    const canvas=host.current?.querySelector("canvas");
    if(canvas)canvas.style.pointerEvents="auto";
  },[selectedPart]);
  useEffect(()=>{
    const root=host.current;
    if(!root)return;
    let renderer:THREE.WebGLRenderer;
    try {
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
    } catch {
      root.dataset.webgl="unavailable";
      return;
    }

    const isMobile=()=>root.clientWidth<850;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,isMobile()?1.25:1.5));
    renderer.setSize(root.clientWidth,root.clientHeight);
    // Shadow maps are disabled on narrow/mobile viewports to reduce GPU cost.
    renderer.shadowMap.enabled=!isMobile();
    renderer.shadowMap.type=THREE.PCFShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=isMobile()?.94:1.02;
    root.appendChild(renderer.domElement);

    const scene=new THREE.Scene();
    scene.background=new THREE.Color(0xdfe6e2);
    scene.fog=new THREE.Fog(0xdfe6e2,58,118);
    const camera=new THREE.PerspectiveCamera(isMobile()?52:43,root.clientWidth/root.clientHeight,.1,220);
    camera.position.set(0,14,isMobile()?64:58);
    scene.add(new THREE.HemisphereLight(0xf5f7f5,0x52656b,isMobile()?1.7:2.0));
    const sun=new THREE.DirectionalLight(0xffe6c6,isMobile()?2.55:3.0);
    sun.position.set(-18,30,18);
    sun.castShadow=!isMobile();
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.camera.left=-38;
    sun.shadow.camera.right=38;
    sun.shadow.camera.top=38;
    sun.shadow.camera.bottom=-38;
    scene.add(sun);
    const fill=new THREE.DirectionalLight(0xb8d2de,isMobile()?.78:1.0);
    fill.position.set(18,12,-35);
    scene.add(fill);
    shell(scene);

    const zs=[48,36,24,12,0,-12,-24,-36,-48,-60,-72];
    const xs=[-12,12,-12,12,-12,12,-12,12,-12,12,0];
    const marker=new THREE.Mesh(new THREE.TorusGeometry(.58,.055,10,32),M.yellow);
    marker.rotation.x=Math.PI/2;
    marker.visible=false;
    marker.castShadow=true;
    scene.add(marker);

    const hotspotGeometry=new THREE.SphereGeometry(.38,12,8);
    const hotspotMaterial=new THREE.MeshBasicMaterial({color:0xef7138,transparent:true,opacity:.12,wireframe:true,depthWrite:false});
    const hotspotRingGeometry=new THREE.TorusGeometry(.22,.035,8,20);
    const hotspotRingMaterial=new THREE.MeshBasicMaterial({color:0xef7138,transparent:true,opacity:.95});
    const hotspotNodes:THREE.Mesh[]=[];
    const loadPlaqueNodes:THREE.Mesh[]=[];
    const animEntries:Array<{mesh:THREE.Mesh;role:string;basePos:THREE.Vector3}>=[];
    const groups:THREE.Group[]=[];
    const componentGroups: Map<ScenePartKind, THREE.Group>[] = [];
    const bounds:THREE.Box3[]=[];
    storageSystems.forEach((system,i)=>{
      const x=xs[i],z=zs[i];
      const { group, parts } = createStorageSystemModel(system.id, compactMode);
      group.position.set(x,0,z);
      scene.add(group);
      group.traverse((obj)=>{
        if(obj instanceof THREE.Mesh && typeof obj.userData.animRole==="string"){
          animEntries.push({mesh:obj,role:obj.userData.animRole,basePos:obj.position.clone()});
        }
      });
      const plaque=createLoadPlaqueMesh(system.id,system.shortName);
      const localBox=new THREE.Box3().setFromObject(group);
      const plaqueX=x>0?localBox.min.x-x-0.06:localBox.max.x-x+0.06;
      const plaqueZ=localBox.max.z-z-0.25;
      plaque.position.set(plaqueX,1.65,plaqueZ);
      plaque.rotation.y=x>0?-Math.PI/2:x<0?Math.PI/2:0;
      if(x===0){plaque.position.set(localBox.min.x-x+0.4,1.65,localBox.max.z-z+0.05);}
      group.add(plaque);
      loadPlaqueNodes.push(plaque);
      componentGroups.push(parts);
      groups.push(group);
      bounds.push(new THREE.Box3().setFromObject(group));
      for(const [hotspotId,position] of Object.entries(hotspotAnchors[storageSystems[i].id])){
        const node=new THREE.Mesh(hotspotGeometry,hotspotMaterial);
        node.position.set(x+position[0],position[1]+.2,z+position[2]);
        node.userData={systemId:storageSystems[i].id,hotspotId,zoneIndex:i};
        const ring=new THREE.Mesh(hotspotRingGeometry,hotspotRingMaterial);
        ring.rotation.x=Math.PI/2;
        node.add(ring);
        node.visible=false;
        scene.add(node);
        hotspotNodes.push(node);
      }

      const width=i===10?13:12,depth=11.2;
      box(scene,M.yellow,x,.018,z-depth/2,width,.035,.07);
      box(scene,M.yellow,x,.018,z+depth/2,width,.035,.07);
      box(scene,M.yellow,x-width/2,.018,z,.07,.035,depth);
      box(scene,M.yellow,x+width/2,.018,z,.07,.035,depth);
    });

    let path!:THREE.CatmullRomCurve3,aim!:THREE.CatmullRomCurve3;
    let navigation: ReturnType<typeof createSceneCameraNavigation> | null = null;
    let lastNavigationZone = -1;
    const frameZones=()=>{
      const mobileView=isMobile();
      const tanV=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
      const tanH=tanV*camera.aspect;
      const marginX=mobileView?.94:.9,marginY=mobileView?.6:.7;
      // Un punto de cámara por instalación; no añadir un punto de portada antes de Convencional.
      const eyes:THREE.Vector3[]=[];
      const targets:THREE.Vector3[]=[];
      bounds.forEach((boundsForZone,index)=>{
        const center=boundsForZone.getCenter(new THREE.Vector3());
        const side=xs[index]>0?-1:1;
        const direction=new THREE.Vector3(side*(mobileView?.75:.4),mobileView?.62:.48,1).normalize();
        const right=new THREE.Vector3(0,1,0).cross(direction).normalize();
        const up=direction.clone().cross(right);
        let distance=0;
        [boundsForZone.min.x,boundsForZone.max.x].forEach(x=>{
          [boundsForZone.min.y,boundsForZone.max.y].forEach(y=>{
            [boundsForZone.min.z,boundsForZone.max.z].forEach(z=>{
              const relative=new THREE.Vector3(x,y,z).sub(center);
              const depth=relative.dot(direction);
              distance=Math.max(
                distance,
                depth+Math.abs(relative.dot(right))/(tanH*marginX),
                depth+Math.abs(relative.dot(up))/(tanV*marginY),
              );
            });
          });
        });
        eyes.push(center.clone().addScaledVector(direction,distance));
        targets.push(center);
      });
      path=new THREE.CatmullRomCurve3(eyes);
      aim=new THREE.CatmullRomCurve3(targets);
      const width=root.clientWidth,height=root.clientHeight;
      if(mobileView)camera.setViewOffset(width,height,0,height*.17,width,height);
      else camera.clearViewOffset();
    };
    frameZones();

    const zoneCount=storageSystems.length;
    let progress=0,raf=0;
    let highlightedKey="";
    let highlightedMeshes:THREE.Mesh[]=[];
    const render=()=>{
      raf=0;
      const p=reducedMotion.current?Math.round(progress*zoneCount)/zoneCount:progress;
      const zoneIndex=zoneIndexFromProgress(progress,zoneCount);
      const isFree = Boolean(navigation?.isFree());
      renderer.domElement.style.pointerEvents=selectedPartRef.current||isFree?"auto":"";
      groups.forEach((group,index)=>{group.visible=isFree || index>=p*zoneCount-1.5;});
      const animateActive = animationsEnabledRef.current && !reducedMotion.current;
      const t = performance.now() * 0.001;
      for (const entry of animEntries) {
        if (!animateActive) {
          entry.mesh.position.copy(entry.basePos);
          continue;
        }
        entry.mesh.position.copy(entry.basePos);
        switch (entry.role) {
          case "asrs-z":
            entry.mesh.position.z += Math.sin(t * 0.7) * 1.4;
            break;
          case "asrs-zy":
            entry.mesh.position.z += Math.sin(t * 0.7) * 1.4;
            entry.mesh.position.y += Math.sin(t * 1.1) * 1.1;
            break;
          case "asrs-fork":
            entry.mesh.position.z += Math.sin(t * 0.7) * 1.4;
            entry.mesh.position.y += Math.sin(t * 1.1) * 1.1;
            entry.mesh.position.x += Math.max(0, Math.sin(t * 1.4)) * 0.55;
            break;
          case "miniload-z":
            entry.mesh.position.z += Math.sin(t * 0.9) * 1.5;
            break;
          case "miniload-zy":
            entry.mesh.position.z += Math.sin(t * 0.9) * 1.5;
            entry.mesh.position.y += Math.sin(t * 1.3) * 1.0;
            break;
          case "shuttle-cart":
            entry.mesh.position.z -= (0.5 + 0.5 * Math.sin(t * 0.85)) * 3.6;
            break;
          case "mobile-shift":
            entry.mesh.position.x += -1.2 + Math.cos(t * 0.55) * 1.2;
            break;
          case "fifo-pallet-a": {
            const slide = Math.sin(t * 0.9) * 0.32;
            entry.mesh.position.z += slide;
            entry.mesh.position.y -= slide * 0.035;
            break;
          }
          case "fifo-pallet-b": {
            const slide = Math.sin(t * 0.9 + 1.4) * 0.32;
            entry.mesh.position.z += slide;
            entry.mesh.position.y -= slide * 0.035;
            break;
          }
          case "mezzanine-gate-front":
            entry.mesh.position.y += Math.max(0, Math.sin(t * 1.2)) * 0.35;
            break;
          case "mezzanine-gate-rear":
            entry.mesh.position.y += Math.max(0, -Math.sin(t * 1.2)) * 0.35;
            break;
        }
      }
      componentGroups.forEach((parts,index)=>{
        const systemId=storageSystems[index].id;
        for(const [kind,partGroup] of parts){
          const key=`${systemId}:${kind}`;
          partGroup.visible=Boolean(partGroup.userData.available)&&!hiddenPartsRef.current.includes(key);
          const base=partGroup.userData.basePosition as THREE.Vector3;
          if(explodedRef.current&&index===zoneIndex){
            const direction=(partGroup.userData.boundsCenter as THREE.Vector3).clone();
            if(direction.lengthSq()<.001)direction.set(kind==="structure"?-1:1,kind==="safety"?1:0,kind==="cargo"?-1:1);
            partGroup.position.copy(base).addScaledVector(direction.normalize(),1.15);
          } else {
            partGroup.position.copy(base);
          }
        }
      });
      const selection=selectedPartRef.current;
      const selectionKey=selection?`${selection.systemId}:${selection.kind}:${selection.meshId??"all"}`:"";
      if(selectionKey!==highlightedKey){
        highlightedMeshes.forEach((mesh)=>setPartHighlight(mesh,false));
        highlightedMeshes=[];
        highlightedKey=selectionKey;
        if(selection&&selection.systemId===storageSystems[zoneIndex].id){
          const partGroup=componentGroups[zoneIndex].get(selection.kind);
          if(partGroup){
            partGroup.traverse((object)=>{
              if(!(object instanceof THREE.Mesh))return;
              if(!selection.meshId||object.uuid===selection.meshId){
                setPartHighlight(object,true);
                highlightedMeshes.push(object);
              }
            });
          }
        }
      }
      if (navigation?.isFree()) {
        navigation.update();
      } else {
        camera.position.copy(path.getPoint(p));
        camera.lookAt(aim.getPoint(p));
      }
      if (navigation && lastNavigationZone !== zoneIndex) {
        navigation.setZone(bounds[zoneIndex], storageSystems[zoneIndex].id, storageSystems[zoneIndex].hotspots);
        lastNavigationZone = zoneIndex;
      }
      hotspotNodes.forEach(node=>{node.visible=node.userData.zoneIndex===zoneIndex;});
      const system=storageSystems[zoneIndex];
      const target=focusRef.current?hotspotAnchors[system.id][focusRef.current]:undefined;
      if(target){
        marker.visible=true;
        marker.position.set(xs[zoneIndex]+target[0],target[1]+.2,zs[zoneIndex]+target[2]);
        marker.scale.setScalar(1+Math.sin(performance.now()*.006)*.12);
      } else {
        marker.visible=false;
      }
      renderer.render(scene,camera);
      if ((animationsEnabledRef.current && !reducedMotion.current) || navigation?.isMoving()) {
        queue();
      }
    };
    const queue=()=>{if(!raf)raf=requestAnimationFrame(render);};
    queueRef.current=queue;
    navigation = createSceneCameraNavigation({
      root,
      camera,
      canvas: renderer.domElement,
      onInterestSelect: (systemId, hotspotId) => hotspotSelect.current(systemId, hotspotId),
      onModeChange: (free) => {
        if (free) {
          camera.clearViewOffset();
          camera.updateProjectionMatrix();
        } else {
          frameZones();
          camera.position.copy(path.getPoint(progress));
          camera.lookAt(aim.getPoint(progress));
        }
      },
      onRender: queue,
    });
    navigation.setZone(bounds[0], storageSystems[0].id, storageSystems[0].hotspots);

    const state={p:0};
    const tween=gsap.to(state,{
      p:1,
      ease:"none",
      onUpdate:()=>{
        progress=state.p;
        queue();
        if (!navigation?.isFree()) callback.current(storageSystems[zoneIndexFromProgress(progress,zoneCount)].id);
      },
      scrollTrigger:{trigger:"#scroll-runway",start:"top top",end:"bottom bottom",scrub:1,invalidateOnRefresh:true},
    });
    const raycaster=new THREE.Raycaster();
    const pointer=new THREE.Vector2();
    let pointerDown:{id:number;x:number;y:number}|null=null;
    const onPointerDown=(event:PointerEvent)=>{
      if(event.button!==0)return;
      pointerDown={id:event.pointerId,x:event.clientX,y:event.clientY};
    };
    const onPointerUp=(event:PointerEvent)=>{
      if(event.button!==0||!pointerDown||pointerDown.id!==event.pointerId)return;
      const distance=Math.hypot(event.clientX-pointerDown.x,event.clientY-pointerDown.y);
      pointerDown=null;
      if(distance>8)return;
      const rect=renderer.domElement.getBoundingClientRect();
      pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
      pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
      raycaster.setFromCamera(pointer,camera);
      const plaqueHit=raycaster.intersectObjects(loadPlaqueNodes,false)[0];
      if(plaqueHit&&plaqueHit.object.userData.systemId){
        loadPlaqueSelect.current(plaqueHit.object.userData.systemId as StorageSystemId);
        return;
      }
      const hit=raycaster.intersectObjects(hotspotNodes.filter(node=>node.visible),false)[0];
      const zoneIndex=zoneIndexFromProgress(progress,storageSystems.length);
      const partHit=raycaster.intersectObject(groups[zoneIndex],true).find((intersection)=>intersection.object instanceof THREE.Mesh
        && !hiddenPartsRef.current.includes(`${storageSystems[zoneIndex].id}:${intersection.object.userData.partKind}`));
      if(partHit&&partHit.object instanceof THREE.Mesh){
        partSelect.current(storageSystems[zoneIndex].id,partHit.object.userData.partKind as ScenePartKind,partHit.object.uuid);
        return;
      }
      if(!hit)return;
      const data=hit.object.userData as {systemId:StorageSystemId;hotspotId:string};
      hotspotSelect.current(data.systemId,data.hotspotId);
    };
    const onPointerCancel=()=>{pointerDown=null;};
    renderer.domElement.addEventListener("pointerdown",onPointerDown);
    renderer.domElement.addEventListener("pointerup",onPointerUp);
    renderer.domElement.addEventListener("pointercancel",onPointerCancel);
    const resize=()=>{
      if(!root.isConnected)return;
      camera.aspect=root.clientWidth/root.clientHeight;
      camera.fov=isMobile()?52:43;
      camera.updateProjectionMatrix();
      renderer.setSize(root.clientWidth,root.clientHeight);
      if (navigation?.isFree()) camera.clearViewOffset();
      else frameZones();
      queue();
    };
    const observer=new ResizeObserver(resize);
    observer.observe(root);
    queue();
    const lost=(event:Event)=>{event.preventDefault();root.dataset.webgl="lost";};
    renderer.domElement.addEventListener("webglcontextlost",lost);
    return()=>{
      observer.disconnect();
      navigation?.dispose();
      tween.scrollTrigger?.kill();
      tween.kill();
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener("webglcontextlost",lost);
      renderer.domElement.removeEventListener("pointerdown",onPointerDown);
      renderer.domElement.removeEventListener("pointerup",onPointerUp);
      renderer.domElement.removeEventListener("pointercancel",onPointerCancel);
      const disposedGeometries = new Set<THREE.BufferGeometry>();
      const disposedMaterials = new Set<THREE.Material>();
      scene.traverse(object=>{
        if(object instanceof THREE.Mesh){
          // geo/cyl are module-level shared geometries and survive effect remounts.
          if(object.geometry!==geo && object.geometry!==cyl && !disposedGeometries.has(object.geometry)){
            disposedGeometries.add(object.geometry);
            object.geometry.dispose();
          }
          const materials=Array.isArray(object.material)?object.material:[object.material];
          materials.forEach(material=>{
            if(!Object.values(M).includes(material as never) && !disposedMaterials.has(material)){
              disposedMaterials.add(material);
              material.dispose();
            }
          });
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  },[compactMode]);
  return <div className="scene" ref={host} aria-label="Showroom tridimensional de once sistemas de almacenaje"><div className="scene-hint">SHOWROOM LOGÍSTICO · MODELO 3D</div><div className="webgl-fallback"><strong>Vista 3D no disponible</strong><p>El recorrido sigue disponible mediante las once fichas de sistemas de almacenaje.</p></div></div>;
}
