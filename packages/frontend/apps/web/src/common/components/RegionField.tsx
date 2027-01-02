'use client';

import { useState } from 'react';

import { type GeoOption } from '../models/GeoOption.ts';
import { GeoOptionSelect } from './GeoOptionSelect.tsx';

interface RegionFieldProps {
  countryCode: string;
  name: string;
  provinceCode: string | undefined;
  regionOptionsByCountry: ReadonlyMap<string, readonly GeoOption[]>;
}

/** Renders nothing for a country without regions. */
export function RegionField({
  countryCode,
  name,
  provinceCode: initialProvinceCode,
  regionOptionsByCountry,
}: RegionFieldProps): React.JSX.Element | null {
  const regionOptions: readonly GeoOption[] =
    regionOptionsByCountry.get(countryCode) ?? [];
  const [provinceCodes, setProvinceCodes] = useState<readonly string[]>(
    regionOptions
      .map(({ code }: GeoOption): string => code)
      .filter((code: string): boolean => code === initialProvinceCode),
  );

  return regionOptions.length === 0 ? null : (
    <GeoOptionSelect
      emptyText="No region of this country matches that name or code."
      label="Region"
      multiple={false}
      name={name}
      onChange={setProvinceCodes}
      options={regionOptions}
      placeholder="Search regions"
      value={provinceCodes}
    />
  );
}
