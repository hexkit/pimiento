import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxClassCommandFixtures } from '../fixtures/TaxClassCommandFixtures.js';
import { TaxClassInvalidError } from '../models/TaxClassInvalidError.js';
import { TaxClassNotFoundError } from '../models/TaxClassNotFoundError.js';
import { type UpdateTaxClassCommand } from '../models/UpdateTaxClassCommand.js';
import { type TaxClassPersistenceOutputPort } from '../ports/TaxClassPersistenceOutputPort.js';
import { UpdateTaxClassCommandHandler } from './UpdateTaxClassCommandHandler.js';

describe(UpdateTaxClassCommandHandler, () => {
  let taxClassPersistenceOutputPortMock: Mocked<TaxClassPersistenceOutputPort>;
  let updateTaxClassCommandHandler: UpdateTaxClassCommandHandler;

  beforeAll(() => {
    taxClassPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    updateTaxClassCommandHandler = new UpdateTaxClassCommandHandler(
      taxClassPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateTaxClassCommand]>([
      ['every property', TaxClassCommandFixtures.anyUpdate],
      ['no property', TaxClassCommandFixtures.withoutChanges],
    ])('having %s', (_: string, commandFixture: UpdateTaxClassCommand) => {
      describe('when called', () => {
        beforeAll(async () => {
          await updateTaxClassCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the tax class', () => {
          expect(
            taxClassPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe.each<[string, Partial<UpdateTaxClassCommand>, unknown]>([
      ['a malformed id', { id: 'not-a-uuid' }, TaxClassNotFoundError],
      [
        'a malformed store id',
        { storeId: 'not-a-uuid' },
        TaxClassNotFoundError,
      ],
      ['a blank name', { name: ' ' }, TaxClassInvalidError],
    ])(
      'having %s',
      (
        _: string,
        propertiesFixture: Partial<UpdateTaxClassCommand>,
        expected: unknown,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await updateTaxClassCommandHandler.handle(
                TaxClassCommandFixtures.buildUpdate(propertiesFixture),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          it('should not update anything', () => {
            expect(
              taxClassPersistenceOutputPortMock.update,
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
