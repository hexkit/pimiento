import {
  type ProductVariantPrice,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

import { formatMoney } from '../../prices/calculations/formatMoney.ts';
import { findLowestPrice } from '../calculations/findLowestPrice.ts';
import { type DeliveryCountry } from '../models/DeliveryCountry.ts';

interface ProductPriceProps {
  chosenVariant: PublishedProductVariant | undefined;
  deliveryCountry: DeliveryCountry;
  variants: readonly PublishedProductVariant[];
}

export function ProductPrice({
  chosenVariant,
  deliveryCountry: { currencyCode, name },
  variants,
}: ProductPriceProps): React.JSX.Element {
  const price: ProductVariantPrice | undefined = findLowestPrice(
    chosenVariant === undefined ? variants : [chosenVariant],
    currencyCode,
  );

  if (price === undefined) {
    return (
      <p className="font-semibold text-stone-600">{`Not sold in ${name}`}</p>
    );
  }

  return (
    <p className="font-display text-3xl font-bold text-pepper-700">
      {chosenVariant === undefined ? (
        <span className="text-base font-medium text-stone-500">From </span>
      ) : null}
      {formatMoney(price)}
    </p>
  );
}
