import {
  type UserWithEmailVerification,
  UserRole,
} from '@pimiento/backend-auth-application';

export class UserFixtures {
  public static get any(): UserWithEmailVerification {
    const fixture: UserWithEmailVerification = {
      email: 'jsmith@example.com',
      emailVerified: false,
      id: '20000000-0000-4000-8000-000000000001',
      oauthIdentities: [],
      passwordSet: true,
      roles: [UserRole.member],
    };

    return fixture;
  }

  public static get withOAuthIdentity(): UserWithEmailVerification {
    const fixture: UserWithEmailVerification = {
      ...UserFixtures.any,
      emailVerified: true,
      oauthIdentities: [
        {
          id: '30000000-0000-4000-8000-000000000001',
          issuer: 'https://accounts.google.com',
          subject: '110169484474386276334',
        },
      ],
      passwordSet: false,
    };

    return fixture;
  }

  public static get withRolesAdminAndMember(): UserWithEmailVerification {
    const fixture: UserWithEmailVerification = {
      ...UserFixtures.any,
      roles: [UserRole.admin, UserRole.member],
    };

    return fixture;
  }
}
