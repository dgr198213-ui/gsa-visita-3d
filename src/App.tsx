import { lazy, Suspense, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, ClipboardCheck, Eye, EyeOff, Layers3, MapPin, Move3D, Pause, Play, RotateCcw, X } from "lucide-react";
import { storageSystems, type StorageSystemId } from "./data/storageSystems";
import { getScenePart, getSceneParts, type ScenePartKind } from "./data/sceneParts";
import { computeLoadSimulation, loadPlaqueSpecs, type LoadUnitType } from "./data/loadPlaques";

const WarehouseScene = lazy(() => import("./experience/WarehouseScene"));

const technicalViews = [
  ["Planta", "Distribución de zonas, pasillos, accesos y circulación."],
  ["Alzado", "Niveles, bastidores, largueros y relación vertical."],
  ["Perfil", "Profundidad, arriostramiento, apoyos y holguras conceptuales."],
  ["Sección", "Corte conceptual de perfiles, uniones y apoyos."],
  ["Detalle", "Conectores, placas base, anclajes y retenciones."],
  ["Layout", "Recepción, almacenamiento, expedición y circulación."],
] as const;

type TechnicalView = "plant" | "elevation" | "profile" | "section" | "detail" | "layout";

function handleTabKeyDown(
  event: KeyboardEvent<HTMLButtonElement>,
  currentIndex: number,
  count: number,
  activate: (index: number) => void,
) {
  let nextIndex = currentIndex;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % count;
  else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + count) % count;
  else if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = count - 1;
  else return;

  event.preventDefault();
  const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  tabs?.[nextIndex]?.focus();
  activate(nextIndex);
}

function TechnicalLayer({ system, systems, view, onViewChange, onSystemChange }: { system: typeof storageSystems[number]; systems: typeof storageSystems; view: TechnicalView; onViewChange: (view: TechnicalView) => void; onSystemChange: (id: StorageSystemId) => void }) {
  const labels: Record<TechnicalView, string> = { plant: "PLANTA", elevation: "ALZADO", profile: "PERFIL", section: "SECCIÓN", detail: "DETALLE", layout: "LAYOUT" };
  return <section className="technical-layer" id="fichas-tecnicas" aria-labelledby="technical-layer-title">
    <nav className="technical-system-selector" aria-label="Fichas de sistemas de almacenaje">
      {systems.map((item) => <button key={item.id} type="button" aria-pressed={system.id === item.id} className={system.id === item.id ? "active" : ""} onClick={() => onSystemChange(item.id)}>
        <small>{item.number}</small><span>{item.shortName}</span>
      </button>)}
    </nav>
    <div className="technical-layer-head">
      <div><p className="eyebrow">CAPA TÉCNICA · {system.number}</p><h2 id="technical-layer-title">{system.name}</h2><p>Esquema conceptual de representación. No está a escala ni sustituye un plano de proyecto.</p></div>
      <div className="technical-tabs" role="tablist" aria-label="Vistas técnicas">
        {(Object.keys(labels) as TechnicalView[]).map((key, index, keys) => <button
          key={key}
          id={`technical-tab-${key}`}
          type="button"
          role="tab"
          aria-selected={view === key}
          aria-controls="technical-panel"
          tabIndex={view === key ? 0 : -1}
          className={view === key ? "active" : ""}
          onClick={() => onViewChange(key)}
          onKeyDown={(event) => handleTabKeyDown(event, index, keys.length, (next) => onViewChange(keys[next]))}
        >{labels[key]}</button>)}
      </div>
    </div>
    <div className="technical-layer-body" id="technical-panel" role="tabpanel" aria-labelledby={`technical-tab-${view}`} tabIndex={0}>
      <svg className="technical-svg" viewBox="0 0 720 280" role="img" aria-label={`${labels[view]} conceptual de ${system.name}`}>
        <rect x="12" y="12" width="696" height="256" fill="none" stroke="currentColor" strokeOpacity=".25" />
        {view === "plant" && <>
          <g stroke="currentColor" strokeOpacity=".7" fill="none"><rect x="80" y="70" width="230" height="130" /><rect x="410" y="70" width="230" height="130" /><path d="M40 235H680M350 38V240" strokeDasharray="8 6" /></g>
          {[95,130,165,200].map((x) => <line key={x} x1={x} y1="82" x2={x} y2="188" stroke="currentColor" strokeOpacity=".45" />)}
          {[425,460,495,530,565,600].map((x) => <line key={x} x1={x} y1="82" x2={x} y2="188" stroke="currentColor" strokeOpacity=".45" />)}
          <path d="M35 235H335M385 235H685" stroke="#ef7138" strokeWidth="4" /><text x="360" y="255" textAnchor="middle">PASILLO / CIRCULACIÓN CONCEPTUAL</text>
        </>}
        {view === "elevation" && <>
          {[110,260,410,560].map((x) => <g key={x} stroke="currentColor" strokeWidth="3"><line x1={x} y1="220" x2={x} y2="52" /><line x1={x+55} y1="220" x2={x+55} y2="52" /></g>)}
          {[85,125,165,205].map((y) => <line key={y} x1="100" y1={y} x2="615" y2={y} stroke="#ef7138" strokeWidth="4" />)}
          <path d="M100 225H615" stroke="currentColor" strokeWidth="3" /><path d="M120 205L245 85M285 205L410 85M450 205L575 85" stroke="currentColor" strokeOpacity=".55" />
          <text x="360" y="250" textAnchor="middle">NIVELES · ARRIOSTRAMIENTO · APOYOS</text>
        </>}
        {view === "profile" && <>
          <path d="M120 220V70M120 220H600M600 220V90" stroke="currentColor" strokeWidth="3" fill="none" /><path d="M120 90H600M120 145H600" stroke="#ef7138" strokeWidth="4" /><path d="M140 200L270 105M300 200L430 105M460 200L570 105" stroke="currentColor" strokeOpacity=".55" /><path d="M120 235H600" stroke="currentColor" strokeOpacity=".45" strokeDasharray="8 6" /><text x="360" y="255" textAnchor="middle">PROFUNDIDAD · APOYO · HOLGURA OPERATIVA</text>
        </>}
        {view === "section" && <>
          <path d="M120 220V80H600V220M120 160H600" stroke="currentColor" strokeWidth="3" fill="none" /><path d="M180 220V80M240 220V80M480 220V80M540 220V80" stroke="#ef7138" strokeWidth="4" /><path d="M100 70H620M100 230H620" stroke="currentColor" strokeOpacity=".35" strokeDasharray="6 5" /><text x="360" y="252" textAnchor="middle">CORTE A–A · PERFIL · UNIÓN · APOYO</text>
        </>}
        {view === "detail" && <>
          <circle cx="245" cy="135" r="48" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M205 135H285M245 95V175M245 135L420 65M285 135L420 205" stroke="#ef7138" strokeWidth="4" fill="none" /><rect x="185" y="184" width="120" height="18" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M205 202V220M285 202V220" stroke="currentColor" strokeWidth="3" /><text x="470" y="70">CONECTOR / SEGURO</text><text x="470" y="135">PLACA BASE</text><text x="470" y="200">ANCLAJE · POR DEFINIR</text>
        </>}
        {view === "layout" && <>
          <rect x="70" y="62" width="580" height="165" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="85" y="78" width="125" height="55" fill="none" stroke="#ef7138" strokeWidth="3" /><rect x="85" y="150" width="125" height="55" fill="none" stroke="#ef7138" strokeWidth="3" /><rect x="500" y="78" width="135" height="55" fill="none" stroke="#ef7138" strokeWidth="3" /><rect x="500" y="150" width="135" height="55" fill="none" stroke="#ef7138" strokeWidth="3" /><path d="M230 105H470M230 178H470M350 55V235" stroke="currentColor" strokeOpacity=".5" strokeDasharray="8 6" /><text x="148" y="109" textAnchor="middle">RECEPCIÓN</text><text x="148" y="181" textAnchor="middle">EXPEDICIÓN</text><text x="568" y="109" textAnchor="middle">ALMACENAMIENTO</text><text x="568" y="181" textAnchor="middle">SERVICIOS</text><text x="350" y="252" textAnchor="middle">CIRCULACIÓN · LAYOUT CONCEPTUAL</text>
        </>}
        <g className="technical-dimensions"><path d="M90 42H630M90 38V48M630 38V48" /><text x="360" y="35" textAnchor="middle">L · LONGITUD MODULAR · POR DEFINIR</text><path d="M55 70V220M50 70H60M50 220H60" /><text x="42" y="150" textAnchor="middle" transform="rotate(-90 42 150)">H · NIVEL / ALTURA · POR DEFINIR</text><path d="M640 238H680M640 233V243M680 233V243" /><text x="660" y="258" textAnchor="middle">G · HOLGURA · P/D</text></g>
        <text x="28" y="34" className="technical-svg-label">{labels[view]} · {system.shortName.toUpperCase()}</text>
      </svg>
      <div className="technical-specs"><h3>Elementos a comprobar</h3><ul>{system.components.map((component) => <li key={component}>{component}</li>)}</ul><p>Las cotas, tolerancias, deformaciones y anclajes definitivos deben proceder de la documentación controlada de la instalación.</p><div className="drawing-meta"><span>ESCALA</span><strong>CONCEPTUAL · P/D</strong><span>PROYECCIÓN</span><strong>1.er DIEDRO · REFERENCIA</strong><span>DOCUMENTO</span><strong>GSA-{system.number} · REV. 00</strong></div><div className="title-block"><b>GSA · SISTEMAS DE ALMACENAJE</b><span>CAJETÍN CONCEPTUAL · NO PARA FABRICACIÓN</span></div></div>
    </div>
    <div className="technical-records"><div><h3>BOM conceptual</h3><p>Lista preliminar de elementos; cantidades y referencias quedan pendientes del proyecto.</p><table><thead><tr><th>Elemento</th><th>Cantidad</th><th>Referencia</th></tr></thead><tbody>{system.components.map((component) => <tr key={component}><td>{component}</td><td>P/D</td><td>Por definir</td></tr>)}</tbody></table></div><div><h3>Placa de características</h3><p>Campos que deben validarse antes de fabricación, montaje y puesta en servicio.</p><dl className="characteristic-plate"><dt>Sistema</dt><dd>{system.shortName}</dd><dt>Unidad de carga</dt><dd>Por definir</dd><dt>Niveles / altura</dt><dd>Por definir</dd><dt>Carga admisible</dt><dd>Por cálculo controlado</dd><dt>Proyecto / revisión</dt><dd>GSA-{system.number} · Rev. 00</dd><dt>Validación</dt><dd>Pendiente de documentación técnica</dd></dl></div></div>
  </section>;
}

export default function App() {
  const [activeId, setActiveId] = useState<StorageSystemId>("conventional");
  const [compactMode, setCompactMode] = useState<"drive-in" | "drive-through">("drive-through");
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<{ systemId: StorageSystemId; kind: ScenePartKind; meshId: string | null } | null>(null);
  const [hiddenPartIds, setHiddenPartIds] = useState<string[]>([]);
  const [explodedSystemId, setExplodedSystemId] = useState<StorageSystemId | null>(null);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [loadPlaqueSystemId, setLoadPlaqueSystemId] = useState<StorageSystemId | null>(null);
  const [simUnitWeight, setSimUnitWeight] = useState(900);
  const [simUnitsPerLevel, setSimUnitsPerLevel] = useState(3);
  const [simLevels, setSimLevels] = useState(3);
  const [simUnitType, setSimUnitType] = useState<LoadUnitType>("Europaleta 800×1200");
  const [reduced, setReduced] = useState(false);
  const [started, setStarted] = useState(false);
  const [technicalView, setTechnicalView] = useState<TechnicalView>("plant");
  const [technicalSystemId, setTechnicalSystemId] = useState<StorageSystemId>("conventional");
  const navRef = useRef<HTMLElement>(null);
  const detailCloseRef = useRef<HTMLButtonElement>(null);
  const detailOpenerRef = useRef<HTMLButtonElement | null>(null);
  const selectedSystemRef = useRef<StorageSystemId | null>(null);
  const pendingHotspotZoneRef = useRef<StorageSystemId | null>(null);
  const active = useMemo(() => storageSystems.find((s) => s.id === activeId)!, [activeId]);
  const technicalSystem = useMemo(() => storageSystems.find((s) => s.id === technicalSystemId)!, [technicalSystemId]);
  const hotspot = active.hotspots.find((h) => h.id === selected);
  const scenePart = selectedPart?.systemId === activeId ? getScenePart(activeId, selectedPart.kind) : undefined;
  const loadPlaqueSpec = loadPlaqueSystemId ? loadPlaqueSpecs[loadPlaqueSystemId] : undefined;
  const loadPlaqueSystem = loadPlaqueSystemId ? storageSystems.find((s) => s.id === loadPlaqueSystemId) : undefined;
  const loadSimulation = useMemo(
    () => (loadPlaqueSpec ? computeLoadSimulation(loadPlaqueSpec, simUnitWeight, simUnitsPerLevel, simLevels) : null),
    [loadPlaqueSpec, simUnitWeight, simUnitsPerLevel, simLevels],
  );
  const detailOpen = Boolean(hotspot || scenePart || loadPlaqueSpec);

  useEffect(() => {
    if (detailOpen) detailCloseRef.current?.focus({ preventScroll: true });
  }, [detailOpen]);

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
    const nav = navRef.current;
    const activeButton = nav?.querySelector<HTMLButtonElement>(`[data-zone="${activeId}"]`);
    if (!nav || !activeButton || nav.scrollWidth <= nav.clientWidth) return;

    // Desplaza únicamente la barra horizontal; scrollIntoView también puede mover la página.
    const navBounds = nav.getBoundingClientRect();
    const buttonBounds = activeButton.getBoundingClientRect();
    const targetLeft = nav.scrollLeft + buttonBounds.left - navBounds.left
      - (nav.clientWidth - buttonBounds.width) / 2;
    const maxLeft = nav.scrollWidth - nav.clientWidth;

    nav.scrollTo({
      left: Math.max(0, Math.min(targetLeft, maxLeft)),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [activeId, reduced]);

  const openDetail = (hotspotId: string, opener: HTMLButtonElement | null, systemId = activeId) => {
    setSelectedPart(null);
    setLoadPlaqueSystemId(null);
    selectedSystemRef.current = systemId;
    detailOpenerRef.current = opener;
    setSelected(hotspotId);
    // Si ya está abierto, no se repetirá el efecto de apertura.
    detailCloseRef.current?.focus({ preventScroll: true });
  };

  const openLoadPlaque = (systemId: StorageSystemId, opener: HTMLButtonElement | null = null) => {
    const spec = loadPlaqueSpecs[systemId];
    setSelected(null);
    setSelectedPart(null);
    setSimUnitWeight(spec.defaultUnitWeightKg);
    setSimUnitsPerLevel(spec.defaultUnitsPerLevel);
    setSimLevels(spec.defaultLevels);
    setSimUnitType(spec.unitType);
    setLoadPlaqueSystemId(systemId);
    selectedSystemRef.current = systemId;
    detailOpenerRef.current = opener;
    setActiveId(systemId);
    if (systemId !== activeId) scrollToZone(systemId);
    detailCloseRef.current?.focus({ preventScroll: true });
  };

  const closeDetail = () => {
    const opener = detailOpenerRef.current;
    const returnTarget = opener?.isConnected
      ? opener
      : navRef.current?.querySelector<HTMLButtonElement>(`[data-zone="${activeId}"]`);
    detailOpenerRef.current = null;
    selectedSystemRef.current = null;
    pendingHotspotZoneRef.current = null;
    returnTarget?.focus({ preventScroll: true });
    setSelected(null);
    setSelectedPart(null);
    setLoadPlaqueSystemId(null);
  };

  const scrollToZone = (id: StorageSystemId) => {
    const runway = document.getElementById("scroll-runway");
    if (!runway) return;
    const index = storageSystems.findIndex((system) => system.id === id);
    const count = storageSystems.length;
    const rect = runway.getBoundingClientRect();
    const runwayTop = rect.top + window.scrollY;
    // Iniciar el progreso cuando el runway llega al borde superior: zona 01 completa al comenzar.
    const start = runwayTop;
    const end = runwayTop + runway.offsetHeight - window.innerHeight;
    const progress = count > 1 ? index / (count - 1) : 0;
    window.scrollTo({ top: Math.max(0, start + (end - start) * progress), behavior: reduced ? "auto" : "smooth" });
  };

  const selectSceneHotspot = (systemId: StorageSystemId, hotspotId: string) => {
    setSelectedPart(null);
    setActiveId(systemId);
    pendingHotspotZoneRef.current = systemId === activeId ? null : systemId;
    openDetail(hotspotId, null, systemId);
    scrollToZone(systemId);
  };

  const selectScenePart = (systemId: StorageSystemId, kind: ScenePartKind, meshId: string | null) => {
    setSelected(null);
    setLoadPlaqueSystemId(null);
    setSelectedPart({ systemId, kind, meshId });
    selectedSystemRef.current = systemId;
    pendingHotspotZoneRef.current = systemId === activeId ? null : systemId;
    setActiveId(systemId);
    if (systemId !== activeId) scrollToZone(systemId);
  };

  const togglePartVisibility = (systemId: StorageSystemId, kind: ScenePartKind) => {
    const id = `${systemId}:${kind}`;
    setHiddenPartIds((current) => current.includes(id) ? current.filter((partId) => partId !== id) : [...current, id]);
  };

  const choose = (id: StorageSystemId) => {
    setSelected(null);
    setSelectedPart(null);
    setExplodedSystemId(null);
    selectedSystemRef.current = null;
    pendingHotspotZoneRef.current = null;
    setActiveId(id);
    scrollToZone(id);
  };

  const move = (delta: number) => {
    const i = storageSystems.findIndex((s) => s.id === activeId);
    choose(storageSystems[(i + delta + storageSystems.length) % storageSystems.length].id);
  };

  return (
    <main className={started ? "journey is-scrolling" : "journey"} id="visit-scroll">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="GSA Visita 3D inicio">
          <img className="brand-logo" src={`${import.meta.env.BASE_URL}logo-gsa.png`} alt="GSA · Gestión de sistemas de almacenaje" />
        </a>
        <button
          type="button"
          className="anim-toggle"
          aria-pressed={animationsEnabled}
          onClick={() => setAnimationsEnabled((prev) => !prev)}
          title={animationsEnabled ? "Pausar movimientos de equipos" : "Reanudar movimientos de equipos"}
        >
          {animationsEnabled ? <Pause size={13} /> : <Play size={13} />}
          <span>{animationsEnabled ? "MOVIMIENTOS: ON" : "MOVIMIENTOS: OFF"}</span>
        </button>
        <a className="technical-shortcut" href="#fichas-tecnicas">FICHAS TÉCNICAS</a>
        <div className="top-meta">SHOWROOM TÉCNICO · 3D</div>
      </header>

      <Suspense fallback={<div className="scene scene-loading" aria-label="Cargando showroom tridimensional"><div className="scene-hint">CARGANDO SHOWROOM · 3D</div></div>}>
        <WarehouseScene onZoneChange={(id) => {
          if (pendingHotspotZoneRef.current) {
            if (id === pendingHotspotZoneRef.current) pendingHotspotZoneRef.current = null;
          } else if (selectedSystemRef.current && selectedSystemRef.current !== id) {
            selectedSystemRef.current = null;
            setSelected(null);
            setSelectedPart(null);
            setLoadPlaqueSystemId(null);
          }
          setActiveId(id);
        }} onHotspotSelect={selectSceneHotspot} onPartSelect={selectScenePart} onLoadPlaqueSelect={(id) => openLoadPlaque(id)} selectedPart={selectedPart}
          hiddenPartIds={hiddenPartIds} exploded={explodedSystemId === activeId} focusHotspot={selected} reduced={reduced} animationsEnabled={animationsEnabled} compactMode={compactMode} />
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
        <p className="eyebrow">ZONA {active.number} / {String(storageSystems.length).padStart(2, "0")}</p>
        <h2>{active.name}</h2>
        <p>{active.summary}</p>
        {activeId === "compact" && <div className="hotspot-actions" aria-label="Variante de compactación">
          <button className="text-button" type="button" aria-pressed={compactMode === "drive-in"} onClick={() => setCompactMode("drive-in")}>DRIVE-IN · LIFO</button>
          <button className="text-button" type="button" aria-pressed={compactMode === "drive-through"} onClick={() => setCompactMode("drive-through")}>DRIVE-THROUGH · DOS FRENTES</button>
        </div>}
        <div className="hotspot-actions" aria-label="Componentes destacados del sistema">
          {active.hotspots.map((item, index) => <button className="text-button" key={item.id} type="button" onClick={(event) => openDetail(item.id, event.currentTarget)} aria-expanded={selected === item.id}>
            {index === 0 ? "EXPLORAR " : "VER "}{item.title.toUpperCase()} <ArrowUpRight size={15} />
          </button>)}
          <button className="text-button" type="button" onClick={() => selectScenePart(activeId, getSceneParts(activeId)[0].kind, null)}>
            DESPIECE INTERACTIVO <Move3D size={15} />
          </button>
          <button className="text-button" type="button" onClick={(event) => openLoadPlaque(activeId, event.currentTarget)}>
            CARTEL DE CARGA <ClipboardCheck size={15} />
          </button>
        </div>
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

      {(hotspot || scenePart) && (
        <aside
          className="detail-panel component-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="detail-title"
          onKeyDown={(event) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            event.preventDefault();
            event.stopPropagation();
            closeDetail();
          }}
        >
          <div className="panel-head">
            <span><Layers3 size={15} /> DESPIECE · {active.shortName.toUpperCase()}</span>
            <button ref={detailCloseRef} type="button" onClick={closeDetail} aria-label="Cerrar despiece"><X /></button>
          </div>
          {hotspot && <div className="hotspot-tabs" role="tablist" aria-label="Hotspots del sistema">
            {active.hotspots.map((item, index, items) => <button
              key={item.id}
              id={`component-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected === item.id}
              aria-controls="component-panel"
              tabIndex={selected === item.id ? 0 : -1}
              className={selected === item.id ? "active" : ""}
              onClick={() => setSelected(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index, items.length, (next) => setSelected(items[next].id))}
            >{item.title}</button>)}
          </div>}
          <div className="scene-part-list" aria-label="Componentes visibles en el modelo">
            {getSceneParts(activeId).map((part) => {
              const hidden = hiddenPartIds.includes(`${activeId}:${part.kind}`);
              return <div className="scene-part-row" key={part.kind}>
                <button type="button" className={selectedPart?.kind === part.kind ? "active" : ""}
                  aria-pressed={selectedPart?.kind === part.kind}
                  onClick={() => selectScenePart(activeId, part.kind, null)}>{part.title}</button>
                <button type="button" className="scene-part-visibility" aria-label={`${hidden ? "Mostrar" : "Ocultar"} ${part.title}`}
                  aria-pressed={!hidden} onClick={() => togglePartVisibility(activeId, part.kind)}>
                  {hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>;
            })}
          </div>
          <button className="scene-explode-button" type="button" aria-pressed={explodedSystemId === activeId}
            onClick={() => setExplodedSystemId(explodedSystemId === activeId ? null : activeId)}>
            <Move3D size={15} /> {explodedSystemId === activeId ? "RECOMPONER SISTEMA" : "VISTA EXPLOSIONADA"}
          </button>
          <div id="component-panel" role="tabpanel" aria-labelledby={hotspot ? `component-tab-${hotspot.id}` : undefined} tabIndex={0}>
            <h3 id="detail-title">{hotspot?.title ?? scenePart?.title ?? active.name}</h3>
            <p>{hotspot?.text ?? scenePart?.text ?? "Selecciona un componente del modelo 3D."}</p>
            <hr />
            <p className="small-note">Despiece conceptual. La geometría no sustituye planos, cálculo ni documentación controlada de la instalación.</p>
          </div>
        </aside>
      )}

      {loadPlaqueSpec && loadPlaqueSystem && loadSimulation && (
        <aside
          className="detail-panel load-plaque-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="load-plaque-title"
          onKeyDown={(event) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            event.preventDefault();
            event.stopPropagation();
            closeDetail();
          }}
        >
          <div className="panel-head">
            <span><ClipboardCheck size={15} /> CARTEL DE CARGA · {loadPlaqueSpec.code}</span>
            <button ref={detailCloseRef} type="button" onClick={closeDetail} aria-label="Cerrar cartel de carga"><X /></button>
          </div>

          <div className="plaque-preview" aria-label="Vista previa de placa de características">
            <div className="plaque-preview-head">
              <strong>GSA · PLACA DE CARGA</strong>
              <span>{loadPlaqueSpec.normRef}</span>
            </div>
            <h3 id="load-plaque-title">{loadPlaqueSystem.shortName.toUpperCase()}</h3>
            <div className="plaque-grid">
              <div><small>CARGA MÁX. NIVEL</small><strong>{loadPlaqueSpec.maxLevelLoadKg} kg</strong></div>
              <div><small>CARGA MÁX. MÓDULO</small><strong>{loadPlaqueSpec.maxBayLoadKg} kg</strong></div>
              <div><small>SIMULADO / NIVEL</small><strong>{loadSimulation.levelLoadKg} kg</strong></div>
              <div><small>SIMULADO / MÓDULO</small><strong>{loadSimulation.bayLoadKg} kg</strong></div>
            </div>
          </div>

          <div className={`load-status load-status-${loadSimulation.status}`}>
            <span>{loadSimulation.statusLabel}</span>
            <strong>{Math.max(loadSimulation.levelUtilizationPct, loadSimulation.bayUtilizationPct)}%</strong>
          </div>

          <div className="load-meters">
            <div className="load-meter">
              <div className="load-meter-label"><span>Uso por nivel</span><span>{loadSimulation.levelUtilizationPct}%</span></div>
              <div className="load-meter-track"><div className={`load-meter-fill status-${loadSimulation.status}`} style={{ width: `${Math.min(loadSimulation.levelUtilizationPct, 100)}%` }} /></div>
            </div>
            <div className="load-meter">
              <div className="load-meter-label"><span>Uso por módulo</span><span>{loadSimulation.bayUtilizationPct}%</span></div>
              <div className="load-meter-track"><div className={`load-meter-fill status-${loadSimulation.status}`} style={{ width: `${Math.min(loadSimulation.bayUtilizationPct, 100)}%` }} /></div>
            </div>
          </div>

          <div className="plaque-controls">
            <label>
              <span>Unidad de carga</span>
              <select value={simUnitType} onChange={(e) => setSimUnitType(e.target.value as LoadUnitType)}>
                <option value="Europaleta 800×1200">Europaleta 800×1200</option>
                <option value="Paleta 1000×1200">Paleta 1000×1200</option>
                <option value="Cubeta / Caja">Cubeta / Caja</option>
                <option value="Carga larga">Carga larga</option>
              </select>
            </label>
            <label>
              <span>Peso por unidad: <strong>{simUnitWeight} kg</strong></span>
              <input type="range" min={10} max={loadPlaqueSpec.maxUnitWeightKg} step={10} value={simUnitWeight}
                onChange={(e) => setSimUnitWeight(Number(e.target.value))} />
            </label>
            <label>
              <span>Unidades por nivel: <strong>{simUnitsPerLevel}</strong></span>
              <input type="range" min={1} max={loadPlaqueSpec.maxUnitsPerLevel} step={1} value={simUnitsPerLevel}
                onChange={(e) => setSimUnitsPerLevel(Number(e.target.value))} />
            </label>
            <label>
              <span>Niveles cargados: <strong>{simLevels}</strong></span>
              <input type="range" min={1} max={loadPlaqueSpec.maxLevels} step={1} value={simLevels}
                onChange={(e) => setSimLevels(Number(e.target.value))} />
            </label>
          </div>

          <button type="button" className="scene-explode-button" onClick={() => openLoadPlaque(loadPlaqueSystem.id)}>
            <RotateCcw size={14} /> RESTABLECER VALORES GSA
          </button>
          <p className="small-note">{loadPlaqueSpec.safetyNote} Simulación orientativa; no sustituye cálculo estructural.</p>
        </aside>
      )}

      <div className="scroll-runway" id="scroll-runway" aria-hidden="true">{storageSystems.map((s) => <div key={s.id} />)}</div>

      <section className="info-section">
        <div>
          <p className="eyebrow">CÓMO FUNCIONA</p>
          <h2>{technicalSystem.shortName}</h2>
          <p>{technicalSystem.operation}</p>
        </div>
        <div>
          <h3>Aplicaciones habituales</h3>
          <ul>{technicalSystem.applications.map((x) => <li key={x}>{x}</li>)}</ul>
          <h3>Componentes principales</h3>
          <ul>{technicalSystem.components.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="consideration"><MapPin /><p>{technicalSystem.considerations}</p></div>
        <div className="technical-reading">
          <div>
            <p className="eyebrow">LECTURA DEL MODELO</p>
            <h3>Una misma instalación, seis vistas documentales</h3>
          </div>
          <div className="view-grid">
            {technicalViews.map(([title, text]) => <div key={title}><strong>{title}</strong><span>{text}</span></div>)}
          </div>
          <p className="reference-note">Referencias orientativas del manual: UNE-EN 15878 · EN 15512 · EN 15620 · EN 15635. Este showroom no sustituye planos, cálculo ni documentación controlada del proyecto.</p>
        </div>
      </section>

      <TechnicalLayer system={technicalSystem} systems={storageSystems} view={technicalView} onViewChange={setTechnicalView} onSystemChange={setTechnicalSystemId} />

      <footer><span>GSA · GESTIÓN DE SISTEMAS DE ALMACENAJE</span><span>GEOMETRÍA ILUSTRATIVA · NO ES UN PROYECTO TÉCNICO</span></footer>
    </main>
  );
}
