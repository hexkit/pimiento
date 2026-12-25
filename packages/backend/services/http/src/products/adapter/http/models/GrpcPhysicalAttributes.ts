import { type CreateProduct } from '@pimiento/backend-product-grpc';

export type GrpcPhysicalAttributes = Pick<
  CreateProduct,
  | 'height'
  | 'hsCode'
  | 'length'
  | 'material'
  | 'midCode'
  | 'originCountry'
  | 'weight'
  | 'width'
>;
