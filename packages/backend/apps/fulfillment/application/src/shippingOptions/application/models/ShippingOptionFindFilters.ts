export interface ShippingOptionFindFilters {
  readonly fulfillmentSetIds?: readonly string[] | undefined;
  readonly ids?: readonly string[] | undefined;
  readonly serviceZoneIds?: readonly string[] | undefined;
  readonly shippingProfileIds?: readonly string[] | undefined;
  readonly storeIds?: readonly string[] | undefined;
}
