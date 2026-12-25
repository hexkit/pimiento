import { type ProductUpdate } from '@pimiento/backend-http';

import { type GrpcPhysicalAttributes } from './GrpcPhysicalAttributes.js';

export type HttpPhysicalAttributesUpdate = Pick<
  ProductUpdate,
  keyof GrpcPhysicalAttributes
>;
