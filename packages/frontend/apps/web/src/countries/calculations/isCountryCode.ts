import { countryOptions } from '../../fulfillment/data/countryOptions.ts';
import { type GeoOption } from '../../fulfillment/models/GeoOption.ts';

export function isCountryCode(text: string): boolean {
  return countryOptions.some(({ code }: GeoOption): boolean => code === text);
}
