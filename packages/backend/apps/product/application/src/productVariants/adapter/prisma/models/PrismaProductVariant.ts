import { type Prisma } from '../../../../generated/prisma/client.js';

export const PRISMA_PRODUCT_VARIANT_INCLUDE = {
  images: { orderBy: { image: { rank: 'asc' } } },
  optionValues: {
    orderBy: { productOptionValue: { productOption: { rank: 'asc' } } },
  },
} as const satisfies Prisma.ProductVariantInclude;

export type PrismaProductVariant = Prisma.ProductVariantGetPayload<{
  include: typeof PRISMA_PRODUCT_VARIANT_INCLUDE;
}>;
