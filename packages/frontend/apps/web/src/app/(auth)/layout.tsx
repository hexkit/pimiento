import Image from 'next/image';

import { Logo } from '../../common/components/Logo.tsx';

export default function AuthLayout({
  children,
}: LayoutProps<'/'>): React.JSX.Element {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-purple-300 p-12 lg:flex">
        <div className="absolute -right-24 -bottom-24 size-96 rounded-full bg-purple-400/60" />
        <div className="absolute top-24 -left-12 size-40 rounded-full bg-amber-300/70" />
        <p className="relative font-display text-4xl leading-tight font-extrabold text-purple-950">
          Fresh food,
          <br />
          friendly prices,
          <br />
          zero fuss.
        </p>
        <Image
          alt=""
          className="relative mx-auto drop-shadow-xl"
          height={320}
          src="/logo.png"
          width={320}
        />
        <p className="relative text-sm text-purple-950/80">
          Join thousands of kitchens shopping with Pimiento.
        </p>
      </aside>
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          {children}
        </div>
      </main>
    </div>
  );
}
