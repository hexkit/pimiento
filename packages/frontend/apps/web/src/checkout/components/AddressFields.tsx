import { type CartAddress } from '@pimiento/backend-http';

import { FieldPair } from '../../common/components/FieldPair.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { buildAddressFieldName } from '../calculations/buildAddressFieldName.ts';
import { type AddressKind } from '../models/AddressKind.ts';
import {
  MAXIMUM_ADDRESS_LINE_LENGTH,
  MAXIMUM_ADDRESS_NAME_LENGTH,
  MAXIMUM_PHONE_LENGTH,
} from '../models/addressLimits.ts';
import { PostalCodeField } from './PostalCodeField.tsx';

interface AddressFieldsProps {
  address: CartAddress | undefined;
  /** The country and the region, because only one of the addresses can change its country. */
  children: React.ReactNode;
  kind: AddressKind;
}

export function AddressFields({
  address,
  children,
  kind,
}: AddressFieldsProps): React.JSX.Element {
  return (
    <>
      {children}
      <FieldPair>
        <TextField
          autoComplete={`${kind} given-name`}
          defaultValue={address?.firstName ?? ''}
          label="First name"
          maxLength={MAXIMUM_ADDRESS_NAME_LENGTH}
          name={buildAddressFieldName(kind, 'firstName')}
          type="text"
        />
        <TextField
          autoComplete={`${kind} family-name`}
          defaultValue={address?.lastName ?? ''}
          label="Last name"
          maxLength={MAXIMUM_ADDRESS_NAME_LENGTH}
          name={buildAddressFieldName(kind, 'lastName')}
          type="text"
        />
      </FieldPair>
      <TextField
        autoComplete={`${kind} address-line1`}
        defaultValue={address?.address1 ?? ''}
        label="Address"
        maxLength={MAXIMUM_ADDRESS_LINE_LENGTH}
        name={buildAddressFieldName(kind, 'address1')}
        type="text"
      />
      <TextField
        autoComplete={`${kind} address-line2`}
        defaultValue={address?.address2 ?? ''}
        isRequired={false}
        label="Address, second line (optional)"
        maxLength={MAXIMUM_ADDRESS_LINE_LENGTH}
        name={buildAddressFieldName(kind, 'address2')}
        type="text"
      />
      <FieldPair>
        <PostalCodeField kind={kind} postalCode={address?.postalCode} />
        <TextField
          autoComplete={`${kind} address-level2`}
          defaultValue={address?.city ?? ''}
          label="City"
          maxLength={MAXIMUM_ADDRESS_NAME_LENGTH}
          name={buildAddressFieldName(kind, 'city')}
          type="text"
        />
      </FieldPair>
      <FieldPair>
        <TextField
          autoComplete={`${kind} organization`}
          defaultValue={address?.company ?? ''}
          isRequired={false}
          label="Company (optional)"
          maxLength={MAXIMUM_ADDRESS_NAME_LENGTH}
          name={buildAddressFieldName(kind, 'company')}
          type="text"
        />
        <TextField
          autoComplete={`${kind} tel`}
          defaultValue={address?.phone ?? ''}
          isRequired={false}
          label="Phone (optional)"
          maxLength={MAXIMUM_PHONE_LENGTH}
          name={buildAddressFieldName(kind, 'phone')}
          type="tel"
        />
      </FieldPair>
    </>
  );
}
