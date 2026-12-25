export function zoneIndexFromProgress(progress: number, zoneCount: number): number {
  if (!Number.isFinite(progress) || zoneCount <= 1) return 0;
  const normalized = Math.min(1, Math.max(0, progress));
  return Math.min(zoneCount - 1, Math.max(0, Math.round(normalized * (zoneCount - 1))));
}
