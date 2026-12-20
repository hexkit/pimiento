import { type EventBus } from '@inversifyjs/framework-cqrs';
import { eventBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UsersCreatedEvent } from '../../../application/models/UsersCreatedEvent.js';
import { UsersDeletedEvent } from '../../../application/models/UsersDeletedEvent.js';
import { type UserEventOutputPort } from '../../../application/ports/UserEventOutputPort.js';

@injectable()
export class UserEventCqrsAdapter implements UserEventOutputPort {
  readonly #eventBus: EventBus;

  constructor(
    @inject(eventBusIdentifier)
    eventBus: EventBus,
  ) {
    this.#eventBus = eventBus;
  }

  public async publishCreated(userIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new UsersCreatedEvent(userIds));
  }

  public async publishDeleted(userIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new UsersDeletedEvent(userIds));
  }
}
