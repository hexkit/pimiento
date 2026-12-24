import { beforeAll, describe, expect, it } from 'vitest';

import {
  CreatePrice,
  CurrencyServiceClient,
  CurrencyServiceService,
  priceErrorDomain,
  PriceErrorReason,
  PriceRegionCountryServiceClient,
  PriceRegionCountryServiceService,
  PriceRegionServiceClient,
  PriceRegionServiceService,
  PriceServiceClient,
  PriceServiceService,
  PriceSetServiceClient,
  PriceSetServiceService,
} from './index.js';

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

describe(PriceServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the PriceService definition', () => {
        expect(PriceServiceClient.service).toBe(PriceServiceService);
      });

      it('should expose findMany', () => {
        expect(PriceServiceClient.service.findMany.path).toBe(
          '/price.currency.v1.PriceService/FindMany',
        );
      });

      it('should expose findOne', () => {
        expect(PriceServiceClient.service.findOne.path).toBe(
          '/price.currency.v1.PriceService/FindOne',
        );
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the price service', () => {
        expect(PriceServiceClient.serviceName).toBe(
          'price.currency.v1.PriceService',
        );
      });
    });
  });
});

describe(PriceRegionServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the PriceRegionService definition', () => {
        expect(PriceRegionServiceClient.service).toBe(
          PriceRegionServiceService,
        );
      });

      it('should expose createMany', () => {
        expect(PriceRegionServiceClient.service.createMany.path).toBe(
          '/price.currency.v1.PriceRegionService/CreateMany',
        );
      });

      it('should expose deleteMany', () => {
        expect(PriceRegionServiceClient.service.deleteMany.path).toBe(
          '/price.currency.v1.PriceRegionService/DeleteMany',
        );
      });

      it('should expose findMany', () => {
        expect(PriceRegionServiceClient.service.findMany.path).toBe(
          '/price.currency.v1.PriceRegionService/FindMany',
        );
      });

      it('should expose findOne', () => {
        expect(PriceRegionServiceClient.service.findOne.path).toBe(
          '/price.currency.v1.PriceRegionService/FindOne',
        );
      });

      it('should expose update', () => {
        expect(PriceRegionServiceClient.service.update.path).toBe(
          '/price.currency.v1.PriceRegionService/Update',
        );
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the price region service', () => {
        expect(PriceRegionServiceClient.serviceName).toBe(
          'price.currency.v1.PriceRegionService',
        );
      });
    });
  });
});

describe(PriceRegionCountryServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the PriceRegionCountryService definition', () => {
        expect(PriceRegionCountryServiceClient.service).toBe(
          PriceRegionCountryServiceService,
        );
      });

      it('should expose findMany', () => {
        expect(PriceRegionCountryServiceClient.service.findMany.path).toBe(
          '/price.currency.v1.PriceRegionCountryService/FindMany',
        );
      });

      it('should expose findOne', () => {
        expect(PriceRegionCountryServiceClient.service.findOne.path).toBe(
          '/price.currency.v1.PriceRegionCountryService/FindOne',
        );
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the price region country service', () => {
        expect(PriceRegionCountryServiceClient.serviceName).toBe(
          'price.currency.v1.PriceRegionCountryService',
        );
      });
    });
  });
});

describe(PriceSetServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the PriceSetService definition', () => {
        expect(PriceSetServiceClient.service).toBe(PriceSetServiceService);
      });

      it('should expose createMany', () => {
        expect(PriceSetServiceClient.service.createMany.path).toBe(
          '/price.currency.v1.PriceSetService/CreateMany',
        );
      });

      it('should expose deleteMany', () => {
        expect(PriceSetServiceClient.service.deleteMany.path).toBe(
          '/price.currency.v1.PriceSetService/DeleteMany',
        );
      });

      it('should expose update', () => {
        expect(PriceSetServiceClient.service.update.path).toBe(
          '/price.currency.v1.PriceSetService/Update',
        );
      });
    });
  });

  describe('.serviceName', () => {
    describe('when read', () => {
      it('should name the price set service', () => {
        expect(PriceSetServiceClient.serviceName).toBe(
          'price.currency.v1.PriceSetService',
        );
      });
    });
  });
});

describe('the price to create message', () => {
  describe('having a value above the safe integers', () => {
    describe('when encoded and decoded', () => {
      let priceFixture: CreatePrice;
      let result: unknown;

      beforeAll(() => {
        priceFixture = {
          currencyCode: 'usd',
          decimals: 2,
          value: 9_007_199_254_740_993n,
        };

        result = CreatePrice.decode(CreatePrice.encode(priceFixture).finish());
      });

      it('should keep the exact value', () => {
        expect(result).toStrictEqual(priceFixture);
      });
    });
  });
});

describe('the price error domain', () => {
  describe('when read', () => {
    it('should be the price protobuf package', () => {
      expect(priceErrorDomain).toBe('price.currency.v1');
    });
  });
});

describe('the price error reasons', () => {
  describe('when read', () => {
    it.each<[PriceErrorReason, string]>([
      [
        PriceErrorReason.CURRENCY_CODE_ALREADY_USED,
        'CURRENCY_CODE_ALREADY_USED',
      ],
      [PriceErrorReason.CURRENCY_IN_USE, 'CURRENCY_IN_USE'],
      [PriceErrorReason.CURRENCY_NOT_FOUND, 'CURRENCY_NOT_FOUND'],
      [
        PriceErrorReason.CURRENCY_SYMBOL_ALREADY_USED,
        'CURRENCY_SYMBOL_ALREADY_USED',
      ],
      [PriceErrorReason.INVALID_CURRENCY, 'INVALID_CURRENCY'],
      [PriceErrorReason.INVALID_PRICE, 'INVALID_PRICE'],
      [PriceErrorReason.INVALID_PRICE_REGION, 'INVALID_PRICE_REGION'],
      [
        PriceErrorReason.INVALID_PRICE_REGION_QUERY,
        'INVALID_PRICE_REGION_QUERY',
      ],
      [
        PriceErrorReason.PRICE_DATABASE_UNAVAILABLE,
        'PRICE_DATABASE_UNAVAILABLE',
      ],
      [
        PriceErrorReason.PRICE_REGION_COUNTRY_ALREADY_USED,
        'PRICE_REGION_COUNTRY_ALREADY_USED',
      ],
      [PriceErrorReason.PRICE_REGION_NOT_FOUND, 'PRICE_REGION_NOT_FOUND'],
      [PriceErrorReason.PRICE_SET_NOT_FOUND, 'PRICE_SET_NOT_FOUND'],
      [
        PriceErrorReason.STORE_DIRECTORY_UNAVAILABLE,
        'STORE_DIRECTORY_UNAVAILABLE',
      ],
      [PriceErrorReason.STORE_NOT_FOUND, 'STORE_NOT_FOUND'],
    ])('should name %s by its proto value name', (reason, name: string) => {
      expect(reason).toBe(name);
    });
  });
});
