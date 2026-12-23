import { type GeoZoneCoverageChoice } from '../models/GeoZoneCoverageChoice.ts';

export const geoZoneCoverageChoices: readonly GeoZoneCoverageChoice[] = [
  { coverage: 'country', label: 'Whole country' },
  { coverage: 'province', label: 'Regions' },
  { coverage: 'city', label: 'A city' },
  { coverage: 'zip', label: 'Postal codes' },
];
