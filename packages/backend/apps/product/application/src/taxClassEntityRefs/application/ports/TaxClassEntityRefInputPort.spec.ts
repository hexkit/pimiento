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

import { AddTaxClassEntityRefsCommand } from '../models/AddTaxClassEntityRefsCommand.js';
import { RemoveTaxClassEntityRefsCommand } from '../models/RemoveTaxClassEntityRefsCommand.js';
import { TaxClassEntityRefInputPort } from './TaxClassEntityRefInputPort.js';

const TAX_CLASS_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(TaxClassEntityRefInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let taxClassEntityRefInputPort: TaxClassEntityRefInputPort;

  beforeAll(() => {
    commandBusMock = {
      send: vitest.fn(),
    };

    taxClassEntityRefInputPort = new TaxClassEntityRefInputPort(commandBusMock);
  });

  describe.each<[string, 'addMany' | 'removeMany', object]>([
    [
      '.addMany',
      'addMany',
      new AddTaxClassEntityRefsCommand([TAX_CLASS_ID_FIXTURE]),
    ],
    [
      '.removeMany',
      'removeMany',
      new RemoveTaxClassEntityRefsCommand([TAX_CLASS_ID_FIXTURE]),
    ],
  ])(
    '%s',
    (_: string, method: 'addMany' | 'removeMany', expectedCommand: object) => {
      describe('having tax class ids', () => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            commandBusMock.send.mockResolvedValueOnce(undefined);

            result = await taxClassEntityRefInputPort[method]([
              TAX_CLASS_ID_FIXTURE,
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
