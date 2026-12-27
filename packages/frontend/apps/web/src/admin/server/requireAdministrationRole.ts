import 'server-only';

import { type User } from '@pimiento/backend-http';
import { notFound } from 'next/navigation';

import { readStoreAdministrationResult } from '../../stores/server/readStoreAdministrationResult.ts';
import { requireCurrentUser } from '../../users/server/requireCurrentUser.ts';
import { type AdministrationRole } from '../models/AdministrationRole.ts';
import { findAdministrationRole } from './findAdministrationRole.ts';

export async function requireAdministrationRole(): Promise<AdministrationRole> {
  const user: User = await requireCurrentUser();
  const role: AdministrationRole | undefined = readStoreAdministrationResult(
    await findAdministrationRole(user),
  );

  if (role === undefined) {
    notFound();
  }

  return role;
}
