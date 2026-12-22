import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

@Query({
  identifier: 'fulfillment.fulfillmentSet.find',
})
export class FulfillmentSetFindQuery {
  public readonly ids: readonly string[] | undefined;
  public readonly storeIds: readonly string[] | undefined;

  constructor(properties: Partial<FulfillmentSetFindQuery>) {
    this.ids = properties.ids;
    this.storeIds = properties.storeIds;
  }
}
