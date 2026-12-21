import {
  type HttpApiFailure,
  type HttpApiSuccess,
} from '../models/HttpApiResult.ts';

export class HttpApiResultFixtures {
  public static get anyFailure(): HttpApiFailure {
    const fixture: HttpApiFailure = {
      code: 'internal-error',
      isSuccess: false,
    };

    return fixture;
  }

  public static get withCodeAuthenticationRequired(): HttpApiFailure {
    const fixture: HttpApiFailure = {
      code: 'authentication-required',
      isSuccess: false,
    };

    return fixture;
  }

  public static get withCodeForbidden(): HttpApiFailure {
    const fixture: HttpApiFailure = {
      code: 'forbidden',
      isSuccess: false,
    };

    return fixture;
  }

  public static get withCodeStoreNotFound(): HttpApiFailure {
    const fixture: HttpApiFailure = {
      code: 'store-not-found',
      isSuccess: false,
    };

    return fixture;
  }

  public static get withCodeEmailNotVerified(): HttpApiFailure {
    const fixture: HttpApiFailure = {
      code: 'email-not-verified',
      isSuccess: false,
    };

    return fixture;
  }

  public static get withCodeInvalidVerificationToken(): HttpApiFailure {
    const fixture: HttpApiFailure = {
      code: 'invalid-verification-token',
      isSuccess: false,
    };

    return fixture;
  }

  public static get withCodeInvalidPasswordResetToken(): HttpApiFailure {
    const fixture: HttpApiFailure = {
      code: 'invalid-password-reset-token',
      isSuccess: false,
    };

    return fixture;
  }

  public static get withNoValue(): HttpApiSuccess<undefined> {
    const fixture: HttpApiSuccess<undefined> = {
      isSuccess: true,
      value: undefined,
    };

    return fixture;
  }
}
