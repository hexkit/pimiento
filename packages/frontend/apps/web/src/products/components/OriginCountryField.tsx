'use client';

import { useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { GeoOptionSelect } from '../../fulfillment/components/GeoOptionSelect.tsx';
import { countryOptions } from '../../fulfillment/data/countryOptions.ts';

interface OriginCountryFieldProps {
  countryCode: string | null;
}

export function OriginCountryField({
  countryCode: initialCountryCode,
}: OriginCountryFieldProps): React.JSX.Element {
  const [countryCodes, setCountryCodes] = useState<readonly string[]>(
    initialCountryCode === null ? [] : [initialCountryCode],
  );

  return (
    <div className="space-y-2">
      <GeoOptionSelect
        emptyText="No country matches."
        hint="Optional. Where it was made."
        label="Origin country"
        multiple={false}
        name="originCountry"
        onChange={setCountryCodes}
        options={countryOptions}
        placeholder="Search countries"
        value={countryCodes}
      />
      {countryCodes.length === 0 ? null : (
        <button
          className={buildButtonClassName('secondary')}
          onClick={() => {
            setCountryCodes([]);
          }}
          type="button"
        >
          Clear origin country
        </button>
      )}
    </div>
  );
}
