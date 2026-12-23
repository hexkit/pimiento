import { readFormText } from '../../users/calculations/readFormText.ts';
import { type GeoZoneCoverage } from '../models/GeoZoneCoverage.ts';
import { type GeoZoneDraft } from '../models/GeoZoneDraft.ts';

const GEO_ZONE_COVERAGES: readonly GeoZoneCoverage[] = [
  'city',
  'country',
  'province',
  'zip',
];
const ZIP_SEPARATOR_PATTERN: RegExp = /[\s,;]+/;

function isGeoZoneCoverage(value: string): value is GeoZoneCoverage {
  return (GEO_ZONE_COVERAGES as readonly string[]).includes(value);
}

function readCoverage(formData: FormData): GeoZoneCoverage {
  const coverage: string = readFormText(formData, 'coverage');

  return isGeoZoneCoverage(coverage) ? coverage : 'country';
}

function readTexts(formData: FormData, name: string): string[] {
  return formData
    .getAll(name)
    .filter(
      (value: FormDataEntryValue): value is string => typeof value === 'string',
    )
    .filter((value: string): boolean => value !== '');
}

function readZips(formData: FormData): string[] {
  return [
    ...new Set(
      readFormText(formData, 'zips')
        .split(ZIP_SEPARATOR_PATTERN)
        .filter((zip: string): boolean => zip !== ''),
    ),
  ];
}

export function readGeoZoneDraft(formData: FormData): GeoZoneDraft {
  return {
    city: readFormText(formData, 'city').trim(),
    countryCode: readFormText(formData, 'countryCode'),
    coverage: readCoverage(formData),
    provinceCodes: readTexts(formData, 'provinceCode'),
    zips: readZips(formData),
  };
}
