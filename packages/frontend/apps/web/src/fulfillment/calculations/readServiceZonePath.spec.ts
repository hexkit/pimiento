import { beforeAll, describe, expect, it } from 'vitest';

import { type ServiceZonePath } from '../models/ServiceZonePath.ts';
import { readServiceZonePath } from './readServiceZonePath.ts';

describe(readServiceZonePath, () => {
  describe('having a form with every identifier', () => {
    let formDataFixture: FormData;

    beforeAll(() => {
      formDataFixture = new FormData();
      formDataFixture.set(
        'fulfillmentSetId',
        '1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70',
      );
      formDataFixture.set(
        'serviceZoneId',
        '2d9f8e3a-0b4c-4a5d-9e7f-3c4d5e6f7081',
      );
      formDataFixture.set('storeId', '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f');
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readServiceZonePath(formDataFixture);
      });

      it('should return the service zone path', () => {
        const expected: ServiceZonePath = {
          fulfillmentSetId: '1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70',
          serviceZoneId: '2d9f8e3a-0b4c-4a5d-9e7f-3c4d5e6f7081',
          storeId: '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having an empty form', () => {
    let formDataFixture: FormData;

    beforeAll(() => {
      formDataFixture = new FormData();
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readServiceZonePath(formDataFixture);
      });

      it('should return empty identifiers', () => {
        const expected: ServiceZonePath = {
          fulfillmentSetId: '',
          serviceZoneId: '',
          storeId: '',
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
