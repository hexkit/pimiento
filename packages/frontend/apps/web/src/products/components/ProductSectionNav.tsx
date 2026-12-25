'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { productSections } from '../data/productSections.ts';
import { type ProductSection } from '../models/ProductSection.ts';

interface ProductSectionNavProps {
  storeId: string;
}

const CURRENT_CLASS_NAME: string = 'border-pepper-600 text-ink';
const OTHER_CLASS_NAME: string =
  'border-transparent text-stone-600 hover:border-stone-300 hover:text-ink';

function isInsideSection(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function ProductSectionNav({
  storeId,
}: ProductSectionNavProps): React.JSX.Element {
  const pathname: string = usePathname();
  const [currentHref]: string[] = productSections
    .map(({ segment }: ProductSection): string =>
      buildStoreSectionHref(storeId, segment),
    )
    .filter((href: string): boolean => isInsideSection(pathname, href))
    .sort(
      (first: string, second: string): number => second.length - first.length,
    );

  return (
    <nav aria-label="Product sections">
      <ul className="flex flex-wrap gap-4 border-b border-stone-200">
        {productSections.map((section: ProductSection): React.JSX.Element => {
          const href: string = buildStoreSectionHref(storeId, section.segment);
          const isCurrent: boolean = href === currentHref;

          return (
            <li key={href}>
              <Link
                aria-current={
                  pathname === href ? 'page' : isCurrent ? 'true' : undefined
                }
                className={`-mb-px inline-flex border-b-2 px-1 py-2 text-sm font-semibold transition-colors ${isCurrent ? CURRENT_CLASS_NAME : OTHER_CLASS_NAME}`}
                href={href}
              >
                {section.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
