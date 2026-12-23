import { type ISO31662Entry, iso31662 } from 'iso-3166';

import { type GeoOption } from '../models/GeoOption.ts';

const SUBDIVISION_CODE_SEPARATOR: string = '-';

const subdivisionNameByCode: ReadonlyMap<string, string> = new Map(
  iso31662.map((subdivision: ISO31662Entry): [string, string] => [
    subdivision.code,
    subdivision.name,
  ]),
);

function buildRegionOption(subdivision: ISO31662Entry): GeoOption {
  const parentName: string | undefined = subdivisionNameByCode.get(
    subdivision.parent,
  );

  return {
    code: subdivision.code.slice(
      subdivision.code.indexOf(SUBDIVISION_CODE_SEPARATOR) + 1,
    ),
    hint:
      parentName === undefined
        ? subdivision.code
        : `${subdivision.code} · ${parentName}`,
    label: subdivision.name,
  };
}

function groupRegionOptions(): ReadonlyMap<string, readonly GeoOption[]> {
  const regionOptionsByCountry: Map<string, GeoOption[]> = new Map();

  for (const subdivision of iso31662) {
    const countryCode: string = subdivision.code.slice(
      0,
      subdivision.code.indexOf(SUBDIVISION_CODE_SEPARATOR),
    );
    const regionOptions: GeoOption[] =
      regionOptionsByCountry.get(countryCode) ?? [];

    regionOptions.push(buildRegionOption(subdivision));
    regionOptionsByCountry.set(countryCode, regionOptions);
  }

  for (const regionOptions of regionOptionsByCountry.values()) {
    regionOptions.sort((first: GeoOption, second: GeoOption): number =>
      first.label.localeCompare(second.label, 'en'),
    );
  }

  return regionOptionsByCountry;
}

export const regionOptionsByCountry: ReadonlyMap<string, readonly GeoOption[]> =
  groupRegionOptions();
