import 'server-only';

import { type User } from '@pimiento/backend-http';
import { notFound } from 'next/navigation';

import { isAdminUser } from '../calculations/isAdminUser.ts';
import { requireCurrentUser } from './requireCurrentUser.ts';

export async function requireAdminUser(): Promise<void> {
  const user: User = await requireCurrentUser();

  if (!isAdminUser(user)) {
    notFound();
  }
}
