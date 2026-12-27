import { type Prisma } from '../../../../generated/prisma/client.js';

export type PrismaTaxRuleWithReferences = Prisma.TaxRuleGetPayload<{
  include: { taxClasses: true; taxRequirements: true };
}>;
