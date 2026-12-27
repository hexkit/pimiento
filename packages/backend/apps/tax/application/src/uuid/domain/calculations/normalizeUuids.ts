export function normalizeUuids(ids: readonly string[]): string[] {
  return [...new Set(ids.map((id: string): string => id.toLowerCase()))];
}
