import { regionOptionsByCountry } from '../data/regionOptionsByCountry.ts';
import { type GeoOption } from '../models/GeoOption.ts';

export function findRegionName(
  countryCode: string,
  provinceCode: string,
): string {
  return (
    regionOptionsByCountry
      .get(countryCode)
      ?.find(
        (regionOption: GeoOption): boolean =>
          regionOption.code === provinceCode,
      )?.label ?? `${countryCode}-${provinceCode}`
  );
}
