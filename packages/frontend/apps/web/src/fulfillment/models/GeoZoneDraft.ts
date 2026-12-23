import { type GeoZoneCoverage } from './GeoZoneCoverage.ts';

export interface GeoZoneDraft {
  city: string;
  countryCode: string;
  coverage: GeoZoneCoverage;
  provinceCodes: readonly string[];
  zips: readonly string[];
}
