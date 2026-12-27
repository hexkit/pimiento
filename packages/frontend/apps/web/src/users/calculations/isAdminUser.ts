import { type User } from '@pimiento/backend-http';

export function isAdminUser(user: User): boolean {
  return user.roles.includes('admin');
}
