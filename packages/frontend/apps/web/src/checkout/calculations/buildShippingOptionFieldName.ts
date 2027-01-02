/** Each group has its own choice. */
export function buildShippingOptionFieldName(
  shippingProfileId: string,
): string {
  return `shippingOptionId.${shippingProfileId}`;
}
