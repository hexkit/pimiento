/** What a shopper chose on a product page, and the country of the prices it showed. */
export interface CartItemChoice {
  countryCode: string;
  productId: string;
  productVariantId: string;
  quantity: number;
  storeId: string;
}
