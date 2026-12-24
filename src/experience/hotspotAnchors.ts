import type { StorageSystemId } from "../data/storageSystems";

export type HotspotPosition = readonly [number, number, number];

export const hotspotAnchors: Record<StorageSystemId, Record<string, HotspotPosition>> = {
  conventional: { upright: [-3.15, 2.8, -4], beam: [0, 3.35, 0] },
  compact: { lane: [0, 2.45, 0], rail: [0, 2.45, -.48] },
  cantilever: { arm: [-1, 2.25, 0], base: [-1, .25, 0] },
  dynamic: { rollers: [0, 2, 0], brake: [0, 2, -2.05] },
  mobile: { rail: [-1, .08, .62], aisle: [0, 1.05, 0] },
  shuttle: { shuttle: [0, 1.15, 0], channel: [0, 2.45, 1.35] },
  mezzanine: { column: [-3.2, 2, -1.8], deck: [0, 4.22, 0] },
  picking: { shelf: [0, 2.45, 0], bin: [0, 2.83, -.62] },
  miniload: { crane: [0, 3.65, 0], station: [0, .72, 4.2] },
  automated: { crane: [0, 4, 0], transfer: [0, .55, 3.8] },
  autoportant: { envelope: [0, 9.25, 0], foundation: [0, .05, 0] },
};
