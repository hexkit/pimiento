import 'server-only';

import { type User } from '@pimiento/backend-http';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type AdministrationRole } from '../models/AdministrationRole.ts';
import { findAdministrationRole } from './findAdministrationRole.ts';

export async function canOpenAdministration(user: User): Promise<boolean> {
  const roleResult: HttpApiResult<AdministrationRole | undefined> =
    await findAdministrationRole(user);

  return roleResult.isSuccess && roleResult.value !== undefined;
}
