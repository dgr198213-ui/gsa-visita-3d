/**
 * Parámetros de representación 3D de la entreplanta.
 * Coordenadas internas ilustrativas, no dimensiones de fabricación ni validación.
 * El manual GSA indica barandilla de 1000 mm y rodapié de 150 mm como
 * elementos a representar; no se interpreta aquí como comprobación normativa.
 */
export const mezzanineLayout = {
  deckY: 4.12,
  guardrailHeight: 1.0,
  toeBoardHeight: 0.15,
  stair: {
    stepCount: 16,
    riser: 0.24,
    tread: 0.31,
    width: 1.35,
    centerX: -1.75,
    startY: 0.28,
    startZ: 5.8,
    topZ: 0.84,
  },
  stairOpening: {
    minX: -2.65,
    maxX: -0.85,
    minZ: 0.65,
    maxZ: 1.85,
  },
  transferOpening: {
    minX: 1.45,
    maxX: 2.95,
    minZ: -1.65,
    maxZ: -0.35,
  },
} as const;

export const mezzanineStairRise =
  mezzanineLayout.stair.stepCount * mezzanineLayout.stair.riser;
export const mezzanineStairRun =
  mezzanineLayout.stair.stepCount * mezzanineLayout.stair.tread;
export const mezzanineStairPitchDegrees =
  Math.atan(mezzanineStairRise / mezzanineStairRun) * (180 / Math.PI);
