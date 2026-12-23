import { type Builder } from '@pimiento/backend-patterns';

import {
  type OAuthIdentity as PrismaOAuthIdentity,
  type UserRole as PrismaUserRole,
} from '../../../../generated/prisma/client.js';
import { type OAuthIdentity } from '../../../domain/models/OAuthIdentity.js';
import { UserRole } from '../../../domain/models/UserRole.js';
import { type UserWithCredentialVersion } from '../../../domain/models/UserWithCredentialVersion.js';
import { type UserRow } from '../models/UserRow.js';

const USER_ROLES: Readonly<Record<PrismaUserRole, UserRole>> = {
  admin: UserRole.admin,
  member: UserRole.member,
};

export class UserFromUserRowBuilder implements Builder<
  UserWithCredentialVersion,
  [UserRow]
> {
  public build(row: UserRow): UserWithCredentialVersion {
    return {
      credentialVersion: row.credentialVersion,
      email: row.email,
      emailVerified: row.emailVerified,
      id: row.id,
      oauthIdentities: row.oauthIdentities.map(
        (identity: PrismaOAuthIdentity): OAuthIdentity => ({
          id: identity.id,
          issuer: identity.issuer,
          subject: identity.subject,
        }),
      ),
      passwordSet: row.passwordCredential !== null,
      roles: row.roles.map(
        (role: PrismaUserRole): UserRole => USER_ROLES[role],
      ),
    };
  }
}
