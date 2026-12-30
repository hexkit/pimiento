import { type ProductPageNumbers } from '../models/ProductPageNumbers.ts';

const FIRST_PAGE: number = 1;

/** Keeps the page of each list of a product while another list changes its own. */
export function buildProductPageQuery({
  categoryPage,
  tagPage,
  variantPage,
}: ProductPageNumbers): Record<string, string> {
  return Object.fromEntries(
    Object.entries({ categoryPage, page: variantPage, tagPage })
      .filter(([, page]: [string, number]): boolean => page > FIRST_PAGE)
      .map(([parameter, page]: [string, number]): [string, string] => [
        parameter,
        String(page),
      ]),
  );
}
