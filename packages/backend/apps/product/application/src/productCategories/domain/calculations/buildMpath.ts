const MPATH_SEPARATOR: string = '.';

export function buildMpath(
  parentMpath: string | undefined,
  id: string,
): string {
  const normalizedId: string = id.toLowerCase();

  return parentMpath === undefined
    ? normalizedId
    : `${parentMpath}${MPATH_SEPARATOR}${normalizedId}`;
}
