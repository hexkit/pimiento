import 'server-only';

import { type User } from '@pimiento/backend-http';
import { notFound, redirect } from 'next/navigation';

import { getCurrentUser } from './getCurrentUser.ts';

export async function requireAdminUser(): Promise<void> {
  const user: User | undefined = await getCurrentUser();

  if (user === undefined) {
    redirect('/session-ended');
  }

  if (!user.roles.includes('admin')) {
    notFound();
  }
}
