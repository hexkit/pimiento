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

import { AddShippingProfileEntityRefsCommand } from '../models/AddShippingProfileEntityRefsCommand.js';
import { RemoveShippingProfileEntityRefsCommand } from '../models/RemoveShippingProfileEntityRefsCommand.js';
import { ShippingProfileEntityRefInputPort } from './ShippingProfileEntityRefInputPort.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(ShippingProfileEntityRefInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let shippingProfileEntityRefInputPort: ShippingProfileEntityRefInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };

    shippingProfileEntityRefInputPort = new ShippingProfileEntityRefInputPort(
      commandBusMock,
    );
  });

  describe.each<[string, 'addMany' | 'removeMany', object]>([
    [
      '.addMany',
      'addMany',
      new AddShippingProfileEntityRefsCommand([SHIPPING_PROFILE_ID_FIXTURE]),
    ],
    [
      '.removeMany',
      'removeMany',
      new RemoveShippingProfileEntityRefsCommand([SHIPPING_PROFILE_ID_FIXTURE]),
    ],
  ])(
    '%s',
    (_: string, method: 'addMany' | 'removeMany', expectedCommand: object) => {
      describe('having shipping profile ids', () => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            commandBusMock.send.mockResolvedValueOnce(undefined);

            result = await shippingProfileEntityRefInputPort[method]([
              SHIPPING_PROFILE_ID_FIXTURE,
            ]);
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
