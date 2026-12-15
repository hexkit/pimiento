import { type WebEnvironment } from '../models/WebEnvironment.ts';

export class WebEnvironmentFixtures {
  public static get any(): WebEnvironment {
    const fixture: WebEnvironment = {
      httpApiForwarding: undefined,
      httpApiUrl: 'http://127.0.0.1:20021',
      publicHttpApiUrl: 'https://api.pimiento.test',
      redisUrl: 'redis://localhost:6379',
    };

    return fixture;
  }

  public static get withHttpApiForwarding(): WebEnvironment {
    const fixture: WebEnvironment = {
      ...WebEnvironmentFixtures.any,
      httpApiForwarding: {
        secret: 'storefront-forwarding-secret-0123456789',
        trustProxyHops: 1,
      },
    };

    return fixture;
  }
}
