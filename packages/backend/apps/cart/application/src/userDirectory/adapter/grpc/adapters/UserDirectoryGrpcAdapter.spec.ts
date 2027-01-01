import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type ServiceError, status } from '@grpc/grpc-js';
import {
  type FindManyUserResponse,
  type UserServiceClient,
} from '@pimiento/backend-auth-user-grpc';

import { UserDirectoryUnavailableError } from '../../../application/models/UserDirectoryUnavailableError.js';
import { UserDirectoryGrpcAdapter } from './UserDirectoryGrpcAdapter.js';

const USER_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const OTHER_USER_ID_FIXTURE: string = 'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

type FindManyCallback = (
  error: ServiceError | null,
  response: FindManyUserResponse | undefined,
) => void;

function buildServiceError(code: status): ServiceError {
  return Object.assign(new Error('call failed'), {
    code,
    details: 'call failed',
    metadata: undefined as never,
  });
}

describe(UserDirectoryGrpcAdapter, () => {
  let findManyMock: ReturnType<typeof vitest.fn>;
  let userDirectoryGrpcAdapter: UserDirectoryGrpcAdapter;

  beforeAll(() => {
    findManyMock = vitest.fn();

    userDirectoryGrpcAdapter = new UserDirectoryGrpcAdapter({
      findMany: findManyMock,
    } as unknown as UserServiceClient);
  });

  describe('.findExisting', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await userDirectoryGrpcAdapter.findExisting(
            [],
            new Date(Date.now() + 1500),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(findManyMock).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having two ids', () => {
      describe('when called, and the find answers one user', () => {
        let result: unknown;
        let startedAt: number;

        beforeAll(async () => {
          startedAt = Date.now();

          findManyMock.mockImplementationOnce(
            (
              _request: unknown,
              _metadata: unknown,
              _options: unknown,
              callback: FindManyCallback,
            ): object => {
              callback(null, {
                users: [
                  {
                    email: 'jsmith@example.com',
                    emailVerified: true,
                    id: USER_ID_FIXTURE,
                    identities: [],
                    passwordSet: true,
                    roles: [],
                  },
                ],
              });

              return {};
            },
          );

          result = await userDirectoryGrpcAdapter.findExisting(
            [USER_ID_FIXTURE, OTHER_USER_ID_FIXTURE],
            new Date(Date.now() + 1500),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find by the ids in the time that is left', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(
            { filters: { ids: [USER_ID_FIXTURE, OTHER_USER_ID_FIXTURE] } },
            expect.anything(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );

          const [, , options]: [unknown, unknown, { deadline: number }] =
            findManyMock.mock.calls[0] as [
              unknown,
              unknown,
              { deadline: number },
            ];

          expect(options.deadline - startedAt).toBeGreaterThanOrEqual(1500);
          expect(options.deadline - startedAt).toBeLessThan(2500);
        });

        it('should return the ids of the users found', () => {
          expect(result).toStrictEqual([USER_ID_FIXTURE]);
        });
      });

      describe.each<[string, status]>([
        ['UNAVAILABLE', status.UNAVAILABLE],
        ['DEADLINE_EXCEEDED', status.DEADLINE_EXCEEDED],
        ['INVALID_ARGUMENT', status.INVALID_ARGUMENT],
      ])(
        'when called, and the find fails with %s',
        (_: string, code: status) => {
          let errorFixture: ServiceError;
          let thrown: unknown;

          beforeAll(async () => {
            errorFixture = buildServiceError(code);

            findManyMock.mockImplementationOnce(
              (
                _request: unknown,
                _metadata: unknown,
                _options: unknown,
                callback: FindManyCallback,
              ): object => {
                callback(errorFixture, undefined);

                return {};
              },
            );

            try {
              await userDirectoryGrpcAdapter.findExisting(
                [USER_ID_FIXTURE],
                new Date(Date.now() + 1500),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a UserDirectoryUnavailableError caused by the failure', () => {
            expect(UserDirectoryUnavailableError.is(thrown)).toBe(true);
            expect((thrown as Error).cause).toBe(errorFixture);
          });
        },
      );
    });
  });
});
