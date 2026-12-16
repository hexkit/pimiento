import {
  type OAuthIdentity,
  type UserWithEmailVerification,
} from '@pimiento/backend-auth-application';
import {
  type OAuthIdentity as OAuthIdentityMessage,
  type User as UserMessage,
} from '@pimiento/backend-auth-user-grpc';

export function buildUserMessage(user: UserWithEmailVerification): UserMessage {
  return {
    email: user.email,
    emailVerified: user.emailVerified,
    id: user.id,
    identities: user.oauthIdentities.map(
      (identity: OAuthIdentity): OAuthIdentityMessage => ({
        issuer: identity.issuer,
        subject: identity.subject,
      }),
    ),
    passwordSet: user.passwordSet,
    roles: [...user.roles],
  };
}
