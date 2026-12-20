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

import { AddUserEntityRefsCommand } from '../models/AddUserEntityRefsCommand.js';
import { RemoveUserEntityRefsCommand } from '../models/RemoveUserEntityRefsCommand.js';
import { UserEntityRefInputPort } from './UserEntityRefInputPort.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

describe(UserEntityRefInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let userEntityRefInputPort: UserEntityRefInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };

    userEntityRefInputPort = new UserEntityRefInputPort(commandBusMock);
  });

  describe.each<[string, 'addMany' | 'removeMany', object]>([
    ['.addMany', 'addMany', new AddUserEntityRefsCommand([USER_ID_FIXTURE])],
    [
      '.removeMany',
      'removeMany',
      new RemoveUserEntityRefsCommand([USER_ID_FIXTURE]),
    ],
  ])(
    '%s',
    (_: string, method: 'addMany' | 'removeMany', expectedCommand: object) => {
      describe('having user ids', () => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            commandBusMock.send.mockResolvedValueOnce(undefined);

            result = await userEntityRefInputPort[method]([USER_ID_FIXTURE]);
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
