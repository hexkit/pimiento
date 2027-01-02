'use client';

import { useState } from 'react';

import { countryOptions } from '../data/countryOptions.ts';
import { type GeoOption } from '../models/GeoOption.ts';
import { GeoOptionSelect } from './GeoOptionSelect.tsx';
import { RegionField } from './RegionField.tsx';

interface AddressRegionFieldsProps {
  countryCode: string | undefined;
  countryFieldName: string;
  provinceCode: string | undefined;
  provinceFieldName: string;
  regionOptionsByCountry: ReadonlyMap<string, readonly GeoOption[]>;
}

export function AddressRegionFields({
  countryCode: initialCountryCode,
  countryFieldName,
  provinceCode: initialProvinceCode,
  provinceFieldName,
  regionOptionsByCountry,
}: AddressRegionFieldsProps): React.JSX.Element {
  const [countryCode, setCountryCode] = useState<string | undefined>(
    initialCountryCode,
  );

  return (
    <>
      <GeoOptionSelect
        emptyText="No country matches that name or code."
        label="Country"
        multiple={false}
        name={countryFieldName}
        onChange={([code]: readonly string[]) => {
          setCountryCode(code);
        }}
        options={countryOptions}
        placeholder="Search countries"
        value={countryCode === undefined ? [] : [countryCode]}
      />
      {countryCode === undefined ? null : (
        <RegionField
          countryCode={countryCode}
          key={countryCode}
          name={provinceFieldName}
          provinceCode={
            countryCode === initialCountryCode ? initialProvinceCode : undefined
          }
          regionOptionsByCountry={regionOptionsByCountry}
        />
      )}
    </>
  );
}
