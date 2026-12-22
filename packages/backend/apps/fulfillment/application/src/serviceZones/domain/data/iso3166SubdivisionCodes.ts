import { type ISO31662Entry, iso31662 } from 'iso-3166';

export const ISO_3166_2_CODES: ReadonlySet<string> = new Set(
  iso31662.map((entry: ISO31662Entry): string => entry.code),
);
