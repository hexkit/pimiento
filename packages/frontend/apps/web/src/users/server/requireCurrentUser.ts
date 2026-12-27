import 'server-only';

import { type User } from '@pimiento/backend-http';
import { redirect } from 'next/navigation';

import { getCurrentUser } from './getCurrentUser.ts';

export async function requireCurrentUser(): Promise<User> {
  const user: User | undefined = await getCurrentUser();

  if (user === undefined) {
    redirect('/session-ended');
  }

  return user;
}
