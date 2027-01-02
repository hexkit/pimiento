import { type Prisma } from '../../../../generated/prisma/client.js';

export const SHIPPING_OPTION_INCLUDE = {
  serviceZone: {
    select: { fulfillmentSet: { select: { stock_location_id: true } } },
  },
} as const satisfies Prisma.ShippingOptionInclude;
