import { describe, expect, it } from "vitest";
import { createUprightPerforations } from "./perforationInstances";

describe("perforaciones instanciables de puntal", () => {
  it("mantiene la posición y escala de la perforación ilustrativa original", () => {
    const transforms = createUprightPerforations(2, -1, 1);
    expect(transforms[0]).toEqual([2, 0.22, -0.961, 0.035, 0.025, 0.008]);
  });
  it("genera una secuencia vertical dentro de la altura del puntal", () => {
    const height = 6.1;
    const transforms = createUprightPerforations(0, 0, height);
    expect(transforms.length).toBeGreaterThan(50);
    expect(transforms.every((t) => t[1] >= 0.22 && t[1] < height - 0.15)).toBe(true);
    expect(transforms.every((t, i) => i === 0 || t[1] > transforms[i - 1][1])).toBe(true);
  });
  it("no genera perforaciones para alturas no utilizables", () => {
    expect(createUprightPerforations(0, 0, 0.2)).toHaveLength(0);
  });
});
