import { type Prisma } from '../../../../generated/prisma/client.js';

export type CartWithRelations = Prisma.CartGetPayload<{
  include: {
    addresses: true;
    items: true;
    shippingMethods: true;
    taxLines: true;
  };
}>;
