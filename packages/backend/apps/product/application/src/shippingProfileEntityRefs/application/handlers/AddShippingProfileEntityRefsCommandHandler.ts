import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ShippingProfileEntityRefService } from '../../domain/services/ShippingProfileEntityRefService.js';
import { AddShippingProfileEntityRefsCommand } from '../models/AddShippingProfileEntityRefsCommand.js';
import {
  type ShippingProfileEntityRefPersistenceOutputPort,
  shippingProfileEntityRefPersistenceOutputPortIdentifier,
} from '../ports/ShippingProfileEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: AddShippingProfileEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AddShippingProfileEntityRefsCommandHandler implements CqrsCommandHandler<AddShippingProfileEntityRefsCommand> {
  readonly #shippingProfileEntityRefService: ShippingProfileEntityRefService =
    new ShippingProfileEntityRefService();
  readonly #shippingProfileEntityRefPersistenceOutputPort: ShippingProfileEntityRefPersistenceOutputPort;

  constructor(
    @inject(shippingProfileEntityRefPersistenceOutputPortIdentifier)
    shippingProfileEntityRefPersistenceOutputPort: ShippingProfileEntityRefPersistenceOutputPort,
  ) {
    this.#shippingProfileEntityRefPersistenceOutputPort =
      shippingProfileEntityRefPersistenceOutputPort;
  }

  public async handle(
    command: AddShippingProfileEntityRefsCommand,
  ): Promise<void> {
    const ids: string[] = this.#shippingProfileEntityRefService.normalizeIds(
      command.ids,
    );

    if (ids.length === 0) {
      return;
    }

    await this.#shippingProfileEntityRefPersistenceOutputPort.add(ids);
  }
}
