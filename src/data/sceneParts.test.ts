import { describe, expect, it } from "vitest";
import { storageSystems } from "./storageSystems";
import { getSceneParts, systemPalettes, type ScenePartKind } from "./sceneParts";

describe("despiece conceptual por tecnología", () => {
  it("define piezas con nombre y función para cada sistema", () => {
    for (const system of storageSystems) {
      const parts = getSceneParts(system.id);
      expect(parts.length).toBeGreaterThanOrEqual(4);
      expect(new Set(parts.map((part) => part.kind)).size).toBe(parts.length);
      expect(parts.every((part) => part.title.trim() && part.text.trim())).toBe(true);
    }
  });

  it("diferencia componentes propios de dinámica y cantilever", () => {
    const dynamic = getSceneParts("dynamic").map((part) => part.kind);
    const cantilever = getSceneParts("cantilever").map((part) => part.kind);
    expect(dynamic).toContain("rolling" satisfies ScenePartKind);
    expect(cantilever).toContain("primary" satisfies ScenePartKind);
    expect(getSceneParts("dynamic").find((part) => part.kind === "primary")?.title).toContain("FIFO");
    expect(getSceneParts("cantilever").find((part) => part.kind === "primary")?.title).toContain("Brazos");
  });

  it("asigna una paleta distintiva a cada tecnología", () => {
    expect(Object.keys(systemPalettes).sort()).toEqual(storageSystems.map((system) => system.id).sort());
    expect(new Set(Object.values(systemPalettes).map((palette) => palette.structure)).size).toBe(storageSystems.length);
    expect(new Set(Object.values(systemPalettes).map((palette) => palette.primary)).size).toBe(storageSystems.length);
  });
});
