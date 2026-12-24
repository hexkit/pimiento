'use client';

import { useState } from 'react';

import { GeoOptionSelect } from '../../fulfillment/components/GeoOptionSelect.tsx';
import { countryOptions } from '../../fulfillment/data/countryOptions.ts';

interface PriceRegionCountryFieldProps {
  countryCodes: readonly string[];
}

export function PriceRegionCountryField({
  countryCodes: initialCountryCodes,
}: PriceRegionCountryFieldProps): React.JSX.Element {
  const [countryCodes, setCountryCodes] =
    useState<readonly string[]>(initialCountryCodes);

  return (
    <GeoOptionSelect
      emptyText="No country matches."
      hint="Choose at least one. A country can be in only one price region."
      label="Countries"
      multiple
      name="countryCodes"
      onChange={setCountryCodes}
      options={countryOptions}
      placeholder="Search countries"
      value={countryCodes}
    />
  );
}
