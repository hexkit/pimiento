import { type ISO31661AssignedEntry, iso31661 } from 'iso-3166';

export const ISO_3166_1_ALPHA_2_CODES: ReadonlySet<string> = new Set(
  iso31661.map((entry: ISO31661AssignedEntry): string => entry.alpha2),
);
