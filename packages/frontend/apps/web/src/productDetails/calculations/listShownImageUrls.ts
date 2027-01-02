import {
  type ProductImage,
  type PublishedProduct,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

export function listShownImageUrls(
  product: PublishedProduct,
  variant: PublishedProductVariant | undefined,
): string[] {
  const imageUrlsOfVariant: string[] = product.images
    .filter(
      ({ id }: ProductImage): boolean =>
        variant?.imageIds.includes(id) === true,
    )
    .map(({ url }: ProductImage): string => url);
  const firstUrls: string[] =
    imageUrlsOfVariant.length === 0
      ? listUrl(variant?.thumbnail)
      : imageUrlsOfVariant;
  const urls: Set<string> = new Set([
    ...firstUrls,
    ...product.images.map(({ url }: ProductImage): string => url),
  ]);

  return urls.size === 0 ? listUrl(product.thumbnail) : [...urls];
}

function listUrl(url: string | null | undefined): string[] {
  return typeof url === 'string' ? [url] : [];
}
