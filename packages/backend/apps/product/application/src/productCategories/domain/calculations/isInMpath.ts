import { splitMpath } from './splitMpath.js';

export function isInMpath(mpath: string, id: string): boolean {
  return splitMpath(mpath).includes(id.toLowerCase());
}
