import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { buildHttpServiceZone } from './buildHttpServiceZone.js';

describe(buildHttpServiceZone, () => {
  describe('having a service zone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpServiceZone([FulfillmentFixtures.anyServiceZone]);
      });

      it('should return the fulfillment set id, the id and the name', () => {
        expect(result).toStrictEqual({
          fulfillmentSetId: FulfillmentFixtures.anyServiceZone.fulfillmentSetId,
          id: FulfillmentFixtures.anyServiceZone.id,
          name: FulfillmentFixtures.anyServiceZone.name,
        });
      });
    });
  });

  describe('having no service zones', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpServiceZone([]);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The service zone service answered without a service zone'),
        );
      });
    });
  });
});
