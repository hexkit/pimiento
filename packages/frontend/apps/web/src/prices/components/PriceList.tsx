import { formatPriceAmount } from '../calculations/formatPriceAmount.ts';
import { type Price } from '../models/Price.ts';

interface PriceListProps {
  label: string;
  prices: readonly Price[];
}

export function PriceList({
  label,
  prices,
}: PriceListProps): React.JSX.Element {
  return (
    <ul aria-label={label} className="mt-1 flex flex-wrap gap-1.5">
      {prices.map((price: Price, index: number): React.JSX.Element => (
        <li
          className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-900"
          key={`${price.currencyCode}-${String(index)}`}
        >
          {formatPriceAmount(price)} {price.currencyCode.toUpperCase()}
        </li>
      ))}
    </ul>
  );
}
