import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type ServiceError, status } from '@grpc/grpc-js';
import {
  type CreateWithPasswordResponse,
  type UserServiceClient,
} from '@pimiento/backend-auth-user-grpc';

import { AuthUserGrpcDriver } from './AuthUserGrpcDriver.js';

const DEADLINE_MS: number = 5_000;
const EMAIL_FIXTURE: string = 'ada-1@e2e.pimiento.test';
const PASSWORD_FIXTURE: string = 'correct horse battery staple';
const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

type CreateCallback = (
  error: ServiceError | null,
  response: CreateWithPasswordResponse | undefined,
) => void;

function answerCreateWith(
  error: ServiceError | null,
  response: CreateWithPasswordResponse | undefined,
): (...args: [unknown, unknown, unknown, CreateCallback]) => object {
  return (
    _request: unknown,
    _metadata: unknown,
    _options: unknown,
    callback: CreateCallback,
  ): object => {
    callback(error, response);

    return {};
  };
}

describe(AuthUserGrpcDriver, () => {
  let closeMock: ReturnType<typeof vitest.fn>;
  let createWithPasswordMock: ReturnType<typeof vitest.fn>;
  let waitForReadyMock: ReturnType<typeof vitest.fn>;
  let authUserGrpcDriver: AuthUserGrpcDriver;

  beforeAll(() => {
    closeMock = vitest.fn();
    createWithPasswordMock = vitest.fn();
    waitForReadyMock = vitest.fn();

    authUserGrpcDriver = new AuthUserGrpcDriver(
      {
        close: closeMock,
        createWithPassword: createWithPasswordMock,
        waitForReady: waitForReadyMock,
      } as unknown as UserServiceClient,
      { deadlineMs: DEADLINE_MS },
    );
  });

  describe('.createAdmin', () => {
    describe('when called, and the auth service creates the user', () => {
      let result: unknown;

      beforeAll(async () => {
        createWithPasswordMock.mockImplementationOnce(
          answerCreateWith(null, {
            user: {
              email: EMAIL_FIXTURE,
              emailVerified: false,
              id: USER_ID_FIXTURE,
              identities: [],
              passwordSet: true,
              roles: ['admin', 'member'],
            },
          }),
        );

        result = await authUserGrpcDriver.createAdmin(
          EMAIL_FIXTURE,
          PASSWORD_FIXTURE,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call createWithPassword() with the admin and member roles and a deadline', () => {
        expect(createWithPasswordMock).toHaveBeenCalledExactlyOnceWith(
          {
            email: EMAIL_FIXTURE,
            password: PASSWORD_FIXTURE,
            roles: ['admin', 'member'],
          },
          expect.anything(),
          { deadline: expect.any(Number) },
          expect.any(Function),
        );
      });

      it('should return the user id', () => {
        expect(result).toBe(USER_ID_FIXTURE);
      });
    });

    describe('when called, and the auth service answers no user', () => {
      let thrown: unknown;

      beforeAll(async () => {
        createWithPasswordMock.mockImplementationOnce(
          answerCreateWith(null, {}),
        );

        try {
          await authUserGrpcDriver.createAdmin(EMAIL_FIXTURE, PASSWORD_FIXTURE);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error('The auth service created an admin without a user'),
        );
      });
    });

    describe('when called, and the call fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = Object.assign(new Error('unavailable'), {
          code: status.UNAVAILABLE,
          details: 'unavailable',
          metadata: undefined as never,
        });

        createWithPasswordMock.mockImplementationOnce(
          answerCreateWith(errorFixture, undefined),
        );

        try {
          await authUserGrpcDriver.createAdmin(EMAIL_FIXTURE, PASSWORD_FIXTURE);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.isReachable', () => {
    describe.each<[string, Error | undefined, boolean]>([
      ['the channel gets ready', undefined, true],
      ['the channel does not get ready', new Error('timeout'), false],
    ])(
      'when called, and %s',
      (_: string, errorFixture: Error | undefined, expected: boolean) => {
        let result: unknown;

        beforeAll(async () => {
          waitForReadyMock.mockImplementationOnce(
            (
              _deadline: number,
              callback: (error: Error | undefined) => void,
            ): void => {
              callback(errorFixture);
            },
          );

          result = await authUserGrpcDriver.isReachable();
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should wait for the channel with a deadline', () => {
          expect(waitForReadyMock).toHaveBeenCalledExactlyOnceWith(
            expect.any(Number),
            expect.any(Function),
          );
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      },
    );
  });

  describe('.close', () => {
    describe('when called', () => {
      beforeAll(() => {
        authUserGrpcDriver.close();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should close the client', () => {
        expect(closeMock).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});
