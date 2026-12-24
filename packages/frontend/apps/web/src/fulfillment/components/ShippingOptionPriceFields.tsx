'use client';

import {
  type Currency,
  type ShippingOptionPrice,
} from '@pimiento/backend-http';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { formatPriceAmount } from '../calculations/formatPriceAmount.ts';
import { MAXIMUM_PRICES_PER_SHIPPING_OPTION } from '../models/fulfillmentAdministrationLimits.ts';
import { type ShippingOptionPriceDraft } from '../models/ShippingOptionPriceDraft.ts';

interface ShippingOptionPriceFieldsProps {
  currencies: readonly Currency[];
  prices: readonly ShippingOptionPrice[];
}

const FIELD_CLASS_NAME: string =
  'block w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-ink shadow-xs transition focus:border-purple-500 focus:ring-4 focus:ring-purple-200 focus:outline-none';
const PRICE_AMOUNT_PATTERN: string = String.raw`\s*\d+(\.\d{1,8})?\s*`;

function buildInitialDrafts(
  currencies: readonly Currency[],
  prices: readonly ShippingOptionPrice[],
): ShippingOptionPriceDraft[] {
  if (prices.length > 0) {
    return prices.map(
      (price: ShippingOptionPrice, key: number): ShippingOptionPriceDraft => ({
        amount: formatPriceAmount(price),
        currencyCode: price.currencyCode,
        key,
      }),
    );
  }

  return currencies
    .slice(0, 1)
    .map((currency: Currency): ShippingOptionPriceDraft => ({
      amount: '',
      currencyCode: currency.code,
      key: 0,
    }));
}

export function ShippingOptionPriceFields({
  currencies,
  prices,
}: ShippingOptionPriceFieldsProps): React.JSX.Element {
  const [drafts, setDrafts] = useState<ShippingOptionPriceDraft[]>(
    (): ShippingOptionPriceDraft[] => buildInitialDrafts(currencies, prices),
  );
  const unusedCurrencies: Currency[] = currencies.filter(
    (currency: Currency): boolean =>
      drafts.every(
        (draft: ShippingOptionPriceDraft): boolean =>
          draft.currencyCode !== currency.code,
      ),
  );
  const nextCurrency: Currency | undefined = unusedCurrencies[0];

  function changeDraft(
    key: number,
    change: Partial<ShippingOptionPriceDraft>,
  ): void {
    setDrafts(
      drafts.map((draft: ShippingOptionPriceDraft): ShippingOptionPriceDraft =>
        draft.key === key ? { ...draft, ...change } : draft,
      ),
    );
  }

  function addDraft(currencyCode: string): void {
    const lastKey: number = Math.max(
      ...drafts.map((draft: ShippingOptionPriceDraft): number => draft.key),
    );

    setDrafts([...drafts, { amount: '', currencyCode, key: lastKey + 1 }]);
  }

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-stone-800">Prices</legend>
      <ul className="space-y-2">
        {drafts.map((draft: ShippingOptionPriceDraft): React.JSX.Element => (
          <li className="flex items-center gap-2" key={draft.key}>
            <select
              aria-label="Currency"
              className={FIELD_CLASS_NAME}
              name="priceCurrencyCode"
              onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                changeDraft(draft.key, { currencyCode: event.target.value });
              }}
              value={draft.currencyCode}
            >
              {currencies
                .filter(
                  (currency: Currency): boolean =>
                    currency.code === draft.currencyCode ||
                    unusedCurrencies.includes(currency),
                )
                .map((currency: Currency): React.JSX.Element => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} · {currency.name}
                  </option>
                ))}
            </select>
            <input
              aria-label={`Amount in ${draft.currencyCode}`}
              autoComplete="off"
              className={FIELD_CLASS_NAME}
              inputMode="decimal"
              name="priceAmount"
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                changeDraft(draft.key, { amount: event.target.value });
              }}
              pattern={PRICE_AMOUNT_PATTERN}
              placeholder="10.50"
              required
              title="An amount such as 10.50, with up to 8 decimals"
              type="text"
              value={draft.amount}
            />
            <button
              aria-label={`Remove the price in ${draft.currencyCode}`}
              className="shrink-0 rounded-full p-1.5 text-stone-500 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={drafts.length === 1}
              onClick={() => {
                setDrafts(
                  drafts.filter(
                    (other: ShippingOptionPriceDraft): boolean =>
                      other.key !== draft.key,
                  ),
                );
              }}
              type="button"
            >
              <X aria-hidden className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      {nextCurrency === undefined ||
      drafts.length >= MAXIMUM_PRICES_PER_SHIPPING_OPTION ? null : (
        <button
          className={buildButtonClassName('secondary')}
          onClick={() => {
            addDraft(nextCurrency.code);
          }}
          type="button"
        >
          <Plus aria-hidden className="size-4" />
          Add another currency
        </button>
      )}
    </fieldset>
  );
}
