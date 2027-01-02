import { countryOptions } from '../data/countryOptions.ts';
import { type GeoOption } from '../models/GeoOption.ts';

export function findCountryName(countryCode: string): string {
  return (
    countryOptions.find(
      (countryOption: GeoOption): boolean => countryOption.code === countryCode,
    )?.label ?? countryCode
  );
}
