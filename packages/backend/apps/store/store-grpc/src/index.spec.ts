import { describe, expect, it } from 'vitest';

import { StoreServiceClient, StoreServiceService } from './index.js';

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
