import { describe, expect, it } from "vitest"; import { storageSystems } from "./storageSystems";
describe("catálogo GSA", () => {
 it("contiene las once familias del recorrido en orden y con identificadores únicos", () => { expect(storageSystems.map(s=>s.id)).toEqual(["conventional","compact","cantilever","dynamic","mobile","shuttle","mezzanine","picking","miniload","automated","autoportant"]); expect(new Set(storageSystems.map(s=>s.id)).size).toBe(11); });
 it("define descripciones y hotspots visibles para cada familia", () => { for (const system of storageSystems) { expect(system.summary.trim().length).toBeGreaterThan(20); expect(system.operation.trim().length).toBeGreaterThan(30); expect(system.hotspots.length).toBeGreaterThan(0); expect(system.components.length).toBeGreaterThan(1); } });
 it("mantiene separada la dinámica FIFO del push-back LIFO", () => { const dynamic=storageSystems.find(s=>s.id==="dynamic")!; expect(dynamic.name).toContain("FIFO"); expect(dynamic.operation.toLowerCase()).not.toContain("push-back"); expect(dynamic.components.join(" ").toLowerCase()).toContain("frenos"); });
 it("no presenta capacidades de carga ni certificaciones como datos validados", () => { const copy=JSON.stringify(storageSystems).toLowerCase(); expect(copy).not.toMatch(/\b\d+\s*(kg|kn|toneladas?)\b/); expect(copy).not.toMatch(/cumple (con )?une-en|certificado por gsa/); });
});
