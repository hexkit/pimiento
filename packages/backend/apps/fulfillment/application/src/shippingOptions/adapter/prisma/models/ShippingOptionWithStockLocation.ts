import { type Prisma } from '../../../../generated/prisma/client.js';
import { type SHIPPING_OPTION_INCLUDE } from '../data/shippingOptionInclude.js';

export type ShippingOptionWithStockLocation = Prisma.ShippingOptionGetPayload<{
  include: typeof SHIPPING_OPTION_INCLUDE;
}>;
