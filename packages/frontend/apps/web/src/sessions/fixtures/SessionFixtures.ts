import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { type Session } from '../models/Session.ts';

export class SessionFixtures {
  public static get any(): Session {
    const fixture: Session = {
      user: UserFixtures.any,
    };

    return fixture;
  }

  public static get anySessionId(): string {
    return 'c2Vzc2lvbi1pZC1mb3ItdGVzdHMtMDEyMzQ1Njc4OWFi';
  }
}
