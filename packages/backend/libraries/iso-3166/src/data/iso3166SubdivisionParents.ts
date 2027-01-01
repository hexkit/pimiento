import { type ISO31662Entry, iso31662 } from 'iso-3166';

import { ISO_3166_2_MISSING_CHILDREN } from './iso3166SubdivisionMissingChildren.js';

const packageParents: readonly [string, string][] = iso31662.map(
  (entry: ISO31662Entry): [string, string] => [entry.code, entry.parent],
);

const missingParents: readonly [string, string][] = Object.entries(
  ISO_3166_2_MISSING_CHILDREN,
).flatMap(
  ([countryCode, childrenByParent]: [
    string,
    Readonly<Record<string, readonly string[]>>,
  ]): [string, string][] =>
    Object.entries(childrenByParent).flatMap(
      ([parent, children]: [string, readonly string[]]): [string, string][] =>
        children.map((child: string): [string, string] => [
          `${countryCode}-${child}`,
          `${countryCode}-${parent}`,
        ]),
    ),
);

/** The parent of a subdivision is another one, or its country. */
export const ISO_3166_2_PARENTS: ReadonlyMap<string, string> = new Map([
  ...packageParents,
  ...missingParents,
]);
