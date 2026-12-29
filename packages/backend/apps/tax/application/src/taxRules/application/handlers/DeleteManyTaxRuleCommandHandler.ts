import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type TaxRule } from '../../domain/models/TaxRule.js';
import { DeleteManyTaxRuleCommand } from '../models/DeleteManyTaxRuleCommand.js';
import { TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import { TaxRuleNotFoundError } from '../models/TaxRuleNotFoundError.js';
import {
  type TaxRulePersistenceOutputPort,
  taxRulePersistenceOutputPortIdentifier,
} from '../ports/TaxRulePersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyTaxRuleCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyTaxRuleCommandHandler implements CqrsCommandHandler<DeleteManyTaxRuleCommand> {
  readonly #taxRulePersistenceOutputPort: TaxRulePersistenceOutputPort;

  constructor(
    @inject(taxRulePersistenceOutputPortIdentifier)
    taxRulePersistenceOutputPort: TaxRulePersistenceOutputPort,
  ) {
    this.#taxRulePersistenceOutputPort = taxRulePersistenceOutputPort;
  }

  public async handle(command: DeleteManyTaxRuleCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertTaxRulesOfStore(command);

    await this.#taxRulePersistenceOutputPort.deleteMany(command);
  }

  async #assertTaxRulesOfStore(
    command: DeleteManyTaxRuleCommand,
  ): Promise<void> {
    if (
      !isUuid(command.storeId) ||
      !command.ids.every(isUuid) ||
      (command.taxId !== undefined && !isUuid(command.taxId))
    ) {
      throw new TaxRuleNotFoundError();
    }

    const taxRules: TaxRule[] =
      await this.#taxRulePersistenceOutputPort.findMany(
        new TaxRuleFindQuery({
          filters: {
            ids: command.ids,
            storeIds: [command.storeId],
            taxIds: command.taxId === undefined ? undefined : [command.taxId],
          },
        }),
      );

    if (taxRules.length < countDistinctIds(command.ids)) {
      throw new TaxRuleNotFoundError();
    }
  }
}
