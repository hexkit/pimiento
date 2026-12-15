import { UserRound } from 'lucide-react';
import Link from 'next/link';

import { readSessionCookie } from '../../sessions/server/sessionCookie.ts';
import { buildButtonClassName } from '../calculations/buildButtonClassName.ts';
import { Logo } from './Logo.tsx';

export async function SiteHeader(): Promise<React.JSX.Element> {
  const hasSession: boolean = (await readSessionCookie()) !== undefined;

  return (
    <header className="sticky top-0 z-10 border-b border-stone-200/70 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <Logo isWordmarkHiddenOnPhones />
        <nav
          aria-label="Shop"
          className="hidden items-center gap-8 text-sm font-medium text-stone-600 md:flex"
        >
          <Link className="hover:text-pepper-600" href="/#categories">
            Categories
          </Link>
          <Link className="hover:text-pepper-600" href="/#featured">
            Featured
          </Link>
          <Link className="hover:text-pepper-600" href="/#why-pimiento">
            Why Pimiento
          </Link>
        </nav>
        {hasSession ? (
          <Link className={buildButtonClassName('secondary')} href="/account">
            <UserRound aria-hidden className="size-4" />
            My account
          </Link>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              className="rounded-full px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-stone-700 hover:bg-stone-100 sm:px-4"
              href="/login"
            >
              Sign in
            </Link>
            <Link className={buildButtonClassName('primary')} href="/register">
              Create account
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
