import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { preserveViewAcrossZones } from "./sceneCameraNavigation";

describe("transiciones de cámara entre sistemas", () => {
  it("conserva distancia y orientación trasladando cámara y objetivo juntos", () => {
    const position = new THREE.Vector3(4, 8, 12);
    const target = new THREE.Vector3(1, 2, 3);
    const previousCenter = new THREE.Vector3(0, 1, 2);
    const nextCenter = new THREE.Vector3(10, 1, -6);

    const result = preserveViewAcrossZones(position, target, previousCenter, nextCenter);
    const previousDirection = position.clone().sub(target).normalize();
    const nextDirection = result.cameraPosition.clone().sub(result.target).normalize();

    expect(result.cameraPosition.distanceTo(result.target)).toBeCloseTo(position.distanceTo(target));
    expect(nextDirection.dot(previousDirection)).toBeCloseTo(1);
    expect(result.target.clone().sub(target)).toEqual(nextCenter.clone().sub(previousCenter));
  });
});
