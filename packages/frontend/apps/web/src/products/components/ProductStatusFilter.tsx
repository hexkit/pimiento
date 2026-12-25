import { type ProductStatus } from '@pimiento/backend-http';
import Link from 'next/link';

import { productStatusChoices } from '../data/productStatusChoices.ts';

interface ProductStatusFilterProps {
  path: string;
  status: ProductStatus | undefined;
}

interface ProductStatusLink {
  href: string;
  label: string;
  status: ProductStatus | undefined;
}

const CURRENT_CLASS_NAME: string = 'bg-purple-700 text-white';
const OTHER_CLASS_NAME: string =
  'bg-purple-100 text-purple-900 hover:bg-purple-200';

export function ProductStatusFilter({
  path,
  status: currentStatus,
}: ProductStatusFilterProps): React.JSX.Element {
  const links: ProductStatusLink[] = [
    { href: path, label: 'All', status: undefined },
    ...productStatusChoices.map(
      ({
        label,
        value,
      }: (typeof productStatusChoices)[number]): ProductStatusLink => ({
        href: `${path}?status=${value}`,
        label,
        status: value,
      }),
    ),
  ];

  return (
    <nav aria-label="Product status">
      <ul className="flex flex-wrap gap-1.5">
        {links.map(({ href, label, status }: ProductStatusLink) => (
          <li key={label}>
            <Link
              aria-current={status === currentStatus ? 'true' : undefined}
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold transition-colors ${status === currentStatus ? CURRENT_CLASS_NAME : OTHER_CLASS_NAME}`}
              href={href}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
