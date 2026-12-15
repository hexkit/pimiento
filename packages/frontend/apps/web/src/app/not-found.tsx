import Link from 'next/link';

import { buildButtonClassName } from '../common/calculations/buildButtonClassName.ts';
import { Logo } from '../common/components/Logo.tsx';

export default function NotFound(): React.JSX.Element {
  return (
    <main className="mx-auto flex max-w-xl flex-1 flex-col items-start justify-center gap-6 px-6 py-20">
      <Logo />
      <h1 className="font-display text-4xl font-extrabold tracking-tight">
        This aisle is empty
      </h1>
      <p className="text-stone-600">
        We could not find the page you were looking for.
      </p>
      <Link className={buildButtonClassName('primary')} href="/">
        Back to the shop
      </Link>
    </main>
  );
}
