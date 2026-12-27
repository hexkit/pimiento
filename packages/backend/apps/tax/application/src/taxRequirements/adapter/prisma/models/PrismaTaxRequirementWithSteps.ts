import { type Prisma } from '../../../../generated/prisma/client.js';

export type PrismaTaxRequirementWithSteps = Prisma.TaxRequirementGetPayload<{
  include: { steps: true };
}>;
