import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';

export function buildShippingProfileHref(
  storeId: string,
  shippingProfileId: string,
): string {
  return `${buildStoreSectionHref(storeId, 'shipping-profiles')}/${encodeURIComponent(shippingProfileId)}`;
}
