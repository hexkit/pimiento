import { type ChannelCredentials, credentials } from '@grpc/grpc-js';
import { UserServiceClient } from '@pimiento/backend-auth-user-grpc';
import {
  FulfillmentSetServiceClient,
  ServiceZoneServiceClient,
  ShippingOptionServiceClient,
  ShippingProfileServiceClient,
  StockLocationServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import {
  CurrencyServiceClient,
  PriceRegionServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import {
  ProductCategoryServiceClient,
  ProductOptionServiceClient,
  ProductServiceClient,
  ProductTagServiceClient,
  ProductTypeServiceClient,
  ProductVariantServiceClient,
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

import { type Environment } from '../../env/models/Environment.js';
import { type GrpcClients } from '../models/GrpcClients.js';

export function buildGrpcClients({
  authGrpcAddress,
  fulfillmentGrpcAddress,
  priceGrpcAddress,
  productGrpcAddress,
  storeGrpcAddress,
  taxGrpcAddress,
}: Environment): GrpcClients {
  const insecure: ChannelCredentials = credentials.createInsecure();

  return {
    currency: new CurrencyServiceClient(priceGrpcAddress, insecure),
    fulfillmentSet: new FulfillmentSetServiceClient(
      fulfillmentGrpcAddress,
      insecure,
    ),
    priceRegion: new PriceRegionServiceClient(priceGrpcAddress, insecure),
    product: new ProductServiceClient(productGrpcAddress, insecure),
    productCategory: new ProductCategoryServiceClient(
      productGrpcAddress,
      insecure,
    ),
    productOption: new ProductOptionServiceClient(productGrpcAddress, insecure),
    productTag: new ProductTagServiceClient(productGrpcAddress, insecure),
    productType: new ProductTypeServiceClient(productGrpcAddress, insecure),
    productVariant: new ProductVariantServiceClient(
      productGrpcAddress,
      insecure,
    ),
    serviceZone: new ServiceZoneServiceClient(fulfillmentGrpcAddress, insecure),
    shippingOption: new ShippingOptionServiceClient(
      fulfillmentGrpcAddress,
      insecure,
    ),
    shippingProfile: new ShippingProfileServiceClient(
      fulfillmentGrpcAddress,
      insecure,
    ),
    stockLocation: new StockLocationServiceClient(
      fulfillmentGrpcAddress,
      insecure,
    ),
    store: new StoreServiceClient(storeGrpcAddress, insecure),
    storeManager: new StoreManagerServiceClient(storeGrpcAddress, insecure),
    tax: new TaxServiceClient(taxGrpcAddress, insecure),
    taxClass: new TaxClassServiceClient(taxGrpcAddress, insecure),
    taxRequirement: new TaxRequirementServiceClient(taxGrpcAddress, insecure),
    taxRule: new TaxRuleServiceClient(taxGrpcAddress, insecure),
    taxZone: new TaxZoneServiceClient(taxGrpcAddress, insecure),
    user: new UserServiceClient(authGrpcAddress, insecure),
  };
}
