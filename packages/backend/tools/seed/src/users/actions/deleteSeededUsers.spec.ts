import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { deleteSeededUsers } from './deleteSeededUsers.js';

function buildSeededUser(index: number): { email: string; id: string } {
  return {
    email: `user-${index.toString()}@seed.pimiento.test`,
    id: index.toString(),
  };
}

describe(deleteSeededUsers, () => {
  describe('when called, and no user is seeded', () => {
    let deleteManyMock: Mock;
    let findManyMock: Mock;
    let result: unknown;

    beforeAll(async () => {
      deleteManyMock = GrpcUnaryMethodFixtures.withResponses();
      findManyMock = GrpcUnaryMethodFixtures.withResponses({
        users: [{ email: 'ada@seed.pimiento.test.example.com', id: 'other' }],
      });

      result = await deleteSeededUsers({
        user: { deleteMany: deleteManyMock, findMany: findManyMock },
      } as unknown as GrpcClients);
    });

    it('should find users by the seed domain', () => {
      expect(readRequests(findManyMock)).toStrictEqual([
        { filters: { emailLike: '@seed.pimiento.test', ids: [] } },
      ]);
    });

    it('should not delete users outside the seed domain', () => {
      expect(deleteManyMock).not.toHaveBeenCalled();
    });

    it('should return zero', () => {
      expect(result).toBe(0);
    });
  });

  describe('when called, and more users are seeded than one deletion takes', () => {
    let deleteManyMock: Mock;
    let result: unknown;

    beforeAll(async () => {
      deleteManyMock = GrpcUnaryMethodFixtures.withResponses({}, {});

      result = await deleteSeededUsers({
        user: {
          deleteMany: deleteManyMock,
          findMany: GrpcUnaryMethodFixtures.withResponses({
            users: Array.from(
              { length: 51 },
              (_: unknown, index: number): { email: string; id: string } =>
                buildSeededUser(index),
            ),
          }),
        },
      } as unknown as GrpcClients);
    });

    it('should delete them in batches of 50', () => {
      expect(readRequests(deleteManyMock)).toStrictEqual([
        {
          ids: Array.from({ length: 50 }, (_: unknown, index: number): string =>
            index.toString(),
          ),
        },
        { ids: ['50'] },
      ]);
    });

    it('should return how many users it deleted', () => {
      expect(result).toBe(51);
    });
  });
});
