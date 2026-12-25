import { type Prisma } from '../../../../generated/prisma/client.js';

export interface ProductOptionRows {
  exclusiveOptions: Prisma.ProductOptionCreateManyInput[];
  exclusiveOptionValues: Prisma.ProductOptionValueCreateManyInput[];
  productOptions: Prisma.ProductProductOptionCreateManyInput[];
  productOptionValues: Prisma.ProductProductOptionValueCreateManyInput[];
}
