export const MAXIMUM_SEARCH_TEXT_LENGTH: number = 200;

export const SEARCH_PAGE_SIZE: number = 24;

const MAXIMUM_REACHABLE_PRODUCTS: number = 10000;

export const MAXIMUM_SEARCH_PAGE: number = Math.floor(
  MAXIMUM_REACHABLE_PRODUCTS / SEARCH_PAGE_SIZE,
);
