import { type UpdateProductRequest } from '@pimiento/backend-product-grpc';

import { type GrpcPhysicalAttributes } from './GrpcPhysicalAttributes.js';

export type GrpcPhysicalAttributesUpdate = Pick<
  UpdateProductRequest,
  keyof GrpcPhysicalAttributes
>;
