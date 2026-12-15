import { ArrowRight, Leaf, Sparkles, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';

export function Hero(): React.JSX.Element {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className="space-y-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-lime-100 px-3 py-1 text-sm font-semibold text-lime-800">
            <Leaf aria-hidden className="size-4" />
            Picked this week, at your door tomorrow
          </p>
          <h1 className="font-display text-5xl leading-[1.05] font-extrabold tracking-tight md:text-6xl">
            Groceries with a{' '}
            <span className="text-pepper-600">little spice</span>.
          </h1>
          <p className="max-w-md text-lg text-stone-600">
            Pimiento brings fresh produce, pantry staples and kitchen goods from
            local growers and makers straight to your kitchen.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className={buildButtonClassName('primary')} href="/register">
              Create your free account
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link
              className={buildButtonClassName('secondary')}
              href="/#featured"
            >
              See what is fresh
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-600">
            <li className="flex items-center gap-2">
              <Truck aria-hidden className="size-4 text-pepper-600" />
              Free delivery over €40
            </li>
            <li className="flex items-center gap-2">
              <Sparkles aria-hidden className="size-4 text-amber-500" />
              New arrivals every week
            </li>
          </ul>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-0 rounded-full bg-purple-300" />
          <div className="absolute -top-4 -right-2 size-24 rounded-full bg-amber-300" />
          <div className="absolute bottom-6 -left-4 size-16 rounded-full bg-lime-300" />
          <Image
            alt="Pimiento, a smiling red pepper"
            className="relative drop-shadow-xl"
            height={512}
            preload
            src="/logo.png"
            width={512}
          />
        </div>
      </div>
    </section>
  );
}
