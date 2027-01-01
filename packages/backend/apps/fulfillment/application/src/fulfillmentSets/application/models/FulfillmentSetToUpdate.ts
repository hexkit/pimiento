/** A field left undefined is unchanged. */
export interface FulfillmentSetToUpdate {
  id: string;
  name?: string | undefined;
  stockLocationId?: string | undefined;
  storeId: string;
}
