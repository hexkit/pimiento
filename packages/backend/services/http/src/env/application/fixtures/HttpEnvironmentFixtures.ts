import { type HttpEnvironment } from '../models/HttpEnvironment.js';

export class HttpEnvironmentFixtures {
  public static get any(): HttpEnvironment {
    const fixture: HttpEnvironment = {
      allowedOrigins: [],
      authGrpcAddress: '127.0.0.1:50053',
      cartGrpcAddress: '127.0.0.1:50057',
      forwardingSecrets: [],
      fulfillmentGrpcAddress: '127.0.0.1:50051',
      host: '127.0.0.1',
      port: 20021,
      priceGrpcAddress: '127.0.0.1:50052',
      productGrpcAddress: '127.0.0.1:50055',
      storeGrpcAddress: '127.0.0.1:50054',
      taxGrpcAddress: '127.0.0.1:50056',
      trustProxyHops: 0,
    };

    return fixture;
  }

  public static get withAllowedOriginApp(): HttpEnvironment {
    const fixture: HttpEnvironment = {
      ...HttpEnvironmentFixtures.any,
      allowedOrigins: ['https://app.example.com'],
    };

    return fixture;
  }

  public static get withForwardingSecrets(): HttpEnvironment {
    const fixture: HttpEnvironment = {
      ...HttpEnvironmentFixtures.any,
      forwardingSecrets: [
        'storefront-forwarding-secret-0123456789',
        'storefront-forwarding-secret-abcdefghij',
      ],
    };

    return fixture;
  }

  public static get withTrustProxyHopsOne(): HttpEnvironment {
    const fixture: HttpEnvironment = {
      ...HttpEnvironmentFixtures.any,
      trustProxyHops: 1,
    };

    return fixture;
  }
}
