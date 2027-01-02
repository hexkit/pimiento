export const CART_PAGE_SIZE: number = 10;
export const MAXIMUM_ITEM_QUANTITY: number = 999;
export const MINIMUM_ITEM_QUANTITY: number = 1;
/** They share one cookie, which holds 4 KiB. */
export const MAXIMUM_PENDING_CART_ITEMS: number = 10;
/** Longer than the cookie, which starts its hour again with each item that is chosen. */
export const PENDING_CART_ITEM_CLAIM_LIFE_SECONDS: number = 86_400;
export const PENDING_CART_ITEMS_LIFE_SECONDS: number = 3600;
