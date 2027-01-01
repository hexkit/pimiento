import { describe, expect, it } from 'vitest';

import {
  fulfillmentErrorDomain,
  FulfillmentErrorReason,
  FulfillmentSetServiceClient,
  FulfillmentSetServiceService,
  GeoZoneServiceClient,
  GeoZoneServiceService,
  ServiceZoneServiceClient,
  ServiceZoneServiceService,
  ShippingOptionServiceClient,
  ShippingOptionServiceService,
  ShippingProfileServiceClient,
  ShippingProfileServiceService,
  StockLocationServiceClient,
  StockLocationServiceService,
} from './index.js';

describe(FulfillmentSetServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the FulfillmentSetService definition', () => {
        expect(FulfillmentSetServiceClient.service).toBe(
          FulfillmentSetServiceService,
        );
      });

      it.each<[string, string]>([
        [
          'createMany',
          '/fulfillment.fulfillment.v1.FulfillmentSetService/CreateMany',
        ],
        [
          'deleteMany',
          '/fulfillment.fulfillment.v1.FulfillmentSetService/DeleteMany',
        ],
        [
          'findMany',
          '/fulfillment.fulfillment.v1.FulfillmentSetService/FindMany',
        ],
        [
          'findOne',
          '/fulfillment.fulfillment.v1.FulfillmentSetService/FindOne',
        ],
        ['update', '/fulfillment.fulfillment.v1.FulfillmentSetService/Update'],
      ])('should expose %s', (method: string, path: string) => {
        expect(
          FulfillmentSetServiceClient.service[
            method as keyof typeof FulfillmentSetServiceService
          ].path,
        ).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the fulfillment set service', () => {
        expect(FulfillmentSetServiceClient.serviceName).toBe(
          'fulfillment.fulfillment.v1.FulfillmentSetService',
        );
      });
    });
  });
});

describe(ServiceZoneServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ServiceZoneService definition', () => {
        expect(ServiceZoneServiceClient.service).toBe(
          ServiceZoneServiceService,
        );
      });

      it.each<[string, string]>([
        [
          'addGeoZones',
          '/fulfillment.fulfillment.v1.ServiceZoneService/AddGeoZones',
        ],
        [
          'createMany',
          '/fulfillment.fulfillment.v1.ServiceZoneService/CreateMany',
        ],
        [
          'deleteGeoZone',
          '/fulfillment.fulfillment.v1.ServiceZoneService/DeleteGeoZone',
        ],
        [
          'deleteMany',
          '/fulfillment.fulfillment.v1.ServiceZoneService/DeleteMany',
        ],
        ['findMany', '/fulfillment.fulfillment.v1.ServiceZoneService/FindMany'],
        ['findOne', '/fulfillment.fulfillment.v1.ServiceZoneService/FindOne'],
      ])('should expose %s', (method: string, path: string) => {
        expect(
          ServiceZoneServiceClient.service[
            method as keyof typeof ServiceZoneServiceService
          ].path,
        ).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the service zone service', () => {
        expect(ServiceZoneServiceClient.serviceName).toBe(
          'fulfillment.fulfillment.v1.ServiceZoneService',
        );
      });
    });
  });
});

describe(GeoZoneServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the GeoZoneService definition', () => {
        expect(GeoZoneServiceClient.service).toBe(GeoZoneServiceService);
      });

      it.each<[keyof typeof GeoZoneServiceService, string]>([
        ['findMany', '/fulfillment.fulfillment.v1.GeoZoneService/FindMany'],
        ['findOne', '/fulfillment.fulfillment.v1.GeoZoneService/FindOne'],
      ])('should expose %s', (method, path: string) => {
        expect(GeoZoneServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the geo zone service', () => {
        expect(GeoZoneServiceClient.serviceName).toBe(
          'fulfillment.fulfillment.v1.GeoZoneService',
        );
      });
    });
  });
});

describe(ShippingOptionServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ShippingOptionService definition', () => {
        expect(ShippingOptionServiceClient.service).toBe(
          ShippingOptionServiceService,
        );
      });

      it.each<[keyof typeof ShippingOptionServiceService, string]>([
        [
          'createMany',
          '/fulfillment.fulfillment.v1.ShippingOptionService/CreateMany',
        ],
        [
          'deleteMany',
          '/fulfillment.fulfillment.v1.ShippingOptionService/DeleteMany',
        ],
        [
          'findMany',
          '/fulfillment.fulfillment.v1.ShippingOptionService/FindMany',
        ],
        [
          'findOne',
          '/fulfillment.fulfillment.v1.ShippingOptionService/FindOne',
        ],
        ['update', '/fulfillment.fulfillment.v1.ShippingOptionService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(ShippingOptionServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the shipping option service', () => {
        expect(ShippingOptionServiceClient.serviceName).toBe(
          'fulfillment.fulfillment.v1.ShippingOptionService',
        );
      });
    });
  });
});

describe(ShippingProfileServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ShippingProfileService definition', () => {
        expect(ShippingProfileServiceClient.service).toBe(
          ShippingProfileServiceService,
        );
      });

      it.each<[keyof typeof ShippingProfileServiceService, string]>([
        [
          'createMany',
          '/fulfillment.fulfillment.v1.ShippingProfileService/CreateMany',
        ],
        [
          'deleteMany',
          '/fulfillment.fulfillment.v1.ShippingProfileService/DeleteMany',
        ],
        [
          'findMany',
          '/fulfillment.fulfillment.v1.ShippingProfileService/FindMany',
        ],
        [
          'findOne',
          '/fulfillment.fulfillment.v1.ShippingProfileService/FindOne',
        ],
        ['update', '/fulfillment.fulfillment.v1.ShippingProfileService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(ShippingProfileServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the shipping profile service', () => {
        expect(ShippingProfileServiceClient.serviceName).toBe(
          'fulfillment.fulfillment.v1.ShippingProfileService',
        );
      });
    });
  });
});

describe(StockLocationServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the StockLocationService definition', () => {
        expect(StockLocationServiceClient.service).toBe(
          StockLocationServiceService,
        );
      });

      it.each<[keyof typeof StockLocationServiceService, string]>([
        [
          'createMany',
          '/fulfillment.fulfillment.v1.StockLocationService/CreateMany',
        ],
        [
          'deleteMany',
          '/fulfillment.fulfillment.v1.StockLocationService/DeleteMany',
        ],
        [
          'findMany',
          '/fulfillment.fulfillment.v1.StockLocationService/FindMany',
        ],
        ['findOne', '/fulfillment.fulfillment.v1.StockLocationService/FindOne'],
        ['update', '/fulfillment.fulfillment.v1.StockLocationService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(StockLocationServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the stock location service', () => {
        expect(StockLocationServiceClient.serviceName).toBe(
          'fulfillment.fulfillment.v1.StockLocationService',
        );
      });
    });
  });
});

describe('the fulfillment error domain', () => {
  describe('when read', () => {
    it('should be the fulfillment protobuf package', () => {
      expect(fulfillmentErrorDomain).toBe('fulfillment.fulfillment.v1');
    });
  });
});

describe('the fulfillment error reasons', () => {
  describe('when read', () => {
    it.each<[FulfillmentErrorReason, string]>([
      [
        FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
        'FULFILLMENT_DATABASE_UNAVAILABLE',
      ],
      [
        FulfillmentErrorReason.FULFILLMENT_SET_NOT_FOUND,
        'FULFILLMENT_SET_NOT_FOUND',
      ],
      [FulfillmentErrorReason.GEO_ZONE_NOT_FOUND, 'GEO_ZONE_NOT_FOUND'],
      [
        FulfillmentErrorReason.INVALID_FULFILLMENT_QUERY,
        'INVALID_FULFILLMENT_QUERY',
      ],
      [FulfillmentErrorReason.INVALID_GEO_ZONE_CODE, 'INVALID_GEO_ZONE_CODE'],
      [FulfillmentErrorReason.CURRENCY_NOT_FOUND, 'CURRENCY_NOT_FOUND'],
      [FulfillmentErrorReason.INVALID_PRICE, 'INVALID_PRICE'],
      [FulfillmentErrorReason.INVALID_STOCK_LOCATION, 'INVALID_STOCK_LOCATION'],
      [
        FulfillmentErrorReason.PRICE_SERVICE_UNAVAILABLE,
        'PRICE_SERVICE_UNAVAILABLE',
      ],
      [
        FulfillmentErrorReason.SHIPPING_OPTION_NOT_FOUND,
        'SHIPPING_OPTION_NOT_FOUND',
      ],
      [FulfillmentErrorReason.SERVICE_ZONE_NOT_FOUND, 'SERVICE_ZONE_NOT_FOUND'],
      [
        FulfillmentErrorReason.STORE_DIRECTORY_UNAVAILABLE,
        'STORE_DIRECTORY_UNAVAILABLE',
      ],
      [FulfillmentErrorReason.STOCK_LOCATION_IN_USE, 'STOCK_LOCATION_IN_USE'],
      [
        FulfillmentErrorReason.STOCK_LOCATION_NOT_FOUND,
        'STOCK_LOCATION_NOT_FOUND',
      ],
      [FulfillmentErrorReason.STORE_NOT_FOUND, 'STORE_NOT_FOUND'],
      [FulfillmentErrorReason.TOO_MANY_GEO_ZONES, 'TOO_MANY_GEO_ZONES'],
    ])('should name %s by its proto value name', (reason, name: string) => {
      expect(reason).toBe(name);
    });
  });
});
