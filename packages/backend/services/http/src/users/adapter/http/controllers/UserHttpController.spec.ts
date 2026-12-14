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
import { UserHttpController } from './UserHttpController.js';

const CLIENT_ADDRESS: string = '203.0.113.7';

describe(UserHttpController, () => {
  let userSelfServiceInputPortMock: Mocked<
    Pick<
      UserSelfServiceInputPort,
      'signUpWithOAuthIdentity' | 'signUpWithPassword'
    >
  >;
  let userHttpController: UserHttpController;

  beforeAll(() => {
    userSelfServiceInputPortMock = {
      signUpWithOAuthIdentity: vitest.fn(),
      signUpWithPassword: vitest.fn(),
    };

    userHttpController = new UserHttpController(
      userSelfServiceInputPortMock as unknown as UserSelfServiceInputPort,
    );
  });

  describe('.signUpWithOAuthIdentity', () => {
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

        userSelfServiceInputPortMock.signUpWithOAuthIdentity.mockResolvedValueOnce(
          userFixture,
        );

        result = await userHttpController.signUpWithOAuthIdentity(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.signUpWithOAuthIdentity()', () => {
        expect(
          userSelfServiceInputPortMock.signUpWithOAuthIdentity,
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

    describe('when called, and userSelfServiceInputPort.signUpWithOAuthIdentity() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('self-service failure');

        userSelfServiceInputPortMock.signUpWithOAuthIdentity.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userHttpController.signUpWithOAuthIdentity(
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
  describe('.signUpWithPassword', () => {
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
        userFixture = UserFixtures.any;

        userSelfServiceInputPortMock.signUpWithPassword.mockResolvedValueOnce(
          userFixture,
        );

        result = await userHttpController.signUpWithPassword(
          credentialsFixture,
          CLIENT_ADDRESS,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call userSelfServiceInputPort.signUpWithPassword()', () => {
        expect(
          userSelfServiceInputPortMock.signUpWithPassword,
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

    describe('when called, and userSelfServiceInputPort.signUpWithPassword() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('self-service failure');

        userSelfServiceInputPortMock.signUpWithPassword.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await userHttpController.signUpWithPassword(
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
