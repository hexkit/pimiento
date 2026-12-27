import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxRequirementCommandFixtures } from '../fixtures/TaxRequirementCommandFixtures.js';
import { TaxRequirementInvalidError } from '../models/TaxRequirementInvalidError.js';
import { TaxRequirementNotFoundError } from '../models/TaxRequirementNotFoundError.js';
import { type UpdateTaxRequirementCommand } from '../models/UpdateTaxRequirementCommand.js';
import { type TaxRequirementPersistenceOutputPort } from '../ports/TaxRequirementPersistenceOutputPort.js';
import { UpdateTaxRequirementCommandHandler } from './UpdateTaxRequirementCommandHandler.js';

describe(UpdateTaxRequirementCommandHandler, () => {
  let taxRequirementPersistenceOutputPortMock: Mocked<TaxRequirementPersistenceOutputPort>;
  let updateTaxRequirementCommandHandler: UpdateTaxRequirementCommandHandler;

  beforeAll(() => {
    taxRequirementPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateTaxRequirementCommandHandler = new UpdateTaxRequirementCommandHandler(
      taxRequirementPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateTaxRequirementCommand]>([
      ['every property', TaxRequirementCommandFixtures.anyUpdate],
      ['no property', TaxRequirementCommandFixtures.withoutChanges],
    ])(
      'having %s',
      (_: string, commandFixture: UpdateTaxRequirementCommand) => {
        describe('when called', () => {
          beforeAll(async () => {
            await updateTaxRequirementCommandHandler.handle(commandFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should update the tax requirement', () => {
            expect(
              taxRequirementPersistenceOutputPortMock.update,
            ).toHaveBeenCalledExactlyOnceWith(commandFixture);
          });
        });
      },
    );

    describe.each<[string, Partial<UpdateTaxRequirementCommand>, unknown]>([
      ['a malformed id', { id: 'not-a-uuid' }, TaxRequirementNotFoundError],
      [
        'a malformed store id',
        { storeId: 'not-a-uuid' },
        TaxRequirementNotFoundError,
      ],
      ['a blank name', { name: ' ' }, TaxRequirementInvalidError],
    ])(
      'having %s',
      (
        _: string,
        propertiesFixture: Partial<UpdateTaxRequirementCommand>,
        expected: unknown,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateTaxRequirementCommandHandler.handle(
                TaxRequirementCommandFixtures.buildUpdate(propertiesFixture),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          it('should not update anything', () => {
            expect(
              taxRequirementPersistenceOutputPortMock.update,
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
