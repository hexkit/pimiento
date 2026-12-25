export const SHIPPING_PROFILES_EVENTS_EXCHANGE: string =
  'shipping-profiles.events';

export const SHIPPING_PROFILES_CREATED_SUBJECT: string =
  'fulfillment.shipping-profiles.created';
export const SHIPPING_PROFILES_DELETED_SUBJECT: string =
  'fulfillment.shipping-profiles.deleted';

export const SHIPPING_PROFILES_CREATED_ADDRESS: string = `/exchanges/${SHIPPING_PROFILES_EVENTS_EXCHANGE}/${SHIPPING_PROFILES_CREATED_SUBJECT}`;
export const SHIPPING_PROFILES_DELETED_ADDRESS: string = `/exchanges/${SHIPPING_PROFILES_EVENTS_EXCHANGE}/${SHIPPING_PROFILES_DELETED_SUBJECT}`;
