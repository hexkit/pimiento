import { formatPrice } from '../calculations/formatPrice.ts';
import { catalogToneClassNames } from '../data/catalogToneClassNames.ts';
import { type Product } from '../models/Product.ts';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps): React.JSX.Element {
  const {
    detail,
    icon: Icon,
    label,
    name,
    priceInCents,
    tone,
  }: Product = product;

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200">
      <div
        className={`relative flex aspect-[4/3] items-center justify-center ${catalogToneClassNames[tone]}`}
      >
        <Icon aria-hidden className="size-20" strokeWidth={1.5} />
        {label === undefined ? null : (
          <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
            {label}
          </span>
        )}
      </div>
      <div className="flex flex-1 items-end justify-between gap-4 p-5">
        <div>
          <h3 className="font-semibold">{name}</h3>
          <p className="text-sm text-stone-500">{detail}</p>
        </div>
        <p className="font-display text-lg font-bold text-pepper-700">
          {formatPrice(priceInCents)}
        </p>
      </div>
    </article>
  );
}
