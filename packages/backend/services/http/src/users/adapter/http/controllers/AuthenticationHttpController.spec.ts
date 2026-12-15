import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type AccessTokenGrant,
  type AccessTokenInputPort,
  AccessTokenInvalidError,
  type UserSelfServiceInputPort,
} from '@pimiento/backend-auth-application';
import {
  type IdTokenCredentials,
  type PasswordCredentials,
} from '@pimiento/backend-http';

import { buildHttpAuthentication } from '../calculations/buildHttpAuthentication.js';
import { AccessTokenFixtures } from '../fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { AuthenticationHttpController } from './AuthenticationHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';

describe(AuthenticationHttpController, () => {
  let accessTokenInputPortMock: Mocked<Pick<AccessTokenInputPort, 'signOut'>>;
  let userSelfServiceInputPortMock: Mocked<
    Pick<UserSelfServiceInputPort, 'signInWithOAuth' | 'signInWithPassword'>
  >;
  let authenticationHttpController: AuthenticationHttpController;

  beforeAll(() => {
    userSelfServiceInputPortMock = {
      signInWithOAuth: vitest.fn(),
      signInWithPassword: vitest.fn(),
    };

    accessTokenInputPortMock = {
      signOut: vitest.fn(),
    };

    authenticationHttpController = new AuthenticationHttpController(
      userSelfServiceInputPortMock as unknown as UserSelfServiceInputPort,
      accessTokenInputPortMock as unknown as AccessTokenInputPort,
    );
  });

  describe('.signOut', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenInputPortMock.signOut.mockResolvedValueOnce(undefined);

        result = await authenticationHttpController.signOut(
          AccessTokenFixtures.any,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenInputPort.signOut()', () => {
        expect(
          accessTokenInputPortMock.signOut,
        ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.any);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and accessTokenInputPort.signOut() rejects', () => {
      let errorFixture: AccessTokenInvalidError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new AccessTokenInvalidError();

        accessTokenInputPortMock.signOut.mockRejectedValueOnce(errorFixture);

        try {
          await authenticationHttpController.signOut(AccessTokenFixtures.any);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.signInWithOAuth', () => {
    let credentialsFixture: IdTokenCredentials;

    beforeAll(() => {
      credentialsFixture = {
        idToken: 'header.payload.signature',
        nonce: 'n-0S6_WzA2Mj4f9Gq1mL3x',
      };
    });

    describe('when called', () => {
      let grantFixture: AccessTokenGrant;
      let result: unknown;

      beforeAll(async () => {
        grantFixture = {
          ...AccessTokenFixtures.anyGrant,
          user: UserFixtures.withOAuthIdentity,
        };

        userSelfServiceInputPortMock.signInWithOAuth.mockResolvedValueOnce(
          grantFixture,
        );

        result = await authenticationHttpController.signInWithOAuth(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.signInWithOAuth()', () => {
        expect(
          userSelfServiceInputPortMock.signInWithOAuth,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: CLIENT_ADDRESS,
          idToken: credentialsFixture.idToken,
          nonce: credentialsFixture.nonce,
        });
      });

      it('should return an HttpAuthentication', () => {
        expect(result).toStrictEqual(buildHttpAuthentication(grantFixture));
      });
    });

    describe('when called, and userSelfServiceInputPort.signInWithOAuth() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('self-service failure');

        userSelfServiceInputPortMock.signInWithOAuth.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await authenticationHttpController.signInWithOAuth(
            credentialsFixture,
            CLIENT_ADDRESS,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });
  describe('.signInWithPassword', () => {
    let credentialsFixture: PasswordCredentials;

    beforeAll(() => {
      credentialsFixture = {
        email: 'jsmith@example.com',
        password: 'correct-horse',
      };
    });

    describe('when called', () => {
      let grantFixture: AccessTokenGrant;
      let result: unknown;

      beforeAll(async () => {
        grantFixture = {
          ...AccessTokenFixtures.anyGrant,
          user: UserFixtures.withRolesAdminAndMember,
        };

        userSelfServiceInputPortMock.signInWithPassword.mockResolvedValueOnce(
          grantFixture,
        );

        result = await authenticationHttpController.signInWithPassword(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.signInWithPassword()', () => {
        expect(
          userSelfServiceInputPortMock.signInWithPassword,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: CLIENT_ADDRESS,
          email: credentialsFixture.email,
          password: credentialsFixture.password,
        });
      });

      it('should return an HttpAuthentication', () => {
        expect(result).toStrictEqual(buildHttpAuthentication(grantFixture));
      });
    });

    describe('when called, and userSelfServiceInputPort.signInWithPassword() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('self-service failure');

        userSelfServiceInputPortMock.signInWithPassword.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await authenticationHttpController.signInWithPassword(
            credentialsFixture,
            CLIENT_ADDRESS,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });
});
