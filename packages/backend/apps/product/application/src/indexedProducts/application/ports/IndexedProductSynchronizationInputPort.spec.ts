import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus } from '@inversifyjs/framework-cqrs';

import { IndexedProductFixtures } from '../fixtures/IndexedProductFixtures.js';
import { RebuildIndexedProductsCommand } from '../models/RebuildIndexedProductsCommand.js';
import { SynchronizeIndexedProductsCommand } from '../models/SynchronizeIndexedProductsCommand.js';
import { IndexedProductSynchronizationInputPort } from './IndexedProductSynchronizationInputPort.js';

describe(IndexedProductSynchronizationInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let inputPort: IndexedProductSynchronizationInputPort;

  beforeAll(() => {
    commandBusMock = { send: vitest.fn() };
    inputPort = new IndexedProductSynchronizationInputPort(commandBusMock);
  });

  describe('.rebuild', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await inputPort.rebuild();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a RebuildIndexedProductsCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new RebuildIndexedProductsCommand(),
        );
      });
    });
  });

  describe('.synchronizeMany', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await inputPort.synchronizeMany([IndexedProductFixtures.any.id]);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a SynchronizeIndexedProductsCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new SynchronizeIndexedProductsCommand([
            IndexedProductFixtures.any.id,
          ]),
        );
      });
    });
  });
});
