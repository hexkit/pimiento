import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'fulfillment.serviceZone.deleteMany',
})
export class DeleteManyServiceZoneCommand {
  public readonly ids: readonly string[];

  constructor(ids: readonly string[]) {
    this.ids = ids;
  }
}
