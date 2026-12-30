import { type EventBus } from '@inversifyjs/framework-cqrs';
import { eventBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { ProductsCreatedEvent } from '../../../application/models/ProductsCreatedEvent.js';
import { ProductsDeletedEvent } from '../../../application/models/ProductsDeletedEvent.js';
import { ProductsUpdatedEvent } from '../../../application/models/ProductsUpdatedEvent.js';
import { type ProductEventOutputPort } from '../../../application/ports/ProductEventOutputPort.js';

@injectable()
export class ProductEventCqrsAdapter implements ProductEventOutputPort {
  readonly #eventBus: EventBus;

  constructor(
    @inject(eventBusIdentifier)
    eventBus: EventBus,
  ) {
    this.#eventBus = eventBus;
  }

  public async publishCreated(productIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new ProductsCreatedEvent(productIds));
  }

  public async publishDeleted(productIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new ProductsDeletedEvent(productIds));
  }

  public async publishUpdated(productIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new ProductsUpdatedEvent(productIds));
  }
}
