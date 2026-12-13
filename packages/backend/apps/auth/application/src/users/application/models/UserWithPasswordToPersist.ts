import { type UserRole } from '../../domain/models/UserRole.js';

export interface UserWithPasswordToPersist {
  email: string;
  id: string;
  passwordHash: string;
  roles: readonly UserRole[];
}
