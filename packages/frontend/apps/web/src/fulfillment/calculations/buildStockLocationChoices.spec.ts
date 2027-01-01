import { beforeAll, describe, expect, it } from 'vitest';

import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { buildStockLocationChoices } from './buildStockLocationChoices.ts';

describe(buildStockLocationChoices, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildStockLocationChoices([StockLocationFixtures.any]);
    });

    it('should return a choice with the name and the street of each stock location', () => {
      expect(result).toStrictEqual([
        {
          label: 'Bilbao warehouse · Muelle de Uribitarte 1',
          value: StockLocationFixtures.any.id,
        },
      ]);
    });
  });
});
