export const STORES_EVENTS_EXCHANGE: string = 'stores.events';

export const STORES_CREATED_SUBJECT: string = 'store.stores.created';
export const STORES_DELETED_SUBJECT: string = 'store.stores.deleted';

export const STORES_CREATED_ADDRESS: string = `/exchanges/${STORES_EVENTS_EXCHANGE}/${STORES_CREATED_SUBJECT}`;
export const STORES_DELETED_ADDRESS: string = `/exchanges/${STORES_EVENTS_EXCHANGE}/${STORES_DELETED_SUBJECT}`;
