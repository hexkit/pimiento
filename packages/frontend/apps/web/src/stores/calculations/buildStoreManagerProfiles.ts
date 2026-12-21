import { type StoreManager, type User } from '@pimiento/backend-http';

import { type StoreManagerProfile } from '../models/StoreManagerProfile.ts';

export function buildStoreManagerProfiles(
  managers: readonly StoreManager[],
  users: readonly User[],
): StoreManagerProfile[] {
  const emailByUserId: ReadonlyMap<string, string> = new Map(
    users.map((user: User): [string, string] => [user.id, user.email]),
  );

  return managers.map((manager: StoreManager): StoreManagerProfile => ({
    email: emailByUserId.get(manager.userId),
    userId: manager.userId,
  }));
}
