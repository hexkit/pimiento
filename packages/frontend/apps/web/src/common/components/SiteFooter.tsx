import { Logo } from './Logo.tsx';

export function SiteFooter(): React.JSX.Element {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="text-sm text-stone-500">
            Fresh produce, pantry staples and home goods, delivered.
          </p>
        </div>
        <p className="text-sm text-stone-500">
          © Pimiento. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
