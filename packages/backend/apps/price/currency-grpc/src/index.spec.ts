import { describe, expect, it } from 'vitest';

import { CurrencyServiceClient, CurrencyServiceService } from './index.js';

describe(CurrencyServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the CurrencyService definition', () => {
        expect(CurrencyServiceClient.service).toBe(CurrencyServiceService);
      });

      it('should expose createMany', () => {
        expect(CurrencyServiceClient.service.createMany.path).toBe(
          '/price.currency.v1.CurrencyService/CreateMany',
        );
      });

      it('should expose delete', () => {
        expect(CurrencyServiceClient.service.delete.path).toBe(
          '/price.currency.v1.CurrencyService/Delete',
        );
      });

      it('should expose findMany', () => {
        expect(CurrencyServiceClient.service.findMany.path).toBe(
          '/price.currency.v1.CurrencyService/FindMany',
        );
      });

      it('should expose findOne', () => {
        expect(CurrencyServiceClient.service.findOne.path).toBe(
          '/price.currency.v1.CurrencyService/FindOne',
        );
      });

      it('should expose update', () => {
        expect(CurrencyServiceClient.service.update.path).toBe(
          '/price.currency.v1.CurrencyService/Update',
        );
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the currency service', () => {
        expect(CurrencyServiceClient.serviceName).toBe(
          'price.currency.v1.CurrencyService',
        );
      });
    });
  });
});
