import { describe, expect, it } from 'vitest';

import {
  storeErrorDomain,
  StoreErrorReason,
  StoreServiceClient,
  StoreServiceService,
} from './index.js';

describe(StoreServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the StoreService definition', () => {
        expect(StoreServiceClient.service).toBe(StoreServiceService);
      });

      it.each<[keyof typeof StoreServiceService, string]>([
        ['create', '/store.store.v1.StoreService/Create'],
        ['delete', '/store.store.v1.StoreService/Delete'],
        ['find', '/store.store.v1.StoreService/Find'],
        ['get', '/store.store.v1.StoreService/Get'],
        ['update', '/store.store.v1.StoreService/Update'],
      ])('should expose %s', (method, path: string) => {
        expect(StoreServiceClient.service[method].path).toBe(path);
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the store service', () => {
        expect(StoreServiceClient.serviceName).toBe(
          'store.store.v1.StoreService',
        );
      });
    });
  });
});

describe('the store error domain', () => {
  describe('when read', () => {
    it('should be the store protobuf package', () => {
      expect(storeErrorDomain).toBe('store.store.v1');
    });
  });
});

describe('the store error reasons', () => {
  describe('when read', () => {
    it.each<[StoreErrorReason, string]>([
      [StoreErrorReason.INVALID_STORE, 'INVALID_STORE'],
      [
        StoreErrorReason.STORE_DATABASE_UNAVAILABLE,
        'STORE_DATABASE_UNAVAILABLE',
      ],
      [StoreErrorReason.STORE_NAME_ALREADY_USED, 'STORE_NAME_ALREADY_USED'],
      [StoreErrorReason.STORE_NOT_FOUND, 'STORE_NOT_FOUND'],
    ])('should name %s by its proto value name', (reason, name: string) => {
      expect(reason).toBe(name);
    });
  });
});
