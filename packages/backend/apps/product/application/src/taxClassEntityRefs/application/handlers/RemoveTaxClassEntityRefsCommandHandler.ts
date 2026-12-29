import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { TaxClassEntityRefService } from '../../domain/services/TaxClassEntityRefService.js';
import { RemoveTaxClassEntityRefsCommand } from '../models/RemoveTaxClassEntityRefsCommand.js';
import {
  type TaxClassEntityRefPersistenceOutputPort,
  taxClassEntityRefPersistenceOutputPortIdentifier,
} from '../ports/TaxClassEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: RemoveTaxClassEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class RemoveTaxClassEntityRefsCommandHandler implements CqrsCommandHandler<RemoveTaxClassEntityRefsCommand> {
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

  public async handle(command: RemoveTaxClassEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#taxClassEntityRefService.normalizeIds(
      command.ids,
    );

    if (ids.length === 0) {
      return;
    }

    await this.#taxClassEntityRefPersistenceOutputPort.remove(ids);
  }
}
