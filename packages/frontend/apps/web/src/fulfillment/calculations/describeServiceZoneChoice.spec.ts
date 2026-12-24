import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.ts';
import { describeServiceZoneChoice } from './describeServiceZoneChoice.ts';

describe(describeServiceZoneChoice, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = describeServiceZoneChoice(
        ShippingOptionFixtures.anyServiceZoneChoice,
      );
    });

    it('should return the fulfillment set name and the service zone name', () => {
      expect(result).toBe(
        `${ShippingOptionFixtures.anyServiceZoneChoice.fulfillmentSetName} · ${ShippingOptionFixtures.anyServiceZoneChoice.name}`,
      );
    });
  });
});
