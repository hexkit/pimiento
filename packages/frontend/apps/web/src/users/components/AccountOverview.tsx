import { type User } from '@pimiento/backend-http';
import { BadgeCheck, CircleAlert, KeyRound, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { AdministrationLink } from './AdministrationLink.tsx';
import { PasswordResetRequest } from './PasswordResetRequest.tsx';
import { SignOutButton } from './SignOutButton.tsx';

interface AccountOverviewProps {
  canOpenAdministration: Promise<boolean>;
  httpApiUrl: string;
  user: User;
}

export function AccountOverview({
  canOpenAdministration,
  httpApiUrl,
  user,
}: AccountOverviewProps): React.JSX.Element {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <div className="flex flex-col gap-6 rounded-3xl bg-purple-100 p-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold tracking-wide text-purple-700 uppercase">
            My account
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Welcome back!
          </h1>
          <p className="text-stone-700">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-start gap-3">
          <Suspense fallback={null}>
            <AdministrationLink canOpenAdministration={canOpenAdministration} />
          </Suspense>
          <SignOutButton />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="profile-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2 className="font-display text-xl font-bold" id="profile-heading">
            Profile
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-stone-500">Email</dt>
              <dd className="font-medium break-all">{user.email}</dd>
            </div>
            <div>
              <dt className="text-stone-500">Status</dt>
              <dd>
                {user.emailVerified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-100 px-2.5 py-1 text-xs font-semibold text-lime-800">
                    <BadgeCheck aria-hidden className="size-3.5" />
                    Email confirmed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                    <CircleAlert aria-hidden className="size-3.5" />
                    Email not confirmed
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </section>
        <section
          aria-labelledby="security-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <div className="flex items-center gap-2">
            <KeyRound aria-hidden className="size-5 text-pepper-600" />
            <h2
              className="font-display text-xl font-bold"
              id="security-heading"
            >
              Password
            </h2>
          </div>
          <p className="text-sm text-stone-600">
            {user.passwordSet
              ? 'Want a new password? We will email you a link to choose one.'
              : 'You sign in with a linked account. We can email you a link to add a password too.'}
          </p>
          <PasswordResetRequest email={user.email} httpApiUrl={httpApiUrl} />
        </section>
        <section
          aria-labelledby="orders-heading"
          className="flex flex-col items-start gap-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <div className="flex items-center gap-2">
            <ShoppingBag aria-hidden className="size-5 text-pepper-600" />
            <h2 className="font-display text-xl font-bold" id="orders-heading">
              Orders
            </h2>
          </div>
          <p className="text-sm text-stone-600">
            You have not placed any orders yet.
          </p>
          <Link className={buildButtonClassName('secondary')} href="/#featured">
            Start shopping
          </Link>
        </section>
      </div>
    </div>
  );
}
