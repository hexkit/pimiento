import { type EventBus } from '@inversifyjs/framework-cqrs';
import { eventBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { ShippingProfilesCreatedEvent } from '../../../application/models/ShippingProfilesCreatedEvent.js';
import { ShippingProfilesDeletedEvent } from '../../../application/models/ShippingProfilesDeletedEvent.js';
import { type ShippingProfileEventOutputPort } from '../../../application/ports/ShippingProfileEventOutputPort.js';

@injectable()
export class ShippingProfileEventCqrsAdapter implements ShippingProfileEventOutputPort {
  readonly #eventBus: EventBus;

  constructor(
    @inject(eventBusIdentifier)
    eventBus: EventBus,
  ) {
    this.#eventBus = eventBus;
  }

  public async publishCreated(
    shippingProfileIds: readonly string[],
  ): Promise<void> {
    this.#eventBus.send(new ShippingProfilesCreatedEvent(shippingProfileIds));
  }

  public async publishDeleted(
    shippingProfileIds: readonly string[],
  ): Promise<void> {
    this.#eventBus.send(new ShippingProfilesDeletedEvent(shippingProfileIds));
  }
}
