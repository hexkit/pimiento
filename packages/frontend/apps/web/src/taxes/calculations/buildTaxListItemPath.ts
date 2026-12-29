export function buildTaxListItemPath(
  listName: string,
  key: number | string,
): string {
  return `${listName}.${String(key)}`;
}
