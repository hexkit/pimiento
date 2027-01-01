/**
 * A gRPC client receives at most 4 MiB. The largest product the product
 * service accepts takes less than 460 KB.
 */
export const PRODUCTS_PER_CALL: number = 8;

/** The largest product variant takes less than 14 KB. */
export const PRODUCT_VARIANTS_PER_CALL: number = 250;
