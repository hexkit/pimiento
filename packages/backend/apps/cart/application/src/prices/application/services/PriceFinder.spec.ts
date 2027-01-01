import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { type PriceDirectoryOutputPort } from '../ports/PriceDirectoryOutputPort.js';
import { PriceFinder } from './PriceFinder.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(PriceFinder, () => {
  let priceDirectoryOutputPortMock: Mocked<PriceDirectoryOutputPort>;
  let priceFinder: PriceFinder;

  beforeAll(() => {
    priceDirectoryOutputPortMock = {
      findCurrencies: vitest.fn(),
      findPriceRegionCountries: vitest.fn(),
      findPriceRegions: vitest.fn(),
      findPrices: vitest.fn(),
    };
    priceFinder = new PriceFinder(priceDirectoryOutputPortMock);
  });

  describe('.findByPriceSetId', () => {
    describe('having two prices of one price set and one of another', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceDirectoryOutputPortMock.findPrices.mockResolvedValueOnce([
            PriceFixtures.ofProductVariant,
            PriceFixtures.ofShippingOption,
            PriceFixtures.ofProductVariant,
          ]);
          result = await priceFinder.findByPriceSetId(
            new Set(['a', 'b']),
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the prices', () => {
          expect(
            priceDirectoryOutputPortMock.findPrices,
          ).toHaveBeenCalledExactlyOnceWith(['a', 'b'], DEADLINE_FIXTURE);
        });

        it('should return the prices of each price set', () => {
          expect(result).toStrictEqual(
            new Map([
              [
                PriceFixtures.ofProductVariant.priceSetId,
                [
                  PriceFixtures.ofProductVariant,
                  PriceFixtures.ofProductVariant,
                ],
              ],
              [
                PriceFixtures.ofShippingOption.priceSetId,
                [PriceFixtures.ofShippingOption],
              ],
            ]),
          );
        });
      });
    });
  });
});
