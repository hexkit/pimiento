'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { buildStoreSectionHref } from '../calculations/buildStoreSectionHref.ts';
import { type StoreSubsection } from '../models/StoreSubsection.ts';

interface StoreSubsectionNavProps {
  label: string;
  storeId: string;
  subsections: readonly StoreSubsection[];
}

const CURRENT_CLASS_NAME: string = 'border-pepper-600 text-ink';
const OTHER_CLASS_NAME: string =
  'border-transparent text-stone-600 hover:border-stone-300 hover:text-ink';

function isInsideSection(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function StoreSubsectionNav({
  label,
  storeId,
  subsections,
}: StoreSubsectionNavProps): React.JSX.Element {
  const pathname: string = usePathname();
  const [currentHref]: string[] = subsections
    .map(({ segment }: StoreSubsection): string =>
      buildStoreSectionHref(storeId, segment),
    )
    .filter((href: string): boolean => isInsideSection(pathname, href))
    .sort(
      (first: string, second: string): number => second.length - first.length,
    );

  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-4 border-b border-stone-200">
        {subsections.map((subsection: StoreSubsection): React.JSX.Element => {
          const href: string = buildStoreSectionHref(
            storeId,
            subsection.segment,
          );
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
                {subsection.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
