import { type ISO31661AssignedEntry, iso31661 } from 'iso-3166';

import { type GeoOption } from '../models/GeoOption.ts';

export const countryOptions: readonly GeoOption[] = iso31661
  .map((country: ISO31661AssignedEntry): GeoOption => ({
    code: country.alpha2,
    hint: country.alpha2,
    label: country.name,
  }))
  .sort((first: GeoOption, second: GeoOption): number =>
    first.label.localeCompare(second.label, 'en'),
  );
