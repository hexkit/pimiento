'use client';

import { useState } from 'react';

import { countryOptions } from '../data/countryOptions.ts';
import { regionOptionsByCountry } from '../data/regionOptionsByCountry.ts';
import { type GeoOption } from '../models/GeoOption.ts';
import { GeoOptionSelect } from './GeoOptionSelect.tsx';

interface AddressRegionFieldsProps {
  countryCode: string | undefined;
  provinceCode: string | undefined;
}

const NO_REGION_OPTIONS: readonly GeoOption[] = [];

export function AddressRegionFields({
  countryCode: initialCountryCode,
  provinceCode: initialProvinceCode,
}: AddressRegionFieldsProps): React.JSX.Element {
  const [countryCodes, setCountryCodes] = useState<readonly string[]>(
    initialCountryCode === undefined ? [] : [initialCountryCode],
  );
  const [provinceCodes, setProvinceCodes] = useState<readonly string[]>(
    initialProvinceCode === undefined ? [] : [initialProvinceCode],
  );
  const [countryCode]: readonly string[] = countryCodes;
  const regionOptions: readonly GeoOption[] =
    countryCode === undefined
      ? NO_REGION_OPTIONS
      : (regionOptionsByCountry.get(countryCode) ?? NO_REGION_OPTIONS);

  return (
    <>
      <GeoOptionSelect
        emptyText="No country matches that name or code."
        label="Country"
        multiple={false}
        name="countryCode"
        onChange={(codes: readonly string[]) => {
          setCountryCodes(codes);
          setProvinceCodes([]);
        }}
        options={countryOptions}
        placeholder="Search countries"
        value={countryCodes}
      />
      {regionOptions.length === 0 ? null : (
        <GeoOptionSelect
          emptyText="No region of this country matches that name or code."
          label="Region"
          multiple={false}
          name="provinceCode"
          onChange={setProvinceCodes}
          options={regionOptions}
          placeholder="Search regions"
          value={provinceCodes}
        />
      )}
    </>
  );
}
