import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { type Session } from '../models/Session.ts';

export class SessionFixtures {
  public static get any(): Session {
    const fixture: Session = {
      accessToken: 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7R',
      expiresAt: '2026-12-22T12:00:00.000Z',
      user: UserFixtures.any,
    };

    return fixture;
  }

  public static get anySessionId(): string {
    return 'c2Vzc2lvbi1pZC1mb3ItdGVzdHMtMDEyMzQ1Njc4OWFi';
  }

  public static get withoutAccessToken(): Pick<Session, 'user'> {
    const fixture: Pick<Session, 'user'> = {
      user: UserFixtures.any,
    };

    return fixture;
  }
}
