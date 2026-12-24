import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { AddStoreEntityRefsCommand } from '../models/AddStoreEntityRefsCommand.js';
import { type StoreEntityRefPersistenceOutputPort } from '../ports/StoreEntityRefPersistenceOutputPort.js';
import { AddStoreEntityRefsCommandHandler } from './AddStoreEntityRefsCommandHandler.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(AddStoreEntityRefsCommandHandler, () => {
  let addStoreEntityRefsCommandHandler: AddStoreEntityRefsCommandHandler;
  let storeEntityRefPersistenceOutputPortMock: Mocked<StoreEntityRefPersistenceOutputPort>;

  beforeAll(() => {
    storeEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    addStoreEntityRefsCommandHandler = new AddStoreEntityRefsCommandHandler(
      storeEntityRefPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await addStoreEntityRefsCommandHandler.handle(
            new AddStoreEntityRefsCommand(['not-a-uuid']),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeEntityRefPersistenceOutputPort.add()', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id', () => {
      describe('when called, and storeEntityRefPersistenceOutputPort.add() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          storeEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            STORE_ID_FIXTURE,
          ]);

          result = await addStoreEntityRefsCommandHandler.handle(
            new AddStoreEntityRefsCommand([
              STORE_ID_FIXTURE.toUpperCase(),
              'not-a-uuid',
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeEntityRefPersistenceOutputPort.add() with the lowercase id', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and storeEntityRefPersistenceOutputPort.add() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          storeEntityRefPersistenceOutputPortMock.add.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await addStoreEntityRefsCommandHandler.handle(
              new AddStoreEntityRefsCommand([STORE_ID_FIXTURE]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
