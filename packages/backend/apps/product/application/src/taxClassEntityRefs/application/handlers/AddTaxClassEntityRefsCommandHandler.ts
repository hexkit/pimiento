import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { TaxClassEntityRefService } from '../../domain/services/TaxClassEntityRefService.js';
import { AddTaxClassEntityRefsCommand } from '../models/AddTaxClassEntityRefsCommand.js';
import {
  type TaxClassEntityRefPersistenceOutputPort,
  taxClassEntityRefPersistenceOutputPortIdentifier,
} from '../ports/TaxClassEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: AddTaxClassEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AddTaxClassEntityRefsCommandHandler implements CqrsCommandHandler<AddTaxClassEntityRefsCommand> {
  readonly #taxClassEntityRefService: TaxClassEntityRefService =
    new TaxClassEntityRefService();
  readonly #taxClassEntityRefPersistenceOutputPort: TaxClassEntityRefPersistenceOutputPort;

  constructor(
    @inject(taxClassEntityRefPersistenceOutputPortIdentifier)
    taxClassEntityRefPersistenceOutputPort: TaxClassEntityRefPersistenceOutputPort,
  ) {
    this.#taxClassEntityRefPersistenceOutputPort =
      taxClassEntityRefPersistenceOutputPort;
  }

  public async handle(command: AddTaxClassEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#taxClassEntityRefService.normalizeIds(
      command.ids,
    );

    if (ids.length === 0) {
      return;
    }

    await this.#taxClassEntityRefPersistenceOutputPort.add(ids);
  }
}
