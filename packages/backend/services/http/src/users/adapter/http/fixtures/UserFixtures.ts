import {
  type UserWithEmailVerification,
  UserRole,
} from '@pimiento/backend-auth-application';

export class UserFixtures {
  public static get any(): UserWithEmailVerification {
    const fixture: UserWithEmailVerification = {
      email: 'jsmith@example.com',
      emailVerified: false,
      id: '1b4e28ba-2fa1-41d2-883f-0016d3cca427',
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
          id: '6f1c2a4e-8d0b-4f7a-9e3c-5b2d1a0f9c8e',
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
