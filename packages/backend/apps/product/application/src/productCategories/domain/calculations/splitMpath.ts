const MPATH_SEPARATOR: string = '.';

export function splitMpath(mpath: string): string[] {
  return mpath.split(MPATH_SEPARATOR);
}
