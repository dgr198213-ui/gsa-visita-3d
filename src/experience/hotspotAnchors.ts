import type { StorageSystemId } from "../data/storageSystems";

export type HotspotPosition = readonly [number, number, number];

export const hotspotAnchors: Record<StorageSystemId, Record<string, HotspotPosition>> = {
  conventional: { upright: [-4.05, 2.8, 1.2], beam: [0, 2.95, 1.2] },
  compact: { lane: [.725, 2.3, 2.5], rail: [.355, 3.1, 2.5] },
  cantilever: { arm: [2.25, 2.55, 1.3], base: [2.25, .2, 1.3] },
  dynamic: { rollers: [1.45, 3.95, -2.4], brake: [1.45, 3.95, 1.92] },
  mobile: { rail: [-.6, .08, 2.7], aisle: [-.6, 1.3, .8] },
  shuttle: { shuttle: [0, 3.55, 3.15], channel: [1.82, 2.0, 3.4] },
  mezzanine: { column: [3.6, 1.4, 2.2], deck: [-.4, 3.6, 2.2] },
  picking: { shelf: [3.0, 2.0, .5], bin: [.9, 1.05, .5] },
  miniload: { crane: [0, 3.6, .94], station: [0, 1.15, 4.2] },
  automated: { crane: [0, 5.2, 2.1], transfer: [0, 1.0, 5.2] },
  autoportant: { envelope: [4.3, 5.25, 2.8], foundation: [4.3, 0, 3.2] },
};
