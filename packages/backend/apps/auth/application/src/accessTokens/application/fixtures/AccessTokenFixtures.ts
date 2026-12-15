import { UserFixtures } from '../../../users/application/fixtures/UserFixtures.js';
import { type AccessTokenGrant } from '../../domain/models/AccessTokenGrant.js';
import { type AccessTokenRecord } from '../models/AccessTokenRecord.js';

export class AccessTokenFixtures {
  public static get any(): string {
    return 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7R';
  }

  public static get anyExpiresAt(): Date {
    return new Date('2026-12-22T12:00:00.000Z');
  }

  public static get anyGrant(): AccessTokenGrant {
    const fixture: AccessTokenGrant = {
      accessToken: AccessTokenFixtures.any,
      expiresAt: AccessTokenFixtures.anyExpiresAt,
      user: UserFixtures.any,
    };

    return fixture;
  }

  public static get anyHash(): string {
    return 'f42cfebd1c6c838b758811609f11b74281cd2b9a32da16035ad7f9bd495eb67e';
  }

  public static get anyIssuedAt(): Date {
    return new Date('2026-12-15T12:00:00.000Z');
  }

  public static get anyRecord(): AccessTokenRecord {
    const fixture: AccessTokenRecord = {
      credentialVersion: UserFixtures.any.credentialVersion,
      userId: UserFixtures.any.id,
    };

    return fixture;
  }

  public static get withCredentialVersionStaleRecord(): AccessTokenRecord {
    const fixture: AccessTokenRecord = {
      ...AccessTokenFixtures.anyRecord,
      credentialVersion: UserFixtures.any.credentialVersion - 1,
    };

    return fixture;
  }

  public static get withMalformedToken(): string {
    return 'not-a-token';
  }
}
