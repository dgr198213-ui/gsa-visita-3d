import { describe, expect, it } from "vitest";
import { storageSystems } from "./storageSystems";
import { computeLoadSimulation, loadPlaqueSpecs } from "./loadPlaques";

describe("carteles de carga y simulación", () => {
  it("define una especificación conceptual para cada uno de los 11 sistemas", () => {
    for (const system of storageSystems) {
      const spec = loadPlaqueSpecs[system.id];
      expect(spec).toBeDefined();
      expect(spec.maxLevelLoadKg).toBeGreaterThan(0);
      expect(spec.maxBayLoadKg).toBeGreaterThanOrEqual(spec.maxLevelLoadKg);
    }
  });

  it("clasifica correctamente carga óptima, próxima al límite y sobrecarga", () => {
    const spec = loadPlaqueSpecs.conventional;
    expect(computeLoadSimulation(spec, 600, 2, 3).status).toBe("ok");
    expect(computeLoadSimulation(spec, 900, 3, 3).status).toBe("warning");
    expect(computeLoadSimulation(spec, 1200, 3, 4).status).toBe("overload");
  });
});
