import { type CartItem, type CartShippingOption } from '@pimiento/backend-http';
import Link from 'next/link';

import { CART_PATH } from '../../carts/data/cartPath.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { formatMoney } from '../../prices/calculations/formatMoney.ts';
import { buildCheckoutHref } from '../calculations/buildCheckoutHref.ts';
import { buildShippingOptionFieldName } from '../calculations/buildShippingOptionFieldName.ts';
import { describeItemToSend } from '../calculations/describeItemToSend.ts';
import { type DeliveryGroup } from '../models/DeliveryGroup.ts';

interface DeliveryGroupFieldProps {
  cartId: string;
  group: DeliveryGroup;
  hasPostalCode: boolean;
  /** Undefined when the cart has no other group to tell it from. */
  title: string | undefined;
}

export function DeliveryGroupField({
  cartId,
  group: { items, options, shippingProfileId, storedOptionId },
  hasPostalCode,
  title,
}: DeliveryGroupFieldProps): React.JSX.Element {
  const onlyOptionId: string | undefined =
    options.length === 1 ? options[0]?.id : undefined;

  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className={title === undefined ? 'sr-only' : 'font-semibold'}>
        {title ?? 'Delivery'}
      </legend>
      <ul className="text-sm text-stone-700">
        {items.map((item: CartItem): React.JSX.Element => (
          <li className="wrap-anywhere" key={item.id}>
            {describeItemToSend(item)}
          </li>
        ))}
      </ul>
      {options.length === 0 ? (
        <NoShippingOption cartId={cartId} hasPostalCode={hasPostalCode} />
      ) : (
        <>
          <input
            name="shippingProfileId"
            type="hidden"
            value={shippingProfileId}
          />
          {options.map(
            ({ amount, id, name }: CartShippingOption): React.JSX.Element => (
              <label
                className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-stone-300 transition-colors hover:bg-stone-50 has-checked:bg-purple-50 has-checked:ring-2 has-checked:ring-purple-600 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-purple-500"
                key={id}
              >
                <input
                  className="size-4 shrink-0 accent-purple-700"
                  defaultChecked={id === (storedOptionId ?? onlyOptionId)}
                  name={buildShippingOptionFieldName(shippingProfileId)}
                  required
                  type="radio"
                  value={id}
                />
                <span className="min-w-0 flex-1 font-semibold wrap-anywhere">
                  {name}
                </span>{' '}
                {id === storedOptionId ? (
                  <span className="text-xs text-stone-600">Saved </span>
                ) : null}
                <span>{formatMoney(amount)}</span>
              </label>
            ),
          )}
        </>
      )}
    </fieldset>
  );
}

interface NoShippingOptionProps {
  cartId: string;
  hasPostalCode: boolean;
}

function NoShippingOption({
  cartId,
  hasPostalCode,
}: NoShippingOptionProps): React.JSX.Element {
  return (
    <Alert tone="error">
      <p>The store does not send this to your address.</p>
      {hasPostalCode ? null : (
        <p>
          Your address has no postal code. With one, there may be more ways to
          send it.
        </p>
      )}
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        <Link
          className="font-semibold underline"
          href={buildCheckoutHref(cartId, 'address')}
        >
          Change the address
        </Link>
        <Link className="font-semibold underline" href={CART_PATH}>
          Change your cart
        </Link>
      </p>
    </Alert>
  );
}
