import { escapeLikePattern } from './escapeLikePattern.js';

export interface TextFilterCriteria {
  readonly contains: string | undefined;
  readonly equals: string | undefined;
}

export interface TextFilter {
  contains?: string;
  equals?: string;
  mode: 'insensitive';
}

/** An insensitive `equals` is an ILIKE too, so both texts are escaped. */
export function buildTextFilter({
  contains,
  equals,
}: TextFilterCriteria): TextFilter | undefined {
  if (contains === undefined && equals === undefined) {
    return undefined;
  }

  return {
    mode: 'insensitive',
    ...(contains === undefined
      ? {}
      : { contains: escapeLikePattern(contains) }),
    ...(equals === undefined ? {} : { equals: escapeLikePattern(equals) }),
  };
}
