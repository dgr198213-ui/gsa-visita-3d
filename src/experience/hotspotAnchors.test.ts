import { describe, expect, it } from "vitest";
import { storageSystems } from "../data/storageSystems";
import { hotspotAnchors } from "./hotspotAnchors";

describe("anclajes de hotspots 3D", () => {
  it("define anclajes para los once sistemas del recorrido", () => {
    expect(Object.keys(hotspotAnchors).sort()).toEqual(storageSystems.map((s) => s.id).sort());
  });
  it("cada hotspot del catálogo tiene exactamente un anclaje", () => {
    for (const system of storageSystems) {
      expect(Object.keys(hotspotAnchors[system.id]).sort()).toEqual(system.hotspots.map((h) => h.id).sort());
    }
  });
  it("usa coordenadas tridimensionales finitas", () => {
    for (const anchors of Object.values(hotspotAnchors)) {
      for (const point of Object.values(anchors)) {
        expect(point).toHaveLength(3);
        expect(point.every(Number.isFinite)).toBe(true);
      }
    }
  });
});
