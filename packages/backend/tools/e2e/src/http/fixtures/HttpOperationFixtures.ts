import { type HttpOperation } from '../models/HttpOperation.js';

export class HttpOperationFixtures {
  public static get any(): HttpOperation {
    const fixture: HttpOperation = {
      method: 'GET',
      path: '/v1/users/me',
    };

    return fixture;
  }

  public static get withMethodPost(): HttpOperation {
    const fixture: HttpOperation = {
      method: 'POST',
      path: '/v1/users/password',
    };

    return fixture;
  }
}
