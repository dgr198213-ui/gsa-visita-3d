import { describe, expect, it } from "vitest";
import {
  mezzanineLayout,
  mezzanineStairPitchDegrees,
  mezzanineStairRise,
  mezzanineStairRun,
} from "./mezzanineLayout";

describe("mezzanine illustration layout", () => {
  it("uses the guardrail and toe-board references stated in the GSA drawing manual", () => {
    expect(mezzanineLayout.guardrailHeight).toBe(1);
    expect(mezzanineLayout.toeBoardHeight).toBe(0.15);
  });

  it("keeps a complete, evenly stepped stair flight with a readable slope", () => {
    expect(mezzanineStairRise).toBeCloseTo(3.84, 5);
    expect(mezzanineStairRun).toBeCloseTo(4.96, 5);
    expect(mezzanineLayout.stair.startY + mezzanineStairRise).toBeCloseTo(mezzanineLayout.deckY, 5);
    expect(mezzanineLayout.stair.startZ - mezzanineStairRun).toBeCloseTo(mezzanineLayout.stair.topZ, 5);
    expect(mezzanineStairPitchDegrees).toBeGreaterThan(30);
    expect(mezzanineStairPitchDegrees).toBeLessThan(45);
  });

  it("keeps the stair opening wider than the flight and separates transfer from access", () => {
    const stair = mezzanineLayout.stair;
    const stairOpening = mezzanineLayout.stairOpening;
    const transfer = mezzanineLayout.transferOpening;
    expect(stairOpening.maxX - stairOpening.minX).toBeGreaterThan(stair.width);
    expect(stairOpening.minX).toBeLessThan(stair.centerX);
    expect(stairOpening.maxX).toBeGreaterThan(stair.centerX);
    expect(transfer.minX).toBeGreaterThan(stairOpening.maxX);
  });
});
