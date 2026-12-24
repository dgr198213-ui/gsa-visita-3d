import { useEffect,useMemo,useState } from "react";
import { ArrowDown,ArrowUpRight,ChevronLeft,ChevronRight,Layers3,MapPin,X } from "lucide-react";
import WarehouseScene from "./experience/WarehouseScene";
import {storageSystems,type StorageSystemId} from "./data/storageSystems";

export default function App(){
 const [activeId,setActiveId]=useState<StorageSystemId>("conventional");
 const [selected,setSelected]=useState<string|null>(null);
 const [reduced,setReduced]=useState(false);\n const [started,setStarted]=useState(false);
 const active=useMemo(()=>storageSystems.find(s=>s.id===activeId)!,[activeId]);
 const hotspot=active.hotspots.find(h=>h.id===selected);
 useEffect(()=>{const onScroll=()=>setStarted(window.scrollY>window.innerHeight*.65);onScroll();window.addEventListener("scroll",onScroll,{passive:true});return()=>window.removeEventListener("scroll",onScroll);},[]);\n useEffect(()=>{const media=matchMedia("(prefers-reduced-motion: reduce)");const update=()=>setReduced(media.matches);update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update);},[]);
 const choose=(id:StorageSystemId)=>{setSelected(null);setActiveId(id);const index=storageSystems.findIndex(s=>s.id===id);window.scrollTo({top:window.innerHeight*(index+1),behavior:reduced?"auto":"smooth"});};
 const move=(delta:number)=>{const i=storageSystems.findIndex(s=>s.id===activeId);choose(storageSystems[(i+delta+7)%7].id);};
 return <main className={started?"journey is-scrolling":"journey"} id="visit-scroll">
  <header className="topbar"><a className="brand" href="#inicio" aria-label="GSA Visita 3D inicio"><strong>GSA<span>.</span></strong><i/><span>INGENIERÍA DE ALMACENAJE</span></a><div className="top-meta">SHOWROOM TÉCNICO · 3D</div></header>
  <WarehouseScene onZoneChange={setActiveId} onHotspot={setSelected} reduced={reduced}/>
  <section className="intro" id="inicio"><p className="eyebrow">GESTIÓN DE SISTEMAS DE ALMACENAJE</p><h1>El espacio.<br/><em>Mejor organizado.</em></h1><p>Explora los principales sistemas de almacenaje en una nave logística interactiva.</p><button className="start" onClick={()=>choose("conventional")}>COMENZAR RECORRIDO <ArrowDown size={16}/></button></section>
  <div className="zone-copy"><p className="eyebrow">ZONA {active.number} / 07</p><h2>{active.name}</h2><p>{active.summary}</p><button className="text-button" onClick={()=>setSelected(active.hotspots[0].id)}>EXPLORAR COMPONENTES <ArrowUpRight size={15}/></button></div>
  <nav className="zone-nav" aria-label="Sistemas de almacenaje">{storageSystems.map(s=><button key={s.id} className={s.id===activeId?"active":""} onClick={()=>choose(s.id)} aria-current={s.id===activeId?"step":undefined}><small>{s.number}</small><span>{s.shortName}</span></button>)}</nav>
  <div className="scroll-marker"><span>DESPLÁZATE PARA RECORRER</span><div/></div>
  <div className="zone-arrows"><button onClick={()=>move(-1)} aria-label="Zona anterior"><ChevronLeft/></button><button onClick={()=>move(1)} aria-label="Zona siguiente"><ChevronRight/></button></div>
  {hotspot&&<aside className="detail-panel" role="dialog" aria-modal="false" aria-labelledby="detail-title"><div className="panel-head"><span><Layers3 size={15}/> DETALLE DEL SISTEMA</span><button onClick={()=>setSelected(null)} aria-label="Cerrar"><X/></button></div><h3 id="detail-title">{hotspot.title}</h3><p>{hotspot.text}</p><hr/><p className="small-note">Descripción conceptual. La configuración definitiva depende de las condiciones de cada instalación.</p></aside>}
  <div className="scroll-runway" id="scroll-runway" aria-hidden="true">{storageSystems.map(s=><div key={s.id}/>)}</div>
  <section className="info-section"><div><p className="eyebrow">CÓMO FUNCIONA</p><h2>{active.shortName}</h2><p>{active.operation}</p></div><div><h3>Aplicaciones habituales</h3><ul>{active.applications.map(x=><li key={x}>{x}</li>)}</ul><h3>Componentes principales</h3><ul>{active.components.map(x=><li key={x}>{x}</li>)}</ul></div><div className="consideration"><MapPin/><p>{active.considerations}</p></div></section>
  <footer><span>GSA · GESTIÓN DE SISTEMAS DE ALMACENAJE</span><span>GEOMETRÍA ILUSTRATIVA · NO ES UN PROYECTO TÉCNICO</span></footer>
 </main>;
}