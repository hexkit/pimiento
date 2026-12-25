const MPATH_SEPARATOR: string = '.';

export function isInMpath(mpath: string, id: string): boolean {
  return mpath.split(MPATH_SEPARATOR).includes(id.toLowerCase());
}
