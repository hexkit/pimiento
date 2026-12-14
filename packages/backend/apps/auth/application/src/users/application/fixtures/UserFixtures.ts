import { type OAuthIdentity } from '../../domain/models/OAuthIdentity.js';
import { type User } from '../../domain/models/User.js';
import { UserRole } from '../../domain/models/UserRole.js';
import { type OAuthIdTokenClaims } from '../models/OAuthIdTokenClaims.js';
import { type PasswordCredential } from '../models/PasswordCredential.js';

const EXPIRES_AT_YEAR_2100_SECONDS: number = 4_102_444_800;

export class UserFixtures {
  public static get any(): User {
    const fixture: User = {
      email: 'jsmith@example.com',
      id: '20000000-0000-4000-8000-000000000001',
      oauthIdentities: [],
      passwordSet: true,
      roles: [UserRole.member],
    };

    return fixture;
  }

  public static get anyClientId(): string {
    return 'our-client';
  }

  public static get anyIdToken(): string {
    return UserFixtures.idTokenWithPayload({
      iss: UserFixtures.anyIssuer,
      sub: UserFixtures.anySubject,
    });
  }

  public static get anyIdTokenClaims(): OAuthIdTokenClaims {
    const fixture: OAuthIdTokenClaims = {
      email: 'JSmith@Example.com',
      emailVerified: true,
      expiresAt: UserFixtures.anyExpiresAt,
      issuer: UserFixtures.anyIssuer,
      nonce: UserFixtures.anyNonce,
      subject: UserFixtures.anySubject,
    };

    return fixture;
  }

  public static get anyExpiresAt(): number {
    return EXPIRES_AT_YEAR_2100_SECONDS;
  }

  public static get anyIdentityId(): string {
    return '30000000-0000-4000-8000-000000000001';
  }

  public static get anyIssuer(): string {
    return 'https://accounts.google.com';
  }

  public static get anyJwksUri(): string {
    return 'https://www.googleapis.com/oauth2/v3/certs';
  }

  public static get anyNonce(): string {
    return 'n-0S6_WzA2Mj4f9Gq1mL3x';
  }

  public static get anyOAuthIdentity(): OAuthIdentity {
    const fixture: OAuthIdentity = {
      id: UserFixtures.anyIdentityId,
      issuer: UserFixtures.anyIssuer,
      subject: UserFixtures.anySubject,
    };

    return fixture;
  }

  public static get anyPassword(): string {
    return 'correct horse battery staple';
  }

  public static get anyPasswordCredential(): PasswordCredential {
    const fixture: PasswordCredential = {
      passwordHash: UserFixtures.anyPasswordHash,
      user: UserFixtures.any,
    };

    return fixture;
  }

  public static get anyPasswordHash(): string {
    return 'scrypt$16384$8$1$c2FsdHNhbHRzYWx0c2FsdA$aGFzaA';
  }

  public static get anySubject(): string {
    return '110169484474386276334';
  }

  public static get withEmailVerifiedFalseIdTokenClaims(): OAuthIdTokenClaims {
    const fixture: OAuthIdTokenClaims = {
      ...UserFixtures.anyIdTokenClaims,
      emailVerified: false,
    };

    return fixture;
  }

  public static get withEmailInvalidIdTokenClaims(): OAuthIdTokenClaims {
    const fixture: OAuthIdTokenClaims = {
      ...UserFixtures.anyIdTokenClaims,
      email: 'not-an-email',
    };

    return fixture;
  }

  public static get withEmailUndefinedIdTokenClaims(): OAuthIdTokenClaims {
    const fixture: OAuthIdTokenClaims = {
      ...UserFixtures.anyIdTokenClaims,
      email: undefined,
    };

    return fixture;
  }

  public static get withIdMalformed(): string {
    return 'not-a-uuid';
  }

  public static get withIdUppercase(): string {
    return UserFixtures.any.id.toUpperCase();
  }

  public static get withIdWithoutHyphens(): string {
    return UserFixtures.any.id.replaceAll('-', '');
  }

  public static get withNonceOther(): string {
    return 'other-0S6_WzA2Mj4f9Gq1';
  }

  public static get withOAuthIdentity(): User {
    const fixture: User = {
      ...UserFixtures.any,
      oauthIdentities: [UserFixtures.anyOAuthIdentity],
    };

    return fixture;
  }

  public static get withOAuthIdentityOfAnotherSubject(): User {
    const fixture: User = {
      ...UserFixtures.any,
      oauthIdentities: [
        {
          ...UserFixtures.anyOAuthIdentity,
          subject: '999999999999999999999',
        },
      ],
    };

    return fixture;
  }

  public static get withPasswordDecomposed(): string {
    return 'cafe\u0301-password';
  }

  public static get withPasswordComposed(): string {
    return 'caf\u00e9-password';
  }

  public static get withPasswordOf7CodePoints(): string {
    return 'abcdefg';
  }

  public static get withPasswordLoneSurrogate(): string {
    return 'abcdefg\uD800';
  }

  public static get withPasswordSetFalse(): User {
    const fixture: User = {
      ...UserFixtures.any,
      passwordSet: false,
    };

    return fixture;
  }

  public static get withRolesAdminAndMember(): UserRole[] {
    return [UserRole.admin, UserRole.member];
  }

  public static get withRolesMember(): UserRole[] {
    return [UserRole.member];
  }

  public static idTokenWithPayload(payload: unknown): string {
    const encode: (value: unknown) => string = (value: unknown): string =>
      Buffer.from(JSON.stringify(value)).toString('base64url');

    return `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode(payload)}.c2lnbmF0dXJl`;
  }
}
