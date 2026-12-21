import { type PasswordCredentials, type User } from '@pimiento/backend-http';

export class UserFixtures {
  public static get any(): User {
    const fixture: User = {
      email: 'shopper@pimiento.test',
      emailVerified: true,
      id: '5f0e3b0c-4c1f-4d5c-9b7e-2f3a1c9d8e7a',
      oauthIdentities: [],
      passwordSet: true,
      roles: ['member'],
    };

    return fixture;
  }

  public static get anyPasswordCredentials(): PasswordCredentials {
    const fixture: PasswordCredentials = {
      email: UserFixtures.any.email,
      password: 'pepper-password',
    };

    return fixture;
  }

  public static get anySelfServiceToken(): string {
    return 'VGhpc0lzQVNlbGZTZXJ2aWNlVG9rZW5Gb3JUZXN0czA';
  }

  public static get withRolesAdmin(): User {
    const fixture: User = {
      ...UserFixtures.any,
      email: 'admin@pimiento.test',
      id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
      roles: ['admin'],
    };

    return fixture;
  }

  public static get withEmailVerifiedFalse(): User {
    const fixture: User = {
      ...UserFixtures.any,
      emailVerified: false,
    };

    return fixture;
  }

  public static get withPasswordSetFalse(): User {
    const fixture: User = {
      ...UserFixtures.any,
      oauthIdentities: [
        { issuer: 'https://accounts.pimiento.test', subject: 'subject' },
      ],
      passwordSet: false,
    };

    return fixture;
  }
}
