import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { TaxClassFindQuery } from '../../../taxClasses/application/models/TaxClassFindQuery.js';
import {
  type TaxClassEventOutputPort,
  taxClassEventOutputPortIdentifier,
} from '../../../taxClasses/application/ports/TaxClassEventOutputPort.js';
import {
  type TaxClassPersistenceOutputPort,
  taxClassPersistenceOutputPortIdentifier,
} from '../../../taxClasses/application/ports/TaxClassPersistenceOutputPort.js';
import { type TaxClass } from '../../../taxClasses/domain/models/TaxClass.js';
import { StoreEntityRefService } from '../../domain/services/StoreEntityRefService.js';
import { RemoveStoreEntityRefsCommand } from '../models/RemoveStoreEntityRefsCommand.js';
import {
  type StoreEntityRefPersistenceOutputPort,
  storeEntityRefPersistenceOutputPortIdentifier,
} from '../ports/StoreEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: RemoveStoreEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class RemoveStoreEntityRefsCommandHandler implements CqrsCommandHandler<RemoveStoreEntityRefsCommand> {
  readonly #storeEntityRefService: StoreEntityRefService =
    new StoreEntityRefService();
  readonly #storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort;
  readonly #taxClassEventOutputPort: TaxClassEventOutputPort;
  readonly #taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort;

  constructor(
    @inject(storeEntityRefPersistenceOutputPortIdentifier)
    storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort,
    @inject(taxClassPersistenceOutputPortIdentifier)
    taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort,
    @inject(taxClassEventOutputPortIdentifier)
    taxClassEventOutputPort: TaxClassEventOutputPort,
  ) {
    this.#storeEntityRefPersistenceOutputPort =
      storeEntityRefPersistenceOutputPort;
    this.#taxClassEventOutputPort = taxClassEventOutputPort;
    this.#taxClassPersistenceOutputPort = taxClassPersistenceOutputPort;
  }

  public async handle(command: RemoveStoreEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#storeEntityRefService.normalizeIds(command.ids);

    if (ids.length === 0) {
      return;
    }

    const taxClassIds: string[] = await this.#findTaxClassIds(ids);

    await this.#storeEntityRefPersistenceOutputPort.remove(ids);

    if (taxClassIds.length > 0) {
      await this.#taxClassEventOutputPort.publishDeleted(taxClassIds);
    }
  }

  async #findTaxClassIds(storeIds: string[]): Promise<string[]> {
    const taxClasses: TaxClass[] =
      await this.#taxClassPersistenceOutputPort.findMany(
        new TaxClassFindQuery({ filters: { storeIds } }),
      );

    return taxClasses.map((taxClass: TaxClass): string => taxClass.id);
  }
}
