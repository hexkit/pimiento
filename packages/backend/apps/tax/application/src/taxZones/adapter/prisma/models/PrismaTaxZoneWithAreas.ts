import { type Prisma } from '../../../../generated/prisma/client.js';

export type PrismaTaxZoneWithAreas = Prisma.TaxZoneGetPayload<{
  include: { areas: true };
}>;
