import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentSetNotFoundError } from '../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { type ServiceZonePersistenceOutputPort } from '../ports/ServiceZonePersistenceOutputPort.js';
import { CreateManyServiceZoneCommandHandler } from './CreateManyServiceZoneCommandHandler.js';

function buildCommandFixture(
  fulfillmentSetId: string,
): CreateManyServiceZoneCommand {
  return new CreateManyServiceZoneCommand([
    {
      fulfillmentSetId,
      geoZones: [],
      id: '10000000-0000-4000-8000-000000000001',
      name: 'Iberia',
    },
  ]);
}

describe(CreateManyServiceZoneCommandHandler, () => {
  let serviceZonePersistenceOutputPortMock: Mocked<ServiceZonePersistenceOutputPort>;
  let createManyServiceZoneCommandHandler: CreateManyServiceZoneCommandHandler;

  beforeAll(() => {
    serviceZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
    };

    createManyServiceZoneCommandHandler =
      new CreateManyServiceZoneCommandHandler(
        serviceZonePersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having service zones with a well-formed fulfillment set id', () => {
      describe('when called', () => {
        let commandFixture: CreateManyServiceZoneCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture(
            '30000000-0000-4000-8000-000000000001',
          );

          result =
            await createManyServiceZoneCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call serviceZonePersistenceOutputPort.createMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a service zone with a malformed fulfillment set id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyServiceZoneCommandHandler.handle(
              buildCommandFixture('not-a-uuid'),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentSetNotFoundError', () => {
          expect(FulfillmentSetNotFoundError.is(thrown)).toBe(true);
        });

        it('should not call serviceZonePersistenceOutputPort.createMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
