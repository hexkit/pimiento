import { type EventBus } from '@inversifyjs/framework-cqrs';
import { eventBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { TaxClassesCreatedEvent } from '../../../application/models/TaxClassesCreatedEvent.js';
import { TaxClassesDeletedEvent } from '../../../application/models/TaxClassesDeletedEvent.js';
import { type TaxClassEventOutputPort } from '../../../application/ports/TaxClassEventOutputPort.js';

@injectable()
export class TaxClassEventCqrsAdapter implements TaxClassEventOutputPort {
  readonly #eventBus: EventBus;

  constructor(
    @inject(eventBusIdentifier)
    eventBus: EventBus,
  ) {
    this.#eventBus = eventBus;
  }

  public async publishCreated(taxClassIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new TaxClassesCreatedEvent(taxClassIds));
  }

  public async publishDeleted(taxClassIds: readonly string[]): Promise<void> {
    this.#eventBus.send(new TaxClassesDeletedEvent(taxClassIds));
  }
}
