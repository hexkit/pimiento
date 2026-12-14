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
  type UserWithEmailVerification,
  type UserSelfServiceInputPort,
} from '@pimiento/backend-auth-application';
import {
  type IdTokenCredentials,
  type PasswordCredentials,
} from '@pimiento/backend-http';

import { buildHttpUser } from '../calculations/buildHttpUser.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { AuthenticationHttpController } from './AuthenticationHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';

describe(AuthenticationHttpController, () => {
  let userSelfServiceInputPortMock: Mocked<
    Pick<
      UserSelfServiceInputPort,
      'authenticateWithOAuth' | 'authenticateWithPassword'
    >
  >;
  let authenticationHttpController: AuthenticationHttpController;

  beforeAll(() => {
    userSelfServiceInputPortMock = {
      authenticateWithOAuth: vitest.fn(),
      authenticateWithPassword: vitest.fn(),
    };

    authenticationHttpController = new AuthenticationHttpController(
      userSelfServiceInputPortMock as unknown as UserSelfServiceInputPort,
    );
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
      let userFixture: UserWithEmailVerification;
      let result: unknown;

      beforeAll(async () => {
        userFixture = UserFixtures.withOAuthIdentity;

        userSelfServiceInputPortMock.authenticateWithOAuth.mockResolvedValueOnce(
          userFixture,
        );

        result = await authenticationHttpController.signInWithOAuth(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.authenticateWithOAuth()', () => {
        expect(
          userSelfServiceInputPortMock.authenticateWithOAuth,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: CLIENT_ADDRESS,
          idToken: credentialsFixture.idToken,
          nonce: credentialsFixture.nonce,
        });
      });

      it('should return an HttpUser', () => {
        expect(result).toStrictEqual(buildHttpUser(userFixture));
      });
    });

    describe('when called, and userSelfServiceInputPort.authenticateWithOAuth() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('self-service failure');

        userSelfServiceInputPortMock.authenticateWithOAuth.mockRejectedValueOnce(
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
      let userFixture: UserWithEmailVerification;
      let result: unknown;

      beforeAll(async () => {
        userFixture = UserFixtures.withRolesAdminAndMember;

        userSelfServiceInputPortMock.authenticateWithPassword.mockResolvedValueOnce(
          userFixture,
        );

        result = await authenticationHttpController.signInWithPassword(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.authenticateWithPassword()', () => {
        expect(
          userSelfServiceInputPortMock.authenticateWithPassword,
        ).toHaveBeenCalledExactlyOnceWith({
          clientAddress: CLIENT_ADDRESS,
          email: credentialsFixture.email,
          password: credentialsFixture.password,
        });
      });

      it('should return an HttpUser', () => {
        expect(result).toStrictEqual(buildHttpUser(userFixture));
      });
    });

    describe('when called, and userSelfServiceInputPort.authenticateWithPassword() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('self-service failure');

        userSelfServiceInputPortMock.authenticateWithPassword.mockRejectedValueOnce(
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
