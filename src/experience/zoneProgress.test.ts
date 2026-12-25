import { describe, expect, it } from "vitest";
import { zoneIndexFromProgress } from "./zoneProgress";

describe("zoneIndexFromProgress", () => {
  it("maps both ends of the route to the first and last zones", () => {
    expect(zoneIndexFromProgress(0, 11)).toBe(0);
    expect(zoneIndexFromProgress(1, 11)).toBe(10);
  });

  it("maps intermediate progress across all eleven zones", () => {
    expect(zoneIndexFromProgress(0.5, 11)).toBe(5);
    expect(zoneIndexFromProgress(0.9, 11)).toBe(9);
  });

  it("clamps progress and handles invalid counts", () => {
    expect(zoneIndexFromProgress(-1, 11)).toBe(0);
    expect(zoneIndexFromProgress(2, 11)).toBe(10);
    expect(zoneIndexFromProgress(0.5, 1)).toBe(0);
    expect(zoneIndexFromProgress(Number.NaN, 11)).toBe(0);
  });
});
