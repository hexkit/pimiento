import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { AddUserEntityRefsCommand } from '../models/AddUserEntityRefsCommand.js';
import { type UserEntityRefPersistenceOutputPort } from '../ports/UserEntityRefPersistenceOutputPort.js';
import { AddUserEntityRefsCommandHandler } from './AddUserEntityRefsCommandHandler.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

describe(AddUserEntityRefsCommandHandler, () => {
  let addUserEntityRefsCommandHandler: AddUserEntityRefsCommandHandler;
  let userEntityRefPersistenceOutputPortMock: Mocked<UserEntityRefPersistenceOutputPort>;

  beforeAll(() => {
    userEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    addUserEntityRefsCommandHandler = new AddUserEntityRefsCommandHandler(
      userEntityRefPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await addUserEntityRefsCommandHandler.handle(
            new AddUserEntityRefsCommand(['not-a-uuid']),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call userEntityRefPersistenceOutputPort.add()', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id', () => {
      describe('when called, and userEntityRefPersistenceOutputPort.add() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          userEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            USER_ID_FIXTURE,
          ]);

          result = await addUserEntityRefsCommandHandler.handle(
            new AddUserEntityRefsCommand([
              USER_ID_FIXTURE.toUpperCase(),
              'not-a-uuid',
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userEntityRefPersistenceOutputPort.add() with the lowercase id', () => {
          expect(
            userEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([USER_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and userEntityRefPersistenceOutputPort.add() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          userEntityRefPersistenceOutputPortMock.add.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await addUserEntityRefsCommandHandler.handle(
              new AddUserEntityRefsCommand([USER_ID_FIXTURE]),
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
