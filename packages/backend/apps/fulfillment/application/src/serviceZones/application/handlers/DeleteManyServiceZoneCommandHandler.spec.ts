import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { DeleteManyServiceZoneCommand } from '../models/DeleteManyServiceZoneCommand.js';
import { type ServiceZonePersistenceOutputPort } from '../ports/ServiceZonePersistenceOutputPort.js';
import { DeleteManyServiceZoneCommandHandler } from './DeleteManyServiceZoneCommandHandler.js';

describe(DeleteManyServiceZoneCommandHandler, () => {
  let serviceZonePersistenceOutputPortMock: Mocked<ServiceZonePersistenceOutputPort>;
  let deleteManyServiceZoneCommandHandler: DeleteManyServiceZoneCommandHandler;

  beforeAll(() => {
    serviceZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
    };

    deleteManyServiceZoneCommandHandler =
      new DeleteManyServiceZoneCommandHandler(
        serviceZonePersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('when called', () => {
      let commandFixture: DeleteManyServiceZoneCommand;
      let result: unknown;

      beforeAll(async () => {
        commandFixture = new DeleteManyServiceZoneCommand([
          '10000000-0000-4000-8000-000000000001',
          '10000000-0000-4000-8000-000000000002',
        ]);

        result =
          await deleteManyServiceZoneCommandHandler.handle(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serviceZonePersistenceOutputPort.deleteMany()', () => {
        expect(
          serviceZonePersistenceOutputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(commandFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
