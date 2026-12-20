import { describe, expect, it } from 'vitest';

import {
  fulfillmentSetErrorDomain,
  FulfillmentSetErrorReason,
  FulfillmentSetServiceClient,
  FulfillmentSetServiceService,
} from './index.js';

describe(FulfillmentSetServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the FulfillmentSetService definition', () => {
        expect(FulfillmentSetServiceClient.service).toBe(
          FulfillmentSetServiceService,
        );
      });

      it('should expose createMany', () => {
        expect(FulfillmentSetServiceClient.service.createMany.path).toBe(
          '/fulfillment.fulfillment_set.v1.FulfillmentSetService/CreateMany',
        );
      });

      it('should expose deleteMany', () => {
        expect(FulfillmentSetServiceClient.service.deleteMany.path).toBe(
          '/fulfillment.fulfillment_set.v1.FulfillmentSetService/DeleteMany',
        );
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the fulfillment set service', () => {
        expect(FulfillmentSetServiceClient.serviceName).toBe(
          'fulfillment.fulfillment_set.v1.FulfillmentSetService',
        );
      });
    });
  });
});

describe('the fulfillment set error domain', () => {
  describe('when read', () => {
    it('should be the fulfillment set protobuf package', () => {
      expect(fulfillmentSetErrorDomain).toBe('fulfillment.fulfillment_set.v1');
    });
  });
});

describe('the fulfillment set error reasons', () => {
  describe('when read', () => {
    it.each<[FulfillmentSetErrorReason, string]>([
      [
        FulfillmentSetErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
        'FULFILLMENT_DATABASE_UNAVAILABLE',
      ],
      [
        FulfillmentSetErrorReason.STORE_DIRECTORY_UNAVAILABLE,
        'STORE_DIRECTORY_UNAVAILABLE',
      ],
      [FulfillmentSetErrorReason.STORE_NOT_FOUND, 'STORE_NOT_FOUND'],
    ])('should name %s by its proto value name', (reason, name: string) => {
      expect(reason).toBe(name);
    });
  });
});
