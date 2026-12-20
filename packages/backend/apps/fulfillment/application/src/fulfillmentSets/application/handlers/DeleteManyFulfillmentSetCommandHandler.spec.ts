import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.js';
import { DeleteManyFulfillmentSetCommand } from '../models/DeleteManyFulfillmentSetCommand.js';
import { type FulfillmentSetPersistenceOutputPort } from '../ports/FulfillmentSetPersistenceOutputPort.js';
import { DeleteManyFulfillmentSetCommandHandler } from './DeleteManyFulfillmentSetCommandHandler.js';

describe(DeleteManyFulfillmentSetCommandHandler, () => {
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let deleteManyFulfillmentSetCommandHandler: DeleteManyFulfillmentSetCommandHandler;

  beforeAll(() => {
    fulfillmentSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
    };

    deleteManyFulfillmentSetCommandHandler =
      new DeleteManyFulfillmentSetCommandHandler(
        fulfillmentSetPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('when called', () => {
      let commandFixture: DeleteManyFulfillmentSetCommand;
      let result: unknown;

      beforeAll(async () => {
        commandFixture = new DeleteManyFulfillmentSetCommand([
          FulfillmentSetFixtures.any.id,
        ]);

        result =
          await deleteManyFulfillmentSetCommandHandler.handle(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fulfillmentSetPersistenceOutputPort.deleteMany()', () => {
        expect(
          fulfillmentSetPersistenceOutputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(commandFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
