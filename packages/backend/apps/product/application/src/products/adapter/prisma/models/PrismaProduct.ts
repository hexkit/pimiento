import { type Prisma } from '../../../../generated/prisma/client.js';

export const PRISMA_PRODUCT_INCLUDE = {
  categories: { orderBy: { category_id: 'asc' } },
  images: { orderBy: [{ rank: 'asc' }, { id: 'asc' }] },
  options: {
    include: {
      values: { orderBy: { optionValue: { rank: 'asc' } } },
    },
    orderBy: [{ rank: 'asc' }, { option_id: 'asc' }],
  },
  tags: { orderBy: { tag_id: 'asc' } },
} as const satisfies Prisma.ProductInclude;

export type PrismaProduct = Prisma.ProductGetPayload<{
  include: typeof PRISMA_PRODUCT_INCLUDE;
}>;
