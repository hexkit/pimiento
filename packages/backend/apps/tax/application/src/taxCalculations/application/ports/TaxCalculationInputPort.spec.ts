import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { type QueryBus } from '@inversifyjs/framework-cqrs';

import { TaxableOrderFixtures } from '../../domain/fixtures/TaxableOrderFixtures.js';
import { type TaxCalculation } from '../../domain/models/TaxCalculation.js';
import { CalculateTaxesQuery } from '../models/CalculateTaxesQuery.js';
import { TaxCalculationInputPort } from './TaxCalculationInputPort.js';

describe(TaxCalculationInputPort, () => {
  let queryBusMock: Mocked<QueryBus>;
  let taxCalculationInputPort: TaxCalculationInputPort;

  beforeAll(() => {
    queryBusMock = { send: vitest.fn() } as Partial<
      Mocked<QueryBus>
    > as Mocked<QueryBus>;

    taxCalculationInputPort = new TaxCalculationInputPort(queryBusMock);
  });

  describe('.calculate', () => {
    describe('having an order', () => {
      describe('when called', () => {
        let taxCalculationFixture: TaxCalculation;
        let result: unknown;

        beforeAll(async () => {
          taxCalculationFixture = {
            lines: [],
            taxRequirements: [],
            totals: null,
          };
          queryBusMock.send.mockResolvedValueOnce(taxCalculationFixture);

          result = await taxCalculationInputPort.calculate(
            'store',
            TaxableOrderFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call queryBus.send()', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CalculateTaxesQuery({
              order: TaxableOrderFixtures.any,
              storeId: 'store',
            }),
          );
        });

        it('should return the calculation', () => {
          expect(result).toBe(taxCalculationFixture);
        });
      });
    });
  });
});
