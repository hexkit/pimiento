import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxRelationFixtures } from '../../domain/fixtures/TaxRelationFixtures.js';
import { type Tax } from '../../domain/models/Tax.js';
import { TaxCommandFixtures } from '../fixtures/TaxCommandFixtures.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { TaxInvalidError } from '../models/TaxInvalidError.js';
import { TaxNotFoundError } from '../models/TaxNotFoundError.js';
import { type UpdateTaxCommand } from '../models/UpdateTaxCommand.js';
import { type TaxPersistenceOutputPort } from '../ports/TaxPersistenceOutputPort.js';
import { type TaxReferenceChecker } from '../services/TaxReferenceChecker.js';
import { UpdateTaxCommandHandler } from './UpdateTaxCommandHandler.js';

describe(UpdateTaxCommandHandler, () => {
  let taxReferenceCheckerMock: Mocked<TaxReferenceChecker>;
  let taxPersistenceOutputPortMock: Mocked<TaxPersistenceOutputPort>;
  let updateTaxCommandHandler: UpdateTaxCommandHandler;

  beforeAll(() => {
    taxReferenceCheckerMock = {
      checkRelations: vitest.fn(),
      checkTaxZoneIds: vitest.fn(),
    } as Partial<Mocked<TaxReferenceChecker>> as Mocked<TaxReferenceChecker>;
    taxPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateTaxCommandHandler = new UpdateTaxCommandHandler(
      taxPersistenceOutputPortMock,
      taxReferenceCheckerMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateTaxCommand]>([
      ['every property', TaxCommandFixtures.anyUpdate],
      ['no property', TaxCommandFixtures.withoutChanges],
    ])('having %s', (_: string, commandFixture: UpdateTaxCommand) => {
      describe('when called', () => {
        beforeAll(async () => {
          await updateTaxCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the tax', () => {
          expect(
            taxPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe.each<[string, Partial<UpdateTaxCommand>, unknown]>([
      ['a malformed id', { id: 'not-a-uuid' }, TaxNotFoundError],
      ['a malformed store id', { storeId: 'not-a-uuid' }, TaxNotFoundError],
      ['a blank name', { name: ' ' }, TaxInvalidError],
    ])(
      'having %s',
      (
        _: string,
        propertiesFixture: Partial<UpdateTaxCommand>,
        expected: unknown,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateTaxCommandHandler.handle(
                TaxCommandFixtures.buildUpdate(propertiesFixture),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          it('should not update anything', () => {
            expect(taxPersistenceOutputPortMock.update).not.toHaveBeenCalled();
          });

          it('should throw the expected error', () => {
            expect(thrown).toBeInstanceOf(expected);
          });
        });
      },
    );

    describe('having relations', () => {
      describe('when called, and the tax is for each line', () => {
        beforeAll(async () => {
          taxPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            TaxFixtures.any,
          );

          await updateTaxCommandHandler.handle(
            TaxCommandFixtures.buildUpdate({
              relations: [TaxRelationFixtures.any],
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should check the relations', () => {
          expect(
            taxReferenceCheckerMock.checkRelations,
          ).toHaveBeenCalledExactlyOnceWith(TaxFixtures.any.storeId, [
            TaxRelationFixtures.any,
          ]);
        });

        it('should update the tax', () => {
          expect(
            taxPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxCommandFixtures.buildUpdate({
              relations: [TaxRelationFixtures.any],
            }),
          );
        });
      });

      describe.each<[string, Tax | null, (error: unknown) => boolean]>([
        ['the tax does not exist', null, TaxNotFoundError.is],
        [
          'the tax is for the whole order',
          TaxFixtures.withScopeOrder,
          TaxInvalidError.is,
        ],
      ])(
        'when called, and %s',
        (
          _: string,
          taxFixture: Tax | null,
          isExpectedError: (error: unknown) => boolean,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            taxPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
              taxFixture,
            );

            try {
              await updateTaxCommandHandler.handle(
                TaxCommandFixtures.buildUpdate({
                  relations: [TaxRelationFixtures.any],
                }),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not update anything', () => {
            expect(taxPersistenceOutputPortMock.update).not.toHaveBeenCalled();
          });

          it('should throw the expected error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });
        },
      );
    });
  });
});
