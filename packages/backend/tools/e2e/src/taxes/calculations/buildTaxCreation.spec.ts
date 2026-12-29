import { beforeAll, describe, expect, it } from 'vitest';

import { buildTaxCreation } from './buildTaxCreation.js';

describe(buildTaxCreation, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildTaxCreation('Spanish VAT', 'tax-zone-id', 'line');
    });

    it('should return a tax the buyer pays where the order is delivered', () => {
      expect(result).toStrictEqual({
        effect: 'charge',
        name: 'Spanish VAT',
        place: 'destination',
        rounding: { level: 'line', mode: 'half-up' },
        scope: 'line',
        taxZoneId: 'tax-zone-id',
      });
    });
  });
});
