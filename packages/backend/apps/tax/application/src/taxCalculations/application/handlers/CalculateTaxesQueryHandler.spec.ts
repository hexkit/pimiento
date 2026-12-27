import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { type TaxSchedulePersistenceOutputPort } from '../../../taxSchedules/application/ports/TaxSchedulePersistenceOutputPort.js';
import { describeTaxedLines } from '../../domain/fixtures/describeTaxedLines.js';
import { TaxableOrderFixtures } from '../../domain/fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../../domain/fixtures/TaxScheduleFixtures.js';
import { type TaxableOrder } from '../../domain/models/TaxableOrder.js';
import { TaxableOrderInvalidError } from '../../domain/models/TaxableOrderInvalidError.js';
import { type TaxCalculation } from '../../domain/models/TaxCalculation.js';
import { CalculateTaxesQuery } from '../models/CalculateTaxesQuery.js';
import { CalculateTaxesQueryHandler } from './CalculateTaxesQueryHandler.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(CalculateTaxesQueryHandler, () => {
  let taxSchedulePersistenceOutputPortMock: Mocked<TaxSchedulePersistenceOutputPort>;
  let calculateTaxesQueryHandler: CalculateTaxesQueryHandler;

  beforeAll(() => {
    taxSchedulePersistenceOutputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    calculateTaxesQueryHandler = new CalculateTaxesQueryHandler(
      taxSchedulePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having an order of a store with taxes', () => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(async () => {
          taxSchedulePersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            TaxScheduleFixtures.withSpainAndFrance,
          );

          result = await calculateTaxesQueryHandler.handle(
            new CalculateTaxesQuery({
              order: TaxableOrderFixtures.any,
              storeId: STORE_ID_FIXTURE.toUpperCase(),
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxSchedulePersistenceOutputPort.findOne()', () => {
          expect(
            taxSchedulePersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { storeIds: [STORE_ID_FIXTURE] },
            validOn: '2026-12-26',
          });
        });

        it('should return its taxes', () => {
          expect(describeTaxedLines(result)).toStrictEqual({
            item: ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
          });
        });
      });
    });

    describe('having an order of a store without tax records', () => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(async () => {
          taxSchedulePersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await calculateTaxesQueryHandler.handle(
            new CalculateTaxesQuery({
              order: TaxableOrderFixtures.any,
              storeId: STORE_ID_FIXTURE,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no taxes', () => {
          expect(describeTaxedLines(result)).toStrictEqual({
            item: ['100.00 -> 100.00'],
          });
        });
      });
    });

    describe.each<[string, string, TaxableOrder]>([
      ['a malformed store id', 'not-a-uuid', TaxableOrderFixtures.any],
      [
        'an invalid order',
        STORE_ID_FIXTURE,
        TaxableOrderFixtures.buildOrder([]),
      ],
    ])(
      'having %s',
      (_: string, storeIdFixture: string, orderFixture: TaxableOrder) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await calculateTaxesQueryHandler.handle(
                new CalculateTaxesQuery({
                  order: orderFixture,
                  storeId: storeIdFixture,
                }),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          it('should not call taxSchedulePersistenceOutputPort.findOne()', () => {
            expect(
              taxSchedulePersistenceOutputPortMock.findOne,
            ).not.toHaveBeenCalled();
          });

          it('should throw a TaxableOrderInvalidError', () => {
            expect(TaxableOrderInvalidError.is(thrown)).toBe(true);
          });
        });
      },
    );
  });
});
