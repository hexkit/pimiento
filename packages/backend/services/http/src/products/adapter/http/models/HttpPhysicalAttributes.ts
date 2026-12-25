import { type Product } from '@pimiento/backend-http';

import { type GrpcPhysicalAttributes } from './GrpcPhysicalAttributes.js';

export type HttpPhysicalAttributes = Pick<
  Product,
  keyof GrpcPhysicalAttributes
>;
