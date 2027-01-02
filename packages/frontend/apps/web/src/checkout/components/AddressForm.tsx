'use client';

import { type CartAddress } from '@pimiento/backend-http';
import Link from 'next/link';
import { useActionState, useState } from 'react';

import { CART_PATH } from '../../carts/data/cartPath.ts';
import { findCountryName } from '../../common/calculations/findCountryName.ts';
import { ActionForm } from '../../common/components/ActionForm.tsx';
import { AddressRegionFields } from '../../common/components/AddressRegionFields.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { CheckboxField } from '../../common/components/CheckboxField.tsx';
import { RegionField } from '../../common/components/RegionField.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { smallestRegionOptionsByCountry } from '../../common/data/smallestRegionOptionsByCountry.ts';
import { saveAddresses } from '../actions/saveAddresses.ts';
import { buildAddressFieldName } from '../calculations/buildAddressFieldName.ts';
import { describeCheckoutFailure } from '../calculations/describeCheckoutFailure.ts';
import { initialCheckoutFormState } from '../data/initialCheckoutFormState.ts';
import { type CheckoutIssue } from '../models/CheckoutIssue.ts';
import { AddressFields } from './AddressFields.tsx';
import { CheckoutIssueList } from './CheckoutIssueList.tsx';

interface KnownAddresses {
  billingAddress: CartAddress | null;
  shippingAddress: CartAddress | null;
  /** From an earlier cart, when this one has no shipping address. */
  suggestedAddress: CartAddress | undefined;
}

interface AddressFormProps extends KnownAddresses {
  canChangeCountry: boolean;
  cartId: string;
  /** The one of the cart, where its prices come from. */
  countryCode: string;
  /** Why the stored address is not enough. */
  issues: readonly CheckoutIssue[];
}

/**
 * Starts with the addresses it first gets and ignores later ones. The page is
 * read again after a failure, and React would put a new address into the
 * fields that the shopper left alone, next to what they typed in the others.
 */
export function AddressForm({
  canChangeCountry,
  cartId,
  countryCode,
  issues,
  ...knownAddresses
}: AddressFormProps): React.JSX.Element {
  const [{ billingAddress, shippingAddress, suggestedAddress }] =
    useState<KnownAddresses>(knownAddresses);
  const startingAddress: CartAddress | undefined =
    shippingAddress ?? suggestedAddress;
  const [{ failureCode }, submit, isPending] = useActionState(
    saveAddresses,
    initialCheckoutFormState,
  );
  const [isBilledToShippingAddress, setIsBilledToShippingAddress] =
    useState<boolean>(billingAddress === null);

  return (
    <ActionForm onAction={submit}>
      {suggestedAddress === undefined ? null : (
        <Alert tone="info">
          <p>
            {`This is the last address you used in ${findCountryName(suggestedAddress.countryCode)}. Check it before you go on.`}
          </p>
        </Alert>
      )}
      <input name="cartId" type="hidden" value={cartId} />
      <AddressFields address={startingAddress} kind="shipping">
        <input
          name={buildAddressFieldName('shipping', 'countryCode')}
          type="hidden"
          value={countryCode}
        />
        <p className="text-sm text-stone-800">
          <span className="font-semibold">Country:</span>{' '}
          {findCountryName(countryCode)}
          {canChangeCountry ? (
            <>
              {'. '}
              <Link
                className="font-semibold text-purple-700 hover:text-purple-900"
                href={CART_PATH}
              >
                Change it in your cart
              </Link>
            </>
          ) : null}
        </p>
        <RegionField
          countryCode={countryCode}
          key={countryCode}
          name={buildAddressFieldName('shipping', 'provinceCode')}
          provinceCode={
            startingAddress?.countryCode === countryCode
              ? (startingAddress.provinceCode ?? undefined)
              : undefined
          }
          regionOptionsByCountry={smallestRegionOptionsByCountry}
        />
      </AddressFields>
      <CheckboxField
        isCheckedByDefault={isBilledToShippingAddress}
        label="The billing address is the same"
        name="isBilledToShippingAddress"
        onChange={setIsBilledToShippingAddress}
      />
      {isBilledToShippingAddress ? null : (
        <fieldset className="min-w-0 space-y-4">
          <legend className="font-display text-lg font-bold">
            Billing address
          </legend>
          <AddressFields address={billingAddress ?? undefined} kind="billing">
            <AddressRegionFields
              countryCode={billingAddress?.countryCode ?? countryCode}
              countryFieldName={buildAddressFieldName('billing', 'countryCode')}
              provinceCode={billingAddress?.provinceCode ?? undefined}
              provinceFieldName={buildAddressFieldName(
                'billing',
                'provinceCode',
              )}
              regionOptionsByCountry={smallestRegionOptionsByCountry}
            />
          </AddressFields>
        </fieldset>
      )}
      {failureCode === undefined ? (
        <CheckoutIssueList issues={issues} />
      ) : (
        <Alert tone="error">
          <p>{describeCheckoutFailure(failureCode)}</p>
        </Alert>
      )}
      <SubmitButton isPending={isPending} pendingLabel="Saving…">
        Use this address
      </SubmitButton>
    </ActionForm>
  );
}
