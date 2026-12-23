export function buildStoreSectionHref(
  storeId: string,
  segment: string | undefined,
): string {
  const storePath: string = `/admin/stores/${encodeURIComponent(storeId)}`;

  return segment === undefined ? storePath : `${storePath}/${segment}`;
}
