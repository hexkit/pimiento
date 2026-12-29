import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { isValidTaxCondition } from '../../../taxConditions/domain/calculations/isValidTaxCondition.js';
import { TaxFindQuery } from '../../../taxes/application/models/TaxFindQuery.js';
import {
  type TaxPersistenceOutputPort,
  taxPersistenceOutputPortIdentifier,
} from '../../../taxes/application/ports/TaxPersistenceOutputPort.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { isValidTaxRuleRank } from '../../domain/calculations/isValidTaxRuleRank.js';
import { isValidTaxRuleValidity } from '../../domain/calculations/isValidTaxRuleValidity.js';
import { isValidTaxTreatment } from '../../domain/calculations/isValidTaxTreatment.js';
import { normalizeTaxRuleMatch } from '../../domain/calculations/normalizeTaxRuleMatch.js';
import { type TaxRule } from '../../domain/models/TaxRule.js';
import { type TaxTreatment } from '../../domain/models/TaxTreatment.js';
import { assertTaxRuleMatchIds } from '../calculations/assertTaxRuleMatchIds.js';
import { TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import { TaxRuleInvalidError } from '../models/TaxRuleInvalidError.js';
import { TaxRuleNotFoundError } from '../models/TaxRuleNotFoundError.js';
import { UpdateTaxRuleCommand } from '../models/UpdateTaxRuleCommand.js';
import {
  type TaxRulePersistenceOutputPort,
  taxRulePersistenceOutputPortIdentifier,
} from '../ports/TaxRulePersistenceOutputPort.js';

@CommandHandler({
  command: UpdateTaxRuleCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateTaxRuleCommandHandler implements CqrsCommandHandler<UpdateTaxRuleCommand> {
  readonly #taxPersistenceOutputPort: TaxPersistenceOutputPort;
  readonly #taxRulePersistenceOutputPort: TaxRulePersistenceOutputPort;

  constructor(
    @inject(taxPersistenceOutputPortIdentifier)
    taxPersistenceOutputPort: TaxPersistenceOutputPort,
    @inject(taxRulePersistenceOutputPortIdentifier)
    taxRulePersistenceOutputPort: TaxRulePersistenceOutputPort,
  ) {
    this.#taxPersistenceOutputPort = taxPersistenceOutputPort;
    this.#taxRulePersistenceOutputPort = taxRulePersistenceOutputPort;
  }

  public async handle(command: UpdateTaxRuleCommand): Promise<void> {
    if (
      !isUuid(command.id) ||
      !isUuid(command.storeId) ||
      (command.taxId !== undefined && !isUuid(command.taxId))
    ) {
      throw new TaxRuleNotFoundError();
    }

    this.#assertValid(command);

    if (command.treatment !== undefined) {
      await this.#assertValidTreatment(command, command.treatment);
    }

    await this.#taxRulePersistenceOutputPort.update(
      new UpdateTaxRuleCommand({
        id: command.id.toLowerCase(),
        match:
          command.match === undefined
            ? undefined
            : normalizeTaxRuleMatch(command.match),
        name: command.name,
        rank: command.rank,
        storeId: command.storeId.toLowerCase(),
        taxId: command.taxId?.toLowerCase(),
        treatment: command.treatment,
        validity: command.validity,
      }),
    );
  }

  #assertValid(command: UpdateTaxRuleCommand): void {
    if (
      (command.name !== undefined && !isValidName(command.name)) ||
      (command.rank !== undefined && !isValidTaxRuleRank(command.rank)) ||
      (command.validity !== undefined &&
        !isValidTaxRuleValidity(command.validity)) ||
      command.match?.conditions.every(isValidTaxCondition) === false
    ) {
      throw new TaxRuleInvalidError();
    }

    if (command.match !== undefined) {
      assertTaxRuleMatchIds(command.match);
    }
  }

  async #assertValidTreatment(
    command: UpdateTaxRuleCommand,
    treatment: TaxTreatment,
  ): Promise<void> {
    const taxRule: TaxRule | null =
      await this.#taxRulePersistenceOutputPort.findOne(
        new TaxRuleFindQuery({
          filters: {
            ids: [command.id],
            storeIds: [command.storeId],
            taxIds: command.taxId === undefined ? undefined : [command.taxId],
          },
        }),
      );
    const tax: Tax | null =
      taxRule &&
      (await this.#taxPersistenceOutputPort.findOne(
        new TaxFindQuery({ filters: { ids: [taxRule.taxId] } }),
      ));

    if (tax === null) {
      throw new TaxRuleNotFoundError();
    }

    if (!isValidTaxTreatment(treatment, tax.scope)) {
      throw new TaxRuleInvalidError();
    }
  }
}
