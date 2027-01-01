import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Logger } from '@inversifyjs/logger';
import {
  AccessTokenServiceClient,
  UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import {
  CartServiceClient,
  CartShippingOptionServiceClient,
} from '@pimiento/backend-cart-grpc';
import {
  FulfillmentSetServiceClient,
  GeoZoneServiceClient,
  ServiceZoneServiceClient,
  ShippingOptionServiceClient,
  ShippingProfileServiceClient,
  StockLocationServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import {
  CurrencyServiceClient,
  PriceRegionCountryServiceClient,
  PriceRegionServiceClient,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import {
  IndexedProductServiceClient,
  ProductServiceClient,
  ProductCategoryServiceClient,
  ProductOptionServiceClient,
  ProductTagServiceClient,
  ProductTypeServiceClient,
  ProductVariantServiceClient,
  PublishedProductServiceClient,
  PublishedProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';
import {
  StoreManagerServiceClient,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import {
  TaxClassServiceClient,
  TaxRequirementServiceClient,
  TaxRuleServiceClient,
  TaxServiceClient,
  TaxZoneServiceClient,
} from '@pimiento/backend-tax-grpc';
import { type Container, type Newable } from 'inversify';

import { CartHttpController } from '../../carts/adapter/http/controllers/CartHttpController.js';
import { CartItemHttpController } from '../../carts/adapter/http/controllers/CartItemHttpController.js';
import { CartShippingMethodHttpController } from '../../carts/adapter/http/controllers/CartShippingMethodHttpController.js';
import { CartShippingOptionHttpController } from '../../carts/adapter/http/controllers/CartShippingOptionHttpController.js';
import { HttpEnvironmentService } from '../../env/application/services/HttpEnvironmentService.js';
import { FulfillmentSetHttpController } from '../../fulfillment/adapter/http/controllers/FulfillmentSetHttpController.js';
import { GeoZoneHttpController } from '../../fulfillment/adapter/http/controllers/GeoZoneHttpController.js';
import { ServiceZoneHttpController } from '../../fulfillment/adapter/http/controllers/ServiceZoneHttpController.js';
import { ShippingOptionHttpController } from '../../fulfillment/adapter/http/controllers/ShippingOptionHttpController.js';
import { ShippingProfileHttpController } from '../../fulfillment/adapter/http/controllers/ShippingProfileHttpController.js';
import { StockLocationHttpController } from '../../fulfillment/adapter/http/controllers/StockLocationHttpController.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { CurrencyHttpController } from '../../prices/adapter/http/controllers/CurrencyHttpController.js';
import { PriceRegionHttpController } from '../../prices/adapter/http/controllers/PriceRegionHttpController.js';
import { StoreCountryHttpController } from '../../prices/adapter/http/controllers/StoreCountryHttpController.js';
import { ProblemHttpErrorFilter } from '../../problems/adapter/http/filters/ProblemHttpErrorFilter.js';
import { ProductCategoryHttpController } from '../../products/adapter/http/controllers/ProductCategoryHttpController.js';
import { ProductHttpController } from '../../products/adapter/http/controllers/ProductHttpController.js';
import { ProductOptionHttpController } from '../../products/adapter/http/controllers/ProductOptionHttpController.js';
import { ProductSearchHttpController } from '../../products/adapter/http/controllers/ProductSearchHttpController.js';
import { ProductTagHttpController } from '../../products/adapter/http/controllers/ProductTagHttpController.js';
import { ProductTypeHttpController } from '../../products/adapter/http/controllers/ProductTypeHttpController.js';
import { ProductVariantHttpController } from '../../products/adapter/http/controllers/ProductVariantHttpController.js';
import { PublishedProductHttpController } from '../../products/adapter/http/controllers/PublishedProductHttpController.js';
import { PublishedProductVariantHttpController } from '../../products/adapter/http/controllers/PublishedProductVariantHttpController.js';
import { StoreHttpController } from '../../stores/adapter/http/controllers/StoreHttpController.js';
import { StoreManagerHttpController } from '../../stores/adapter/http/controllers/StoreManagerHttpController.js';
import { TaxClassHttpController } from '../../taxes/adapter/http/controllers/TaxClassHttpController.js';
import { TaxHttpController } from '../../taxes/adapter/http/controllers/TaxHttpController.js';
import { TaxRequirementHttpController } from '../../taxes/adapter/http/controllers/TaxRequirementHttpController.js';
import { TaxRuleHttpController } from '../../taxes/adapter/http/controllers/TaxRuleHttpController.js';
import { TaxZoneHttpController } from '../../taxes/adapter/http/controllers/TaxZoneHttpController.js';
import { AuthenticationHttpController } from '../../users/adapter/http/controllers/AuthenticationHttpController.js';
import { EmailVerificationHttpController } from '../../users/adapter/http/controllers/EmailVerificationHttpController.js';
import { EmailVerificationRequestHttpController } from '../../users/adapter/http/controllers/EmailVerificationRequestHttpController.js';
import { PasswordResetHttpController } from '../../users/adapter/http/controllers/PasswordResetHttpController.js';
import { PasswordResetRequestHttpController } from '../../users/adapter/http/controllers/PasswordResetRequestHttpController.js';
import { UserHttpController } from '../../users/adapter/http/controllers/UserHttpController.js';
import { buildHttpContainer } from './buildHttpContainer.js';

const { envFileMock } = vitest.hoisted(() => ({
  envFileMock: vitest.fn(),
}));

vitest.mock(import('@inversifyjs/config-dotenv'), () => ({
  envFile: envFileMock,
}));

const ENV_FILE_FIXTURE: Readonly<Record<string, string>> = {
  PIMIENTO_HTTP_ALLOWED_ORIGINS: 'https://app.example.com',
  PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
  PIMIENTO_HTTP_CART_GRPC_ADDRESS: '127.0.0.1:50057',
  PIMIENTO_HTTP_FORWARDING_SECRETS: 'storefront-forwarding-secret-0123456789',
  PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS: '127.0.0.1:50051',
  PIMIENTO_HTTP_HOST: '127.0.0.1',
  PIMIENTO_HTTP_PORT: '20021',
  PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
  PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: '127.0.0.1:50055',
  PIMIENTO_HTTP_STORE_GRPC_ADDRESS: '127.0.0.1:50054',
  PIMIENTO_HTTP_TAX_GRPC_ADDRESS: '127.0.0.1:50056',
  PIMIENTO_HTTP_TRUST_PROXY_HOPS: '1',
};
const PROCESS_ENVIRONMENT_FIXTURE: Readonly<Record<string, string>> = {
  PIMIENTO_HTTP_ALLOWED_ORIGINS: 'https://shop.example.com',
  PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: 'auth-grpc.internal:50053',
  PIMIENTO_HTTP_CART_GRPC_ADDRESS: 'cart-grpc.internal:50057',
  PIMIENTO_HTTP_FORWARDING_SECRETS: 'process-forwarding-secret-0123456789',
  PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS: 'fulfillment-grpc.internal:50051',
  PIMIENTO_HTTP_HOST: '0.0.0.0',
  PIMIENTO_HTTP_PORT: '8999',
  PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: 'price-grpc.internal:50052',
  PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: 'product-grpc.internal:50055',
  PIMIENTO_HTTP_STORE_GRPC_ADDRESS: 'store-grpc.internal:50054',
  PIMIENTO_HTTP_TAX_GRPC_ADDRESS: 'tax-grpc.internal:50056',
  PIMIENTO_HTTP_TRUST_PROXY_HOPS: '2',
};

function stubProcessEnvironment(): void {
  for (const [name, value] of Object.entries(PROCESS_ENVIRONMENT_FIXTURE)) {
    vitest.stubEnv(name, value);
  }
}

describe(buildHttpContainer, () => {
  describe('having a .env file', () => {
    let loggerMock: Mocked<Pick<Logger, 'error'>>;
    let container: Container;

    beforeAll(async () => {
      stubProcessEnvironment();

      envFileMock.mockReturnValueOnce({
        load: async (): Promise<Record<string, string>> => ({
          ...ENV_FILE_FIXTURE,
        }),
      });

      loggerMock = {
        error: vitest.fn(),
      };

      container = await buildHttpContainer(loggerMock as unknown as Logger);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should call envFile()', () => {
      expect(envFileMock).toHaveBeenCalledExactlyOnceWith();
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerMock);
    });

    it.each<[string, Newable<object>]>([
      ['AccessTokenServiceClient', AccessTokenServiceClient],
      ['AuthenticationHttpController', AuthenticationHttpController],
      ['CartHttpController', CartHttpController],
      ['CartItemHttpController', CartItemHttpController],
      ['CartServiceClient', CartServiceClient],
      ['CartShippingMethodHttpController', CartShippingMethodHttpController],
      ['CartShippingOptionHttpController', CartShippingOptionHttpController],
      ['CartShippingOptionServiceClient', CartShippingOptionServiceClient],
      ['CurrencyHttpController', CurrencyHttpController],
      ['CurrencyServiceClient', CurrencyServiceClient],
      ['EmailVerificationHttpController', EmailVerificationHttpController],
      [
        'EmailVerificationRequestHttpController',
        EmailVerificationRequestHttpController,
      ],
      ['FulfillmentSetHttpController', FulfillmentSetHttpController],
      ['FulfillmentSetServiceClient', FulfillmentSetServiceClient],
      ['GeoZoneServiceClient', GeoZoneServiceClient],
      ['GeoZoneHttpController', GeoZoneHttpController],
      ['PasswordResetHttpController', PasswordResetHttpController],
      [
        'PasswordResetRequestHttpController',
        PasswordResetRequestHttpController,
      ],
      ['PriceRegionCountryServiceClient', PriceRegionCountryServiceClient],
      ['PriceRegionHttpController', PriceRegionHttpController],
      ['PriceRegionServiceClient', PriceRegionServiceClient],
      ['PriceServiceClient', PriceServiceClient],
      ['ProblemHttpErrorFilter', ProblemHttpErrorFilter],
      ['ProductHttpController', ProductHttpController],
      ['ProductServiceClient', ProductServiceClient],
      ['ProductCategoryHttpController', ProductCategoryHttpController],
      ['ProductCategoryServiceClient', ProductCategoryServiceClient],
      ['ProductOptionHttpController', ProductOptionHttpController],
      ['IndexedProductServiceClient', IndexedProductServiceClient],
      ['ProductOptionServiceClient', ProductOptionServiceClient],
      ['ProductSearchHttpController', ProductSearchHttpController],
      ['ProductTagHttpController', ProductTagHttpController],
      ['ProductTagServiceClient', ProductTagServiceClient],
      ['ProductTypeHttpController', ProductTypeHttpController],
      ['ProductTypeServiceClient', ProductTypeServiceClient],
      ['ProductVariantHttpController', ProductVariantHttpController],
      ['ProductVariantServiceClient', ProductVariantServiceClient],
      ['PublishedProductHttpController', PublishedProductHttpController],
      ['PublishedProductServiceClient', PublishedProductServiceClient],
      [
        'PublishedProductVariantHttpController',
        PublishedProductVariantHttpController,
      ],
      [
        'PublishedProductVariantServiceClient',
        PublishedProductVariantServiceClient,
      ],
      ['ServiceZoneHttpController', ServiceZoneHttpController],
      ['ServiceZoneServiceClient', ServiceZoneServiceClient],
      ['ShippingOptionHttpController', ShippingOptionHttpController],
      ['ShippingOptionServiceClient', ShippingOptionServiceClient],
      ['ShippingProfileHttpController', ShippingProfileHttpController],
      ['ShippingProfileServiceClient', ShippingProfileServiceClient],
      ['StockLocationHttpController', StockLocationHttpController],
      ['StockLocationServiceClient', StockLocationServiceClient],
      ['StoreCountryHttpController', StoreCountryHttpController],
      ['StoreHttpController', StoreHttpController],
      ['StoreManagerHttpController', StoreManagerHttpController],
      ['StoreManagerServiceClient', StoreManagerServiceClient],
      ['StoreServiceClient', StoreServiceClient],
      ['TaxClassHttpController', TaxClassHttpController],
      ['TaxClassServiceClient', TaxClassServiceClient],
      ['TaxRequirementHttpController', TaxRequirementHttpController],
      ['TaxRequirementServiceClient', TaxRequirementServiceClient],
      ['TaxRuleHttpController', TaxRuleHttpController],
      ['TaxRuleServiceClient', TaxRuleServiceClient],
      ['TaxHttpController', TaxHttpController],
      ['TaxServiceClient', TaxServiceClient],
      ['TaxZoneHttpController', TaxZoneHttpController],
      ['TaxZoneServiceClient', TaxZoneServiceClient],
      ['UserHttpController', UserHttpController],
      ['UserSelfServiceClient', UserSelfServiceClient],
    ])(
      'should bind %s as a singleton',
      (_: string, serviceIdentifier: Newable<object>) => {
        const firstBinding: object = container.get(serviceIdentifier);

        expect(firstBinding).toBeInstanceOf(serviceIdentifier);
        expect(container.get(serviceIdentifier)).toBe(firstBinding);
      },
    );

    it('should read the HTTP environment from the .env file only', () => {
      expect(container.get(HttpEnvironmentService).get()).toStrictEqual({
        allowedOrigins: ['https://app.example.com'],
        authGrpcAddress: '127.0.0.1:50053',
        cartGrpcAddress: '127.0.0.1:50057',
        forwardingSecrets: ['storefront-forwarding-secret-0123456789'],
        fulfillmentGrpcAddress: '127.0.0.1:50051',
        host: '127.0.0.1',
        port: 20021,
        priceGrpcAddress: '127.0.0.1:50052',
        productGrpcAddress: '127.0.0.1:50055',
        storeGrpcAddress: '127.0.0.1:50054',
        taxGrpcAddress: '127.0.0.1:50056',
        trustProxyHops: 1,
      });
    });
  });

  describe('having no .env file', () => {
    let container: Container;

    beforeAll(async () => {
      stubProcessEnvironment();

      envFileMock.mockReturnValueOnce({
        load: async (): Promise<undefined> => undefined,
      });

      container = await buildHttpContainer({
        error: vitest.fn(),
      } as Partial<Logger> as Logger);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should read the HTTP environment from the process', () => {
      expect(container.get(HttpEnvironmentService).get()).toStrictEqual({
        allowedOrigins: ['https://shop.example.com'],
        authGrpcAddress: 'auth-grpc.internal:50053',
        cartGrpcAddress: 'cart-grpc.internal:50057',
        forwardingSecrets: ['process-forwarding-secret-0123456789'],
        fulfillmentGrpcAddress: 'fulfillment-grpc.internal:50051',
        host: '0.0.0.0',
        port: 8999,
        priceGrpcAddress: 'price-grpc.internal:50052',
        productGrpcAddress: 'product-grpc.internal:50055',
        storeGrpcAddress: 'store-grpc.internal:50054',
        taxGrpcAddress: 'tax-grpc.internal:50056',
        trustProxyHops: 2,
      });
    });
  });
});
