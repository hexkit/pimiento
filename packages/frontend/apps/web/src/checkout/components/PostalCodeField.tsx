'use client';

import { useState } from 'react';

import { CheckboxField } from '../../common/components/CheckboxField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { buildAddressFieldName } from '../calculations/buildAddressFieldName.ts';
import { type AddressKind } from '../models/AddressKind.ts';
import { MAXIMUM_POSTAL_CODE_LENGTH } from '../models/addressLimits.ts';

interface PostalCodeFieldProps {
  kind: AddressKind;
  /** `null` is an address that has none, and not one that is still empty. */
  postalCode: string | null | undefined;
}

/** An address without a postal code reaches fewer shipping options, so nobody should leave it out by mistake. */
export function PostalCodeField({
  kind,
  postalCode,
}: PostalCodeFieldProps): React.JSX.Element {
  const [hasNoPostalCode, setHasNoPostalCode] = useState<boolean>(
    postalCode === null,
  );

  return (
    <div className="space-y-2">
      {hasNoPostalCode ? null : (
        <TextField
          autoComplete={`${kind} postal-code`}
          defaultValue={postalCode ?? ''}
          label="Postal code"
          maxLength={MAXIMUM_POSTAL_CODE_LENGTH}
          name={buildAddressFieldName(kind, 'postalCode')}
          type="text"
        />
      )}
      <CheckboxField
        isCheckedByDefault={hasNoPostalCode}
        label="This address has no postal code"
        name={buildAddressFieldName(kind, 'hasNoPostalCode')}
        onChange={setHasNoPostalCode}
      />
    </div>
  );
}
