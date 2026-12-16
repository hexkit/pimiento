import { type RecordedHttpResponse } from '../models/RecordedHttpResponse.js';
import { HttpOperationFixtures } from './HttpOperationFixtures.js';

export class RecordedHttpResponseFixtures {
  public static get any(): RecordedHttpResponse {
    const fixture: RecordedHttpResponse = {
      body: undefined,
      headers: {},
      operation: HttpOperationFixtures.any,
      status: 204,
    };

    return fixture;
  }

  public static get withBodyWithIncompleteUser(): RecordedHttpResponse {
    const fixture: RecordedHttpResponse = {
      ...RecordedHttpResponseFixtures.withBodyWithUser,
      body: { email: 'alice@e2e.pimiento.test' },
    };

    return fixture;
  }

  public static get withBodyWithUser(): RecordedHttpResponse {
    const fixture: RecordedHttpResponse = {
      ...RecordedHttpResponseFixtures.any,
      body: {
        email: 'alice@e2e.pimiento.test',
        emailVerified: true,
        id: '0c1c2d7e-5f36-4d3a-9d0b-3f2a1c4b5e6f',
        oauthIdentities: [],
        passwordSet: true,
        roles: ['member'],
      },
      headers: { 'content-type': 'application/json' },
      status: 200,
    };

    return fixture;
  }

  public static get withoutBody(): RecordedHttpResponse {
    const fixture: RecordedHttpResponse = {
      ...RecordedHttpResponseFixtures.any,
      body: undefined,
    };

    return fixture;
  }
}
