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

import { AddStoreEntityRefsCommand } from '../models/AddStoreEntityRefsCommand.js';
import { RemoveStoreEntityRefsCommand } from '../models/RemoveStoreEntityRefsCommand.js';
import { StoreEntityRefInputPort } from './StoreEntityRefInputPort.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(StoreEntityRefInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let storeEntityRefInputPort: StoreEntityRefInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };

    storeEntityRefInputPort = new StoreEntityRefInputPort(commandBusMock);
  });

  describe.each<[string, 'addMany' | 'removeMany', object]>([
    ['.addMany', 'addMany', new AddStoreEntityRefsCommand([STORE_ID_FIXTURE])],
    [
      '.removeMany',
      'removeMany',
      new RemoveStoreEntityRefsCommand([STORE_ID_FIXTURE]),
    ],
  ])(
    '%s',
    (_: string, method: 'addMany' | 'removeMany', expectedCommand: object) => {
      describe('having store ids', () => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            commandBusMock.send.mockResolvedValueOnce(undefined);

            result = await storeEntityRefInputPort[method]([STORE_ID_FIXTURE]);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call commandBus.send()', () => {
            expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
              expectedCommand,
            );
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        });
      });
    },
  );
});
