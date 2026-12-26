import type { StorageSystemId } from "./storageSystems";

export type LoadUnitType = "Europaleta 800×1200" | "Paleta 1000×1200" | "Cubeta / Caja" | "Carga larga";

export type LoadPlaqueSpec = {
  systemId: StorageSystemId;
  code: string;
  unitType: LoadUnitType;
  defaultUnitWeightKg: number;
  maxUnitWeightKg: number;
  defaultUnitsPerLevel: number;
  maxUnitsPerLevel: number;
  defaultLevels: number;
  maxLevels: number;
  maxLevelLoadKg: number;
  maxBayLoadKg: number;
  beamClearanceMm: number;
  normRef: string;
  safetyNote: string;
};

export const loadPlaqueSpecs: Record<StorageSystemId, LoadPlaqueSpec> = {
  conventional: {
    systemId: "conventional",
    code: "GSA-APR-01",
    unitType: "Europaleta 800×1200",
    defaultUnitWeightKg: 900,
    maxUnitWeightKg: 1500,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 4,
    defaultLevels: 3,
    maxLevels: 6,
    maxLevelLoadKg: 3000,
    maxBayLoadKg: 10500,
    beamClearanceMm: 1450,
    normRef: "EN 15512 · EN 15635",
    safetyNote: "No superar la carga máxima por pareja de largueros ni golpear puntales con carretilla.",
  },
  compact: {
    systemId: "compact",
    code: "GSA-CMP-02",
    unitType: "Europaleta 800×1200",
    defaultUnitWeightKg: 1000,
    maxUnitWeightKg: 1400,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 4,
    defaultLevels: 3,
    maxLevels: 5,
    maxLevelLoadKg: 3300,
    maxBayLoadKg: 11500,
    beamClearanceMm: 1550,
    normRef: "EN 15512 · EN 15620",
    safetyNote: "Respetar centrado sobre carriles de apoyo y secuencia de carga/descarga de la calle.",
  },
  cantilever: {
    systemId: "cantilever",
    code: "GSA-CNT-03",
    unitType: "Carga larga",
    defaultUnitWeightKg: 650,
    maxUnitWeightKg: 1200,
    defaultUnitsPerLevel: 2,
    maxUnitsPerLevel: 3,
    defaultLevels: 3,
    maxLevels: 5,
    maxLevelLoadKg: 1800,
    maxBayLoadKg: 6500,
    beamClearanceMm: 1250,
    normRef: "FEM 10.2.09 · EN 15635",
    safetyNote: "Distribuir la carga uniformemente entre brazos evitando impactos en puntas en voladizo.",
  },
  dynamic: {
    systemId: "dynamic",
    code: "GSA-FIFO-04",
    unitType: "Europaleta 800×1200",
    defaultUnitWeightKg: 850,
    maxUnitWeightKg: 1250,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 4,
    defaultLevels: 3,
    maxLevels: 5,
    maxLevelLoadKg: 3000,
    maxBayLoadKg: 10000,
    beamClearanceMm: 1600,
    normRef: "EN 15512 · EN 15635",
    safetyNote: "Cargar únicamente por el frente alto; verificar estado de rodillos de freno y separador.",
  },
  mobile: {
    systemId: "mobile",
    code: "GSA-MOV-05",
    unitType: "Europaleta 800×1200",
    defaultUnitWeightKg: 950,
    maxUnitWeightKg: 1400,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 4,
    defaultLevels: 4,
    maxLevels: 6,
    maxLevelLoadKg: 3200,
    maxBayLoadKg: 13500,
    beamClearanceMm: 1450,
    normRef: "EN 15095 · EN 15635",
    safetyNote: "Comprobar despeje de calle activa y barreras fotoeléctricas antes de accionar el bloque.",
  },
  shuttle: {
    systemId: "shuttle",
    code: "GSA-SHT-06",
    unitType: "Paleta 1000×1200",
    defaultUnitWeightKg: 1050,
    maxUnitWeightKg: 1500,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 4,
    defaultLevels: 4,
    maxLevels: 6,
    maxLevelLoadKg: 3600,
    maxBayLoadKg: 15000,
    beamClearanceMm: 1550,
    normRef: "EN 15512 · Directiva Máquinas",
    safetyNote: "Verificar nivel de batería y centrado del carro satélite antes de introducirlo en el canal.",
  },
  mezzanine: {
    systemId: "mezzanine",
    code: "GSA-ENT-07",
    unitType: "Europaleta 800×1200",
    defaultUnitWeightKg: 500,
    maxUnitWeightKg: 1000,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 5,
    defaultLevels: 2,
    maxLevels: 3,
    maxLevelLoadKg: 2500,
    maxBayLoadKg: 6000,
    beamClearanceMm: 3000,
    normRef: "Eurocódigo 3 · EN 15635",
    safetyNote: "Sobrecarga de uso repartida en forjado (kg/m²); mantener cerrada la puerta basculante.",
  },
  picking: {
    systemId: "picking",
    code: "GSA-PCK-08",
    unitType: "Cubeta / Caja",
    defaultUnitWeightKg: 45,
    maxUnitWeightKg: 120,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 5,
    defaultLevels: 5,
    maxLevels: 7,
    maxLevelLoadKg: 300,
    maxBayLoadKg: 1600,
    beamClearanceMm: 550,
    normRef: "EN 15635 · UNE-EN 15878",
    safetyNote: "Carga manual distribuida; ubicar referencias pesadas en niveles ergonómicos medios.",
  },
  miniload: {
    systemId: "miniload",
    code: "GSA-MNL-09",
    unitType: "Cubeta / Caja",
    defaultUnitWeightKg: 35,
    maxUnitWeightKg: 80,
    defaultUnitsPerLevel: 4,
    maxUnitsPerLevel: 6,
    defaultLevels: 6,
    maxLevels: 10,
    maxLevelLoadKg: 240,
    maxBayLoadKg: 2200,
    beamClearanceMm: 500,
    normRef: "EN 528 · EN 15620",
    safetyNote: "Prohibido el acceso al pasillo con el transelevador en ciclo automático.",
  },
  automated: {
    systemId: "automated",
    code: "GSA-ASRS-10",
    unitType: "Europaleta 800×1200",
    defaultUnitWeightKg: 1000,
    maxUnitWeightKg: 1500,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 4,
    defaultLevels: 5,
    maxLevels: 8,
    maxLevelLoadKg: 3300,
    maxBayLoadKg: 17500,
    beamClearanceMm: 1450,
    normRef: "EN 528 · EN 15620",
    safetyNote: "Control de gálibo obligatorio en cabecera antes de entrada del transelevador.",
  },
  autoportant: {
    systemId: "autoportant",
    code: "GSA-AUT-11",
    unitType: "Europaleta 800×1200",
    defaultUnitWeightKg: 1100,
    maxUnitWeightKg: 1500,
    defaultUnitsPerLevel: 3,
    maxUnitsPerLevel: 4,
    defaultLevels: 5,
    maxLevels: 8,
    maxLevelLoadKg: 3600,
    maxBayLoadKg: 19000,
    beamClearanceMm: 1450,
    normRef: "EN 15512 · Eurocódigo 1",
    safetyNote: "La estructura soporta cubierta y cerramientos: cualquier modificación requiere recalcular.",
  },
};

export type LoadSimulationResult = {
  levelLoadKg: number;
  bayLoadKg: number;
  levelUtilizationPct: number;
  bayUtilizationPct: number;
  status: "ok" | "warning" | "overload";
  statusLabel: string;
};

export function computeLoadSimulation(
  spec: LoadPlaqueSpec,
  unitWeightKg: number,
  unitsPerLevel: number,
  levels: number,
): LoadSimulationResult {
  const levelLoadKg = Math.round(unitWeightKg * unitsPerLevel);
  const bayLoadKg = Math.round(levelLoadKg * levels);
  const levelUtilizationPct = Math.round((levelLoadKg / spec.maxLevelLoadKg) * 100);
  const bayUtilizationPct = Math.round((bayLoadKg / spec.maxBayLoadKg) * 100);
  const peakPct = Math.max(levelUtilizationPct, bayUtilizationPct);

  if (peakPct > 100) {
    return {
      levelLoadKg,
      bayLoadKg,
      levelUtilizationPct,
      bayUtilizationPct,
      status: "overload",
      statusLabel: "SOBRECARGA · REVISAR DISEÑO",
    };
  }
  if (peakPct >= 85) {
    return {
      levelLoadKg,
      bayLoadKg,
      levelUtilizationPct,
      bayUtilizationPct,
      status: "warning",
      statusLabel: "PRÓXIMO AL LÍMITE ADMISIBLE",
    };
  }
  return {
    levelLoadKg,
    bayLoadKg,
    levelUtilizationPct,
    bayUtilizationPct,
    status: "ok",
    statusLabel: "CARGA DENTRO DE PARÁMETROS",
  };
}
