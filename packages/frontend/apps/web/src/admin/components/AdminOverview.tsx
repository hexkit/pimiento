import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { type AdminSection } from '../models/AdminSection.ts';

interface AdminOverviewProps {
  sections: readonly AdminSection[];
}

export function AdminOverview({
  sections,
}: AdminOverviewProps): React.JSX.Element {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <div className="space-y-1 rounded-3xl bg-purple-100 p-8">
        <p className="text-sm font-semibold tracking-wide text-purple-700 uppercase">
          Admin
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Administration
        </h1>
        <p className="text-stone-700">
          Everything an admin can manage in Pimiento. Pick an area to start.
        </p>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map(
          ({
            description,
            href,
            icon: Icon,
            name,
          }: AdminSection): React.JSX.Element => (
            <li key={href}>
              <Link
                className="group flex h-full flex-col gap-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 transition hover:ring-pepper-300"
                href={href}
              >
                <span className="flex items-center gap-2">
                  <Icon aria-hidden className="size-5 text-pepper-600" />
                  <span className="font-display text-xl font-bold">{name}</span>
                  <ChevronRight
                    aria-hidden
                    className="ml-auto size-4 text-stone-400 group-hover:text-pepper-600"
                  />
                </span>
                <span className="text-sm text-stone-600">{description}</span>
              </Link>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
