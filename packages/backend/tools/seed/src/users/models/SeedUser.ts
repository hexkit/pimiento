import { type SeedUserRole } from './SeedUserRole.js';

export interface SeedUser {
  email: string;
  roles: readonly SeedUserRole[];
}
