import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type ServiceError, status } from '@grpc/grpc-js';
import {
  type SearchUsersResponse,
  type UserServiceClient,
} from '@pimiento/backend-auth-user-grpc';

import { UserDirectoryUnavailableError } from '../../../application/models/UserDirectoryUnavailableError.js';
import { UserDirectoryGrpcAdapter } from './UserDirectoryGrpcAdapter.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';
const OTHER_USER_ID_FIXTURE: string = 'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

type SearchCallback = (
  error: ServiceError | null,
  response: SearchUsersResponse | undefined,
) => void;

function buildServiceError(code: status): ServiceError {
  return Object.assign(new Error('call failed'), {
    code,
    details: 'call failed',
    metadata: undefined as never,
  });
}

describe(UserDirectoryGrpcAdapter, () => {
  let searchMock: ReturnType<typeof vitest.fn>;
  let userDirectoryGrpcAdapter: UserDirectoryGrpcAdapter;

  beforeAll(() => {
    searchMock = vitest.fn();

    userDirectoryGrpcAdapter = new UserDirectoryGrpcAdapter({
      search: searchMock,
    } as unknown as UserServiceClient);
  });

  describe('.findExisting', () => {
    describe('having two ids', () => {
      describe('when called, and the search answers one user', () => {
        let result: unknown;
        let startedAt: number;

        beforeAll(async () => {
          startedAt = Date.now();

          searchMock.mockImplementationOnce(
            (
              _request: unknown,
              _metadata: unknown,
              _options: unknown,
              callback: SearchCallback,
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

          result = await userDirectoryGrpcAdapter.findExisting([
            USER_ID_FIXTURE,
            OTHER_USER_ID_FIXTURE,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should search by the ids with a page as large as the list and a 5-second deadline', () => {
          expect(searchMock).toHaveBeenCalledExactlyOnceWith(
            { ids: [USER_ID_FIXTURE, OTHER_USER_ID_FIXTURE], pageSize: 2 },
            expect.anything(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );

          const [, , options]: [unknown, unknown, { deadline: number }] =
            searchMock.mock.calls[0] as [
              unknown,
              unknown,
              { deadline: number },
            ];

          expect(options.deadline - startedAt).toBeGreaterThanOrEqual(5000);
          expect(options.deadline - startedAt).toBeLessThan(6000);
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
        'when called, and the search fails with %s',
        (_: string, code: status) => {
          let errorFixture: ServiceError;
          let thrown: unknown;

          beforeAll(async () => {
            errorFixture = buildServiceError(code);

            searchMock.mockImplementationOnce(
              (
                _request: unknown,
                _metadata: unknown,
                _options: unknown,
                callback: SearchCallback,
              ): object => {
                callback(errorFixture, undefined);

                return {};
              },
            );

            try {
              await userDirectoryGrpcAdapter.findExisting([USER_ID_FIXTURE]);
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
