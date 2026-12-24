import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Layers3, MapPin, X } from "lucide-react";
import { storageSystems, type StorageSystemId } from "./data/storageSystems";

const WarehouseScene = lazy(() => import("./experience/WarehouseScene"));

const technicalViews = [
  ["Planta", "Distribución de zonas, pasillos, accesos y circulación."],
  ["Alzado", "Niveles, bastidores, largueros y relación vertical."],
  ["Perspectiva", "Lectura espacial de estructura, carga y operación."],
] as const;

export default function App() {
  const [activeId, setActiveId] = useState<StorageSystemId>("conventional");
  const [selected, setSelected] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const [started, setStarted] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const active = useMemo(() => storageSystems.find((s) => s.id === activeId)!, [activeId]);
  const hotspot = active.hotspots.find((h) => h.id === selected);

  useEffect(() => {
    const onScroll = () => setStarted(window.scrollY > window.innerHeight * 0.65);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const activeButton = navRef.current?.querySelector<HTMLButtonElement>(`[data-zone="${activeId}"]`);
    activeButton?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest", inline: "center" });
  }, [activeId, reduced]);

  const choose = (id: StorageSystemId) => {
    setSelected(null);
    setActiveId(id);
    const index = storageSystems.findIndex((s) => s.id === id);
    window.scrollTo({ top: window.innerHeight * (index + 1), behavior: reduced ? "auto" : "smooth" });
  };

  const move = (delta: number) => {
    const i = storageSystems.findIndex((s) => s.id === activeId);
    choose(storageSystems[(i + delta + storageSystems.length) % storageSystems.length].id);
  };

  return (
    <main className={started ? "journey is-scrolling" : "journey"} id="visit-scroll">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="GSA Visita 3D inicio">
          <strong>GSA<span>.</span></strong><i /><span>INGENIERÍA DE ALMACENAJE</span>
        </a>
        <div className="top-meta">SHOWROOM TÉCNICO · 3D</div>
      </header>

      <Suspense fallback={<div className="scene scene-loading" aria-label="Cargando showroom tridimensional"><div className="scene-hint">CARGANDO SHOWROOM · 3D</div></div>}>
        <WarehouseScene onZoneChange={setActiveId} reduced={reduced} />
      </Suspense>

      <section className="intro" id="inicio">
        <p className="eyebrow">GESTIÓN DE SISTEMAS DE ALMACENAJE</p>
        <h1>El espacio.<br /><em>Mejor organizado.</em></h1>
        <p>Explora los principales sistemas de almacenaje en una nave logística interactiva.</p>
        <button className="start" type="button" onClick={() => choose("conventional")}>
          COMENZAR RECORRIDO <ArrowDown size={16} />
        </button>
      </section>

      <div className="zone-copy" aria-live="polite">
        <p className="eyebrow">ZONA {active.number} / 07</p>
        <h2>{active.name}</h2>
        <p>{active.summary}</p>
        <button className="text-button" type="button" onClick={() => setSelected(active.hotspots[0].id)} aria-expanded={Boolean(hotspot)}>
          EXPLORAR COMPONENTES <ArrowUpRight size={15} />
        </button>
      </div>

      <nav className="zone-nav" ref={navRef} aria-label="Sistemas de almacenaje">
        {storageSystems.map((s) => (
          <button
            key={s.id}
            data-zone={s.id}
            className={s.id === activeId ? "active" : ""}
            type="button"
            onClick={() => choose(s.id)}
            aria-current={s.id === activeId ? "step" : undefined}
            aria-label={`Zona ${s.number}: ${s.name}`}
          >
            <small>{s.number}</small><span>{s.shortName}</span>
          </button>
        ))}
      </nav>

      <div className="scroll-marker"><span>DESPLÁZATE PARA RECORRER</span><div /></div>
      <div className="zone-arrows">
        <button type="button" onClick={() => move(-1)} aria-label="Zona anterior"><ChevronLeft /></button>
        <button type="button" onClick={() => move(1)} aria-label="Zona siguiente"><ChevronRight /></button>
      </div>

      {hotspot && (
        <aside className="detail-panel" role="dialog" aria-modal="false" aria-labelledby="detail-title">
          <div className="panel-head">
            <span><Layers3 size={15} /> DETALLE DEL SISTEMA</span>
            <button type="button" onClick={() => setSelected(null)} aria-label="Cerrar detalle"><X /></button>
          </div>
          <h3 id="detail-title">{hotspot.title}</h3>
          <p>{hotspot.text}</p>
          <hr />
          <p className="small-note">Descripción conceptual. La configuración definitiva depende de las condiciones de cada instalación.</p>
        </aside>
      )}

      <div className="scroll-runway" id="scroll-runway" aria-hidden="true">{storageSystems.map((s) => <div key={s.id} />)}</div>

      <section className="info-section">
        <div>
          <p className="eyebrow">CÓMO FUNCIONA</p>
          <h2>{active.shortName}</h2>
          <p>{active.operation}</p>
        </div>
        <div>
          <h3>Aplicaciones habituales</h3>
          <ul>{active.applications.map((x) => <li key={x}>{x}</li>)}</ul>
          <h3>Componentes principales</h3>
          <ul>{active.components.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="consideration"><MapPin /><p>{active.considerations}</p></div>
        <div className="technical-reading">
          <div>
            <p className="eyebrow">LECTURA DEL MODELO</p>
            <h3>Una misma instalación, tres vistas</h3>
          </div>
          <div className="view-grid">
            {technicalViews.map(([title, text]) => <div key={title}><strong>{title}</strong><span>{text}</span></div>)}
          </div>
          <p className="reference-note">Referencias orientativas del manual: UNE-EN 15878 · EN 15512 · EN 15620 · EN 15635. Este showroom no sustituye planos, cálculo ni documentación controlada del proyecto.</p>
        </div>
      </section>

      <footer><span>GSA · GESTIÓN DE SISTEMAS DE ALMACENAJE</span><span>GEOMETRÍA ILUSTRATIVA · NO ES UN PROYECTO TÉCNICO</span></footer>
    </main>
  );
}
