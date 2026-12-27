import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxZoneCommandFixtures } from '../fixtures/TaxZoneCommandFixtures.js';
import { TaxZoneInvalidError } from '../models/TaxZoneInvalidError.js';
import { TaxZoneNotFoundError } from '../models/TaxZoneNotFoundError.js';
import { type UpdateTaxZoneCommand } from '../models/UpdateTaxZoneCommand.js';
import { type TaxZonePersistenceOutputPort } from '../ports/TaxZonePersistenceOutputPort.js';
import { UpdateTaxZoneCommandHandler } from './UpdateTaxZoneCommandHandler.js';

describe(UpdateTaxZoneCommandHandler, () => {
  let taxZonePersistenceOutputPortMock: Mocked<TaxZonePersistenceOutputPort>;
  let updateTaxZoneCommandHandler: UpdateTaxZoneCommandHandler;

  beforeAll(() => {
    taxZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateTaxZoneCommandHandler = new UpdateTaxZoneCommandHandler(
      taxZonePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateTaxZoneCommand]>([
      ['every property', TaxZoneCommandFixtures.anyUpdate],
      ['no property', TaxZoneCommandFixtures.withoutChanges],
    ])('having %s', (_: string, commandFixture: UpdateTaxZoneCommand) => {
      describe('when called', () => {
        beforeAll(async () => {
          await updateTaxZoneCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the tax zone', () => {
          expect(
            taxZonePersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe.each<[string, Partial<UpdateTaxZoneCommand>, unknown]>([
      ['a malformed id', { id: 'not-a-uuid' }, TaxZoneNotFoundError],
      ['a malformed store id', { storeId: 'not-a-uuid' }, TaxZoneNotFoundError],
      ['a blank name', { name: ' ' }, TaxZoneInvalidError],
    ])(
      'having %s',
      (
        _: string,
        propertiesFixture: Partial<UpdateTaxZoneCommand>,
        expected: unknown,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateTaxZoneCommandHandler.handle(
                TaxZoneCommandFixtures.buildUpdate(propertiesFixture),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          it('should not update anything', () => {
            expect(
              taxZonePersistenceOutputPortMock.update,
            ).not.toHaveBeenCalled();
          });

          it('should throw the expected error', () => {
            expect(thrown).toBeInstanceOf(expected);
          });
        });
      },
    );
  });
});
