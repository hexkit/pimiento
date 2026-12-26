import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../fixtures/readRequests.js';
import { deleteStoreEntities } from './deleteStoreEntities.js';

describe(deleteStoreEntities, () => {
  describe('having no entities', () => {
    describe('when called', () => {
      let deleteManyMock: Mock;

      beforeAll(async () => {
        deleteManyMock = GrpcUnaryMethodFixtures.withResponses();

        await deleteStoreEntities(deleteManyMock, 'store-id', []);
      });

      it('should not call deleteMany()', () => {
        expect(deleteManyMock).not.toHaveBeenCalled();
      });
    });
  });

  describe('having entities', () => {
    describe('when called', () => {
      let deleteManyMock: Mock;

      beforeAll(async () => {
        deleteManyMock = GrpcUnaryMethodFixtures.withResponses({});

        await deleteStoreEntities(deleteManyMock, 'store-id', [
          { id: '1' },
          { id: '2' },
        ]);
      });

      it('should delete them all in one call', () => {
        expect(readRequests(deleteManyMock)).toStrictEqual([
          { ids: ['1', '2'], storeId: 'store-id' },
        ]);
      });
    });
  });
});
