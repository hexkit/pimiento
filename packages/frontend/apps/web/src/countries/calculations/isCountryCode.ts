import { countryOptions } from '../../common/data/countryOptions.ts';
import { type GeoOption } from '../../common/models/GeoOption.ts';

export function isCountryCode(text: string): boolean {
  return countryOptions.some(({ code }: GeoOption): boolean => code === text);
}
