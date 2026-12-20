import { describe, expect, it } from 'vitest';

import {
  serviceZoneErrorDomain,
  ServiceZoneErrorReason,
  ServiceZoneServiceClient,
  ServiceZoneServiceService,
} from './index.js';

describe(ServiceZoneServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the ServiceZoneService definition', () => {
        expect(ServiceZoneServiceClient.service).toBe(
          ServiceZoneServiceService,
        );
      });

      it('should expose createMany', () => {
        expect(ServiceZoneServiceClient.service.createMany.path).toBe(
          '/fulfillment.service_zone.v1.ServiceZoneService/CreateMany',
        );
      });

      it('should expose deleteMany', () => {
        expect(ServiceZoneServiceClient.service.deleteMany.path).toBe(
          '/fulfillment.service_zone.v1.ServiceZoneService/DeleteMany',
        );
      });

      it('should expose find', () => {
        expect(ServiceZoneServiceClient.service.find.path).toBe(
          '/fulfillment.service_zone.v1.ServiceZoneService/Find',
        );
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the service zone service', () => {
        expect(ServiceZoneServiceClient.serviceName).toBe(
          'fulfillment.service_zone.v1.ServiceZoneService',
        );
      });
    });
  });
});

describe('the service zone error domain', () => {
  describe('when read', () => {
    it('should be the service zone protobuf package', () => {
      expect(serviceZoneErrorDomain).toBe('fulfillment.service_zone.v1');
    });
  });
});

describe('the service zone error reasons', () => {
  describe('when read', () => {
    it.each<[ServiceZoneErrorReason, string]>([
      [
        ServiceZoneErrorReason.FULFILLMENT_SET_NOT_FOUND,
        'FULFILLMENT_SET_NOT_FOUND',
      ],
    ])('should name %s by its proto value name', (reason, name: string) => {
      expect(reason).toBe(name);
    });
  });
});
