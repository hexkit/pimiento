import { type AccessTokenGrant } from '@pimiento/backend-auth-application';

import { UserFixtures } from '../../../../users/adapter/grpc/fixtures/UserFixtures.js';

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
}
