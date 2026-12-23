import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { RemoveUserEntityRefsCommand } from '../models/RemoveUserEntityRefsCommand.js';
import { type UserEntityRefPersistenceOutputPort } from '../ports/UserEntityRefPersistenceOutputPort.js';
import { RemoveUserEntityRefsCommandHandler } from './RemoveUserEntityRefsCommandHandler.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

describe(RemoveUserEntityRefsCommandHandler, () => {
  let removeUserEntityRefsCommandHandler: RemoveUserEntityRefsCommandHandler;
  let userEntityRefPersistenceOutputPortMock: Mocked<UserEntityRefPersistenceOutputPort>;

  beforeAll(() => {
    userEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    removeUserEntityRefsCommandHandler = new RemoveUserEntityRefsCommandHandler(
      userEntityRefPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await removeUserEntityRefsCommandHandler.handle(
            new RemoveUserEntityRefsCommand(['not-a-uuid']),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userEntityRefPersistenceOutputPort.remove()', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id', () => {
      describe('when called, and userEntityRefPersistenceOutputPort.remove() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          userEntityRefPersistenceOutputPortMock.remove.mockResolvedValueOnce(
            undefined,
          );

          result = await removeUserEntityRefsCommandHandler.handle(
            new RemoveUserEntityRefsCommand([
              USER_ID_FIXTURE.toUpperCase(),
              'not-a-uuid',
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userEntityRefPersistenceOutputPort.remove() with the lowercase id', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.remove,
          ).toHaveBeenCalledExactlyOnceWith([USER_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userEntityRefPersistenceOutputPort.remove() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          userEntityRefPersistenceOutputPortMock.remove.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await removeUserEntityRefsCommandHandler.handle(
              new RemoveUserEntityRefsCommand([USER_ID_FIXTURE]),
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
