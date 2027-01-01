export interface ShippingOptionDeliveryCriteria {
  /** Every shipping option when unset. */
  readonly ids: readonly string[] | undefined;
  readonly serviceZoneIds: readonly string[];
  readonly shippingProfileIds: readonly string[];
  readonly storeId: string;
}
