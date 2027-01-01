import { type UserServiceClient } from '@pimiento/backend-auth-user-grpc';
import {
  type FulfillmentSetServiceClient,
  type ServiceZoneServiceClient,
  type ShippingOptionServiceClient,
  type ShippingProfileServiceClient,
  type StockLocationServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import {
  type CurrencyServiceClient,
  type PriceRegionServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import {
  type ProductCategoryServiceClient,
  type ProductOptionServiceClient,
  type ProductServiceClient,
  type ProductTagServiceClient,
  type ProductTypeServiceClient,
  type ProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';
import {
  type StoreManagerServiceClient,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import {
  type TaxClassServiceClient,
  type TaxRequirementServiceClient,
  type TaxRuleServiceClient,
  type TaxServiceClient,
  type TaxZoneServiceClient,
} from '@pimiento/backend-tax-grpc';

export interface GrpcClients {
  currency: CurrencyServiceClient;
  fulfillmentSet: FulfillmentSetServiceClient;
  priceRegion: PriceRegionServiceClient;
  product: ProductServiceClient;
  productCategory: ProductCategoryServiceClient;
  productOption: ProductOptionServiceClient;
  productTag: ProductTagServiceClient;
  productType: ProductTypeServiceClient;
  productVariant: ProductVariantServiceClient;
  serviceZone: ServiceZoneServiceClient;
  shippingOption: ShippingOptionServiceClient;
  shippingProfile: ShippingProfileServiceClient;
  stockLocation: StockLocationServiceClient;
  store: StoreServiceClient;
  storeManager: StoreManagerServiceClient;
  tax: TaxServiceClient;
  taxClass: TaxClassServiceClient;
  taxRequirement: TaxRequirementServiceClient;
  taxRule: TaxRuleServiceClient;
  taxZone: TaxZoneServiceClient;
  user: UserServiceClient;
}
