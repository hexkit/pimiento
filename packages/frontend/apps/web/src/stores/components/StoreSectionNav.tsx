'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { buildStoreSectionHref } from '../calculations/buildStoreSectionHref.ts';
import { storeSections } from '../data/storeSections.ts';
import { type StoreSection } from '../models/StoreSection.ts';

interface StoreSectionNavProps {
  storeId: string;
}

const CURRENT_CLASS_NAME: string =
  'bg-white text-ink shadow-sm ring-1 ring-stone-200';
const OTHER_CLASS_NAME: string =
  'text-stone-600 hover:bg-white/70 hover:text-ink';

export function StoreSectionNav({
  storeId,
}: StoreSectionNavProps): React.JSX.Element {
  const pathname: string = usePathname();

  return (
    <nav aria-label="Store sections">
      <ul className="flex flex-wrap gap-1 rounded-full bg-stone-100 p-1">
        {storeSections.map((section: StoreSection): React.JSX.Element => {
          const href: string = buildStoreSectionHref(storeId, section.segment);
          const isCurrentPage: boolean = pathname === href;
          const isCurrent: boolean =
            isCurrentPage ||
            (section.segment !== undefined && pathname.startsWith(`${href}/`));

          return (
            <li key={href}>
              <Link
                aria-current={
                  isCurrentPage ? 'page' : isCurrent ? 'true' : undefined
                }
                className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold transition-colors ${isCurrent ? CURRENT_CLASS_NAME : OTHER_CLASS_NAME}`}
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
