export function countDistinctIds(ids: readonly string[]): number {
  return new Set(ids.map((id: string): string => id.toLowerCase())).size;
}
