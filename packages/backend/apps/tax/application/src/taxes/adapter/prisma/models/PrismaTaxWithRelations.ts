import { type Prisma } from '../../../../generated/prisma/client.js';

export type PrismaTaxWithRelations = Prisma.TaxGetPayload<{
  include: { relations: true };
}>;
