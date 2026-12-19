import { type Environment } from '../models/Environment.js';

export class EnvironmentFixtures {
  public static get any(): Environment {
    const fixture: Environment = {
      url: {
        host: '127.0.0.1',
        password: 'pimiento',
        port: 5672,
        tls: false,
        username: 'pimiento',
        virtualHost: 'pimiento',
      },
    };

    return fixture;
  }

  public static get anyUrl(): string {
    return 'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento';
  }

  public static get withTls(): Environment {
    const fixture: Environment = {
      url: {
        ...EnvironmentFixtures.any.url,
        tls: true,
      },
    };

    return fixture;
  }
}
