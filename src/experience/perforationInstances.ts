export type PerforationTransform = readonly [number, number, number, number, number, number];

/** Devuelve transformaciones locales para las perforaciones ilustrativas de un puntal. */
export function createUprightPerforations(x: number, z: number, height: number): PerforationTransform[] {
  const transforms: PerforationTransform[] = [];
  for (let y = 0.22; y < height - 0.15; y += 0.1) {
    transforms.push([x, y, z + 0.039, 0.035, 0.025, 0.008]);
  }
  return transforms;
}
