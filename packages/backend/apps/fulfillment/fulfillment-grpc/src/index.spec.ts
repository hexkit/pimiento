import { describe, expect, it } from 'vitest';

import {
  fulfillmentErrorDomain,
  FulfillmentErrorReason,
  FulfillmentSetServiceClient,
  FulfillmentSetServiceService,
  ServiceZoneServiceClient,
  ServiceZoneServiceService,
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
        ['search', '/fulfillment.fulfillment.v1.FulfillmentSetService/Search'],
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
        ['find', '/fulfillment.fulfillment.v1.ServiceZoneService/Find'],
        ['search', '/fulfillment.fulfillment.v1.ServiceZoneService/Search'],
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
      [FulfillmentErrorReason.SERVICE_ZONE_NOT_FOUND, 'SERVICE_ZONE_NOT_FOUND'],
      [
        FulfillmentErrorReason.STORE_DIRECTORY_UNAVAILABLE,
        'STORE_DIRECTORY_UNAVAILABLE',
      ],
      [FulfillmentErrorReason.STORE_NOT_FOUND, 'STORE_NOT_FOUND'],
      [FulfillmentErrorReason.TOO_MANY_GEO_ZONES, 'TOO_MANY_GEO_ZONES'],
    ])('should name %s by its proto value name', (reason, name: string) => {
      expect(reason).toBe(name);
    });
  });
});
