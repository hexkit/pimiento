export function buildProductDetailsHref(
  storeId: string,
  productId: string,
): string {
  return `/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}`;
}
