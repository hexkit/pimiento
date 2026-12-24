import { type Currency } from '@pimiento/backend-http';
import { ArrowLeft, Coins } from 'lucide-react';
import Link from 'next/link';

import { CurrencyDeletionButton } from './CurrencyDeletionButton.tsx';
import { CurrencyForm } from './CurrencyForm.tsx';

interface CurrencyDirectoryProps {
  currencies: readonly Currency[];
}

export function CurrencyDirectory({
  currencies,
}: CurrencyDirectoryProps): React.JSX.Element {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <div className="space-y-4">
        <Link
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-purple-900"
          href="/admin"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Administration
        </Link>
        <div className="space-y-1 rounded-3xl bg-purple-100 p-8">
          <p className="text-sm font-semibold tracking-wide text-purple-700 uppercase">
            Admin
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Currencies
          </h1>
          <p className="text-stone-700">
            Every price is in one of these currencies.
          </p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="currency-list-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
        >
          <h2
            className="font-display text-xl font-bold"
            id="currency-list-heading"
          >
            All currencies
          </h2>
          {currencies.length === 0 ? (
            <p className="text-sm text-stone-600">
              There are no currencies yet. Create the first one.
            </p>
          ) : (
            <ul className="divide-y divide-stone-200">
              {currencies.map((currency: Currency): React.JSX.Element => (
                <li className="space-y-3 py-3" key={currency.code}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Coins
                        aria-hidden
                        className="size-5 shrink-0 text-pepper-600"
                      />
                      <div className="min-w-0">
                        <p className="font-medium break-all">{currency.name}</p>
                        <p className="text-xs wrap-anywhere text-stone-500">
                          {currency.code} · {currency.symbol} ·{' '}
                          {currency.decimalDigits} decimal digits
                        </p>
                      </div>
                    </div>
                    <CurrencyDeletionButton currency={currency} />
                  </div>
                  <details>
                    <summary className="cursor-pointer text-sm font-semibold text-purple-700 hover:text-purple-900">
                      Edit {currency.name}
                    </summary>
                    <div className="mt-3 rounded-2xl bg-stone-50 p-4">
                      <CurrencyForm currency={currency} />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section
          aria-labelledby="currency-creation-heading"
          className="space-y-4 self-start rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="currency-creation-heading"
          >
            New currency
          </h2>
          <CurrencyForm />
        </section>
      </div>
    </div>
  );
}
