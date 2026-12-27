import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxRequirementFixtures } from '../fixtures/TaxRequirementFixtures.js';
import { DeleteManyTaxRequirementCommand } from '../models/DeleteManyTaxRequirementCommand.js';
import { TaxRequirementFindQuery } from '../models/TaxRequirementFindQuery.js';
import { TaxRequirementNotFoundError } from '../models/TaxRequirementNotFoundError.js';
import { type TaxRequirementPersistenceOutputPort } from '../ports/TaxRequirementPersistenceOutputPort.js';
import { DeleteManyTaxRequirementCommandHandler } from './DeleteManyTaxRequirementCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = TaxRequirementFixtures.any.storeId,
): DeleteManyTaxRequirementCommand {
  return new DeleteManyTaxRequirementCommand({ ids, storeId });
}

describe(DeleteManyTaxRequirementCommandHandler, () => {
  let taxRequirementPersistenceOutputPortMock: Mocked<TaxRequirementPersistenceOutputPort>;
  let deleteManyTaxRequirementCommandHandler: DeleteManyTaxRequirementCommandHandler;

  beforeAll(() => {
    taxRequirementPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyTaxRequirementCommandHandler =
      new DeleteManyTaxRequirementCommandHandler(
        taxRequirementPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having tax requirements of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyTaxRequirementCommand;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            TaxRequirementFixtures.any.id,
            TaxRequirementFixtures.any.id.toUpperCase(),
          ]);

          taxRequirementPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [TaxRequirementFixtures.any],
          );

          await deleteManyTaxRequirementCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the tax requirements in the store', () => {
          expect(
            taxRequirementPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxRequirementFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call taxRequirementPersistenceOutputPort.deleteMany()', () => {
          expect(
            taxRequirementPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await deleteManyTaxRequirementCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        it('should not call taxRequirementPersistenceOutputPort.deleteMany()', () => {
          expect(
            taxRequirementPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, DeleteManyTaxRequirementCommand]>([
      ['a malformed id', buildCommandFixture(['not-a-uuid'])],
      [
        'a malformed store id',
        buildCommandFixture([TaxRequirementFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'an id that is not of the store',
        buildCommandFixture([
          TaxRequirementFixtures.any.id,
          'ffffffff-0000-4000-8000-000000000000',
        ]),
      ],
    ])(
      'having %s',
      (_: string, commandFixture: DeleteManyTaxRequirementCommand) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            taxRequirementPersistenceOutputPortMock.findMany.mockResolvedValue([
              TaxRequirementFixtures.any,
            ]);

            try {
              await deleteManyTaxRequirementCommandHandler.handle(
                commandFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should not call taxRequirementPersistenceOutputPort.deleteMany()', () => {
            expect(
              taxRequirementPersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should throw a TaxRequirementNotFoundError', () => {
            expect(TaxRequirementNotFoundError.is(thrown)).toBe(true);
          });
        });
      },
    );
  });
});
