import { ShoppingCart, UserRound } from 'lucide-react';
import Link from 'next/link';

import { CART_PATH } from '../../carts/data/cartPath.ts';
import { SearchBox } from '../../productSearch/components/SearchBox.tsx';
import { readSessionCookie } from '../../sessions/server/sessionCookie.ts';
import { buildButtonClassName } from '../calculations/buildButtonClassName.ts';
import { Logo } from './Logo.tsx';

interface SiteHeaderProps {
  httpApiUrl: string;
}

export async function SiteHeader({
  httpApiUrl,
}: SiteHeaderProps): Promise<React.JSX.Element> {
  const hasSession: boolean = (await readSessionCookie()) !== undefined;

  return (
    <header className="sticky top-0 z-10 border-b border-stone-200/70 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 md:flex-nowrap md:gap-6">
        <Logo isWordmarkHiddenOnPhones />
        <div className="order-last w-full md:order-none md:max-w-xl md:flex-1">
          <SearchBox httpApiUrl={httpApiUrl} />
        </div>
        <nav
          aria-label="Shop"
          className="hidden items-center gap-6 text-sm font-medium whitespace-nowrap text-stone-600 lg:flex"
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
        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            className="rounded-full p-2.5 text-stone-700 hover:bg-stone-100"
            href={CART_PATH}
          >
            <ShoppingCart aria-hidden className="size-5" />
            <span className="sr-only">Cart</span>
          </Link>
          {hasSession ? (
            <Link className={buildButtonClassName('secondary')} href="/account">
              <UserRound aria-hidden className="size-4" />
              My account
            </Link>
          ) : (
            <>
              <Link
                className="rounded-full px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-stone-700 hover:bg-stone-100 sm:px-4"
                href="/login"
              >
                Sign in
              </Link>
              <Link
                className={buildButtonClassName('primary')}
                href="/register"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
