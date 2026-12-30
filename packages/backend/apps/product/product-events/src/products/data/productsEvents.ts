export const PRODUCTS_EVENTS_EXCHANGE: string = 'products.events';

export const PRODUCTS_CREATED_SUBJECT: string = 'product.products.created';
export const PRODUCTS_DELETED_SUBJECT: string = 'product.products.deleted';
export const PRODUCTS_UPDATED_SUBJECT: string = 'product.products.updated';

export const PRODUCTS_CREATED_ADDRESS: string = `/exchanges/${PRODUCTS_EVENTS_EXCHANGE}/${PRODUCTS_CREATED_SUBJECT}`;
export const PRODUCTS_DELETED_ADDRESS: string = `/exchanges/${PRODUCTS_EVENTS_EXCHANGE}/${PRODUCTS_DELETED_SUBJECT}`;
export const PRODUCTS_UPDATED_ADDRESS: string = `/exchanges/${PRODUCTS_EVENTS_EXCHANGE}/${PRODUCTS_UPDATED_SUBJECT}`;
