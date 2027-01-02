import { containsIso3166Subdivisions } from '@pimiento/backend-iso-3166';

import { type GeoOption } from '../models/GeoOption.ts';
import { regionOptionsByCountry } from './regionOptionsByCountry.ts';

/** Only the regions that contain no other, such as the provinces of Spain. */
export const smallestRegionOptionsByCountry: ReadonlyMap<
  string,
  readonly GeoOption[]
> = new Map(
  [...regionOptionsByCountry].map(
    ([countryCode, regionOptions]: [string, readonly GeoOption[]]): [
      string,
      readonly GeoOption[],
    ] => [
      countryCode,
      regionOptions.filter(
        ({ code }: GeoOption): boolean =>
          !containsIso3166Subdivisions(countryCode, code),
      ),
    ],
  ),
);
