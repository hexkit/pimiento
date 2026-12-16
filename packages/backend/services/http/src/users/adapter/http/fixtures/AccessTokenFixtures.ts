import { type AccessTokenGrant } from '@pimiento/backend-auth-user-grpc';

import { UserFixtures } from './UserFixtures.js';

export class AccessTokenFixtures {
  public static get any(): string {
    return 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7R';
  }

  public static get anyGrant(): AccessTokenGrant {
    const fixture: AccessTokenGrant = {
      accessToken: AccessTokenFixtures.any,
      expiresAt: new Date('2026-12-22T12:00:00.000Z'),
      user: UserFixtures.any,
    };

    return fixture;
  }

  public static get anyGrantWithoutExpiry(): AccessTokenGrant {
    const fixture: AccessTokenGrant = {
      ...AccessTokenFixtures.anyGrant,
      expiresAt: undefined,
    };

    return fixture;
  }
}
