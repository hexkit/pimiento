import { type Environment } from '../models/Environment.js';

export class EnvironmentFixtures {
  public static get any(): Environment {
    const fixture: Environment = {
      authGrpcAddress: '127.0.0.1:50053',
      fulfillmentGrpcAddress: '127.0.0.1:50051',
      maildevUrl: 'http://127.0.0.1:1080',
      priceGrpcAddress: '127.0.0.1:50052',
      productGrpcAddress: '127.0.0.1:50055',
      storeGrpcAddress: '127.0.0.1:50054',
      taxGrpcAddress: '127.0.0.1:50056',
      userPassword: 'correct horse battery staple',
    };

    return fixture;
  }
}
