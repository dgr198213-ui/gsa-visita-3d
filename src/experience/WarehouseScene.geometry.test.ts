import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { storageSystems } from "../data/storageSystems";
import { createStorageSystemModel } from "./WarehouseScene";

function meshCount(group: THREE.Group | undefined) {
  let count = 0;
  group?.traverse(object => {
    if (object instanceof THREE.Mesh) count += 1;
  });
  return count;
}

describe("geometría de los sistemas de almacenaje", () => {
  it("genera piezas estructurales y propias en todas las tecnologías", () => {
    for (const system of storageSystems) {
      const { parts } = createStorageSystemModel(system.id);
      expect(meshCount(parts.get("structure")), system.id).toBeGreaterThan(0);
      expect(meshCount(parts.get("primary")), system.id).toBeGreaterThan(0);
    }
  });

  it("incluye conectores, anclajes y protecciones en la estantería APR", () => {
    const { parts } = createStorageSystemModel("conventional");
    expect(meshCount(parts.get("hardware"))).toBeGreaterThan(0);
    expect(meshCount(parts.get("safety"))).toBeGreaterThan(0);
  });

  it("distingue el cantilever de los sistemas con canales de paletas", () => {
    const cantilever = createStorageSystemModel("cantilever");
    const dynamic = createStorageSystemModel("dynamic");
    const primaryBounds = new THREE.Box3().setFromObject(cantilever.parts.get("primary")!);

    expect(primaryBounds.getSize(new THREE.Vector3()).z).toBeGreaterThan(2);
    expect(meshCount(dynamic.parts.get("rolling"))).toBeGreaterThan(100);
  });

  it("conserva componentes móviles propios de bases móviles y shuttle", () => {
    const mobile = createStorageSystemModel("mobile");
    const shuttle = createStorageSystemModel("shuttle");

    expect(meshCount(mobile.parts.get("rolling"))).toBeGreaterThan(20);
    expect(meshCount(shuttle.parts.get("rolling"))).toBeGreaterThan(4);
  });
});
