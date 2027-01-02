import { returnPathParameter } from '../data/returnPathParameter.ts';

export function buildReturnHref(
  path: string,
  returnPath: string | undefined,
): string {
  return returnPath === undefined
    ? path
    : `${path}?${new URLSearchParams({ [returnPathParameter]: returnPath }).toString()}`;
}
