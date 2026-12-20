import { type EventBus } from '@inversifyjs/framework-cqrs';
import { eventBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { StoresCreatedEvent } from '../../../application/models/StoresCreatedEvent.js';
import { StoresDeletedEvent } from '../../../application/models/StoresDeletedEvent.js';
import { type StoreEventOutputPort } from '../../../application/ports/StoreEventOutputPort.js';

@injectable()
export class StoreEventCqrsAdapter implements StoreEventOutputPort {
  readonly #eventBus: EventBus;

  constructor(
    @inject(eventBusIdentifier)
    eventBus: EventBus,
  ) {
    this.#eventBus = eventBus;
  }

  public async publishCreated(storeIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new StoresCreatedEvent(storeIds));
  }

  public async publishDeleted(storeIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new StoresDeletedEvent(storeIds));
  }
}
