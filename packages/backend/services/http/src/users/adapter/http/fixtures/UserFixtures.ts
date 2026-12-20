import { type User } from '@pimiento/backend-auth-user-grpc';

export class UserFixtures {
  public static get any(): User {
    const fixture: User = {
      email: 'jsmith@example.com',
      emailVerified: false,
      id: '1b4e28ba-2fa1-41d2-883f-0016d3cca427',
      identities: [],
      passwordSet: true,
      roles: ['member'],
    };

    return fixture;
  }

  public static get withAnotherId(): User {
    const fixture: User = {
      ...UserFixtures.any,
      email: 'mjones@example.com',
      id: '6f9619ff-8b86-4d01-b42d-00cf4fc964ff',
    };

    return fixture;
  }

  public static get withOAuthIdentity(): User {
    const fixture: User = {
      ...UserFixtures.any,
      emailVerified: true,
      identities: [
        {
          issuer: 'https://accounts.google.com',
          subject: '110169484474386276334',
        },
      ],
      passwordSet: false,
    };

    return fixture;
  }

  public static get withRolesAdminAndMember(): User {
    const fixture: User = {
      ...UserFixtures.any,
      roles: ['admin', 'member'],
    };

    return fixture;
  }

  public static get withRolesMemberAndOwner(): User {
    const fixture: User = {
      ...UserFixtures.any,
      roles: ['member', 'owner'],
    };

    return fixture;
  }
}
