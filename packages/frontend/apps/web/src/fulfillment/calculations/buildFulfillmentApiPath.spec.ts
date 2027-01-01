import { beforeAll, describe, expect, it } from 'vitest';

import {
  buildFulfillmentSetsApiPath,
  buildGeoZonesApiPath,
  buildServiceZonesApiPath,
  buildShippingOptionsApiPath,
  buildShippingProfilesApiPath,
  buildStockLocationsApiPath,
} from './buildFulfillmentApiPath.ts';

describe(buildFulfillmentSetsApiPath, () => {
  describe.each<[string, string, string]>([
    [
      'a plain store id',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      '/v1/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/fulfillment-sets',
    ],
    [
      'a store id with reserved characters',
      '../users',
      '/v1/stores/..%2Fusers/fulfillment-sets',
    ],
  ])('having %s', (_: string, storeIdFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildFulfillmentSetsApiPath(storeIdFixture);
      });

      it('should return the fulfillment sets API path', () => {
        expect(result).toBe(expected);
      });
    });
  });
});

describe(buildServiceZonesApiPath, () => {
  describe.each<[string, string, string, string]>([
    [
      'plain identifiers',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      '1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70',
      '/v1/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/fulfillment-sets/1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70/service-zones',
    ],
    [
      'identifiers with reserved characters',
      '../users',
      'a/b?c',
      '/v1/stores/..%2Fusers/fulfillment-sets/a%2Fb%3Fc/service-zones',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      fulfillmentSetIdFixture: string,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildServiceZonesApiPath(
            storeIdFixture,
            fulfillmentSetIdFixture,
          );
        });

        it('should return the service zones API path', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

describe(buildGeoZonesApiPath, () => {
  describe.each<[string, string, string, string, string]>([
    [
      'plain identifiers',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      '1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70',
      '2d9f8e3a-0b4c-4a5d-9e7f-3c4d5e6f7081',
      '/v1/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/fulfillment-sets/1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70/service-zones/2d9f8e3a-0b4c-4a5d-9e7f-3c4d5e6f7081/geo-zones',
    ],
    [
      'identifiers with reserved characters',
      '../users',
      'a/b?c',
      'd#e f',
      '/v1/stores/..%2Fusers/fulfillment-sets/a%2Fb%3Fc/service-zones/d%23e%20f/geo-zones',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      fulfillmentSetIdFixture: string,
      serviceZoneIdFixture: string,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGeoZonesApiPath(
            storeIdFixture,
            fulfillmentSetIdFixture,
            serviceZoneIdFixture,
          );
        });

        it('should return the geo zones API path', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

describe(buildShippingProfilesApiPath, () => {
  describe.each<[string, string, string]>([
    [
      'a plain store id',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      '/v1/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/shipping-profiles',
    ],
    [
      'a store id with reserved characters',
      '../users',
      '/v1/stores/..%2Fusers/shipping-profiles',
    ],
  ])('having %s', (_: string, storeIdFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildShippingProfilesApiPath(storeIdFixture);
      });

      it('should return the shipping profiles API path', () => {
        expect(result).toBe(expected);
      });
    });
  });
});

describe(buildShippingOptionsApiPath, () => {
  describe.each<[string, string, string, string]>([
    [
      'plain identifiers',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      '1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70',
      '/v1/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/shipping-profiles/1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70/shipping-options',
    ],
    [
      'identifiers with reserved characters',
      '../users',
      'a/b?c',
      '/v1/stores/..%2Fusers/shipping-profiles/a%2Fb%3Fc/shipping-options',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      shippingProfileIdFixture: string,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildShippingOptionsApiPath(
            storeIdFixture,
            shippingProfileIdFixture,
          );
        });

        it('should return the shipping options API path', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

describe(buildStockLocationsApiPath, () => {
  describe.each<[string, string, string]>([
    [
      'a plain store id',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      '/v1/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/stock-locations',
    ],
    [
      'a store id with reserved characters',
      '../users',
      '/v1/stores/..%2Fusers/stock-locations',
    ],
  ])('having %s', (_: string, storeIdFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildStockLocationsApiPath(storeIdFixture);
      });

      it('should return the stock locations API path', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
