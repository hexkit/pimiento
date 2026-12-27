import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { isValidTaxCondition } from '../../../taxConditions/domain/calculations/isValidTaxCondition.js';
import { TaxFindQuery } from '../../../taxes/application/models/TaxFindQuery.js';
import { TaxNotFoundError } from '../../../taxes/application/models/TaxNotFoundError.js';
import {
  type TaxPersistenceOutputPort,
  taxPersistenceOutputPortIdentifier,
} from '../../../taxes/application/ports/TaxPersistenceOutputPort.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { type TaxScope } from '../../../taxes/domain/models/TaxScope.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { isValidTaxRuleRank } from '../../domain/calculations/isValidTaxRuleRank.js';
import { isValidTaxRuleValidity } from '../../domain/calculations/isValidTaxRuleValidity.js';
import { isValidTaxTreatment } from '../../domain/calculations/isValidTaxTreatment.js';
import { normalizeTaxRuleMatch } from '../../domain/calculations/normalizeTaxRuleMatch.js';
import { assertTaxRuleMatchIds } from '../calculations/assertTaxRuleMatchIds.js';
import { CreateManyTaxRuleCommand } from '../models/CreateManyTaxRuleCommand.js';
import { type CreateTaxRuleCommand } from '../models/CreateTaxRuleCommand.js';
import { TaxRuleInvalidError } from '../models/TaxRuleInvalidError.js';
import {
  type TaxRulePersistenceOutputPort,
  taxRulePersistenceOutputPortIdentifier,
} from '../ports/TaxRulePersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyTaxRuleCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyTaxRuleCommandHandler implements CqrsCommandHandler<CreateManyTaxRuleCommand> {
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

  public async handle(command: CreateManyTaxRuleCommand): Promise<void> {
    if (command.taxRules.length === 0) {
      return;
    }

    const taxRules: CreateTaxRuleCommand[] = command.taxRules.map(
      (taxRule: CreateTaxRuleCommand): CreateTaxRuleCommand => ({
        ...taxRule,
        match: normalizeTaxRuleMatch(taxRule.match),
        taxId: taxRule.taxId.toLowerCase(),
      }),
    );
    const scopeByTaxId: Map<string, TaxScope> = await this.#findTaxScopes(
      command.storeId,
      taxRules,
    );

    for (const taxRule of taxRules) {
      this.#assertValid(taxRule, scopeByTaxId);
      assertTaxRuleMatchIds(taxRule.match);
    }

    await this.#taxRulePersistenceOutputPort.createMany(
      new CreateManyTaxRuleCommand({
        storeId: command.storeId.toLowerCase(),
        taxRules,
      }),
    );
  }

  #assertValid(
    taxRule: CreateTaxRuleCommand,
    scopeByTaxId: ReadonlyMap<string, TaxScope>,
  ): void {
    const scope: TaxScope | undefined = scopeByTaxId.get(taxRule.taxId);

    if (scope === undefined) {
      throw new TaxNotFoundError();
    }

    if (
      !isValidName(taxRule.name) ||
      !isValidTaxRuleRank(taxRule.rank) ||
      !isValidTaxRuleValidity(taxRule.validity) ||
      !taxRule.match.conditions.every(isValidTaxCondition) ||
      !isValidTaxTreatment(taxRule.treatment, scope)
    ) {
      throw new TaxRuleInvalidError();
    }
  }

  async #findTaxScopes(
    storeId: string,
    taxRules: readonly CreateTaxRuleCommand[],
  ): Promise<Map<string, TaxScope>> {
    const taxIds: string[] = [
      ...new Set(
        taxRules.map((taxRule: CreateTaxRuleCommand): string => taxRule.taxId),
      ),
    ];

    if (!isUuid(storeId) || !taxIds.every(isUuid)) {
      throw new TaxNotFoundError();
    }

    const taxes: Tax[] = await this.#taxPersistenceOutputPort.findMany(
      new TaxFindQuery({ filters: { ids: taxIds, storeIds: [storeId] } }),
    );

    return new Map(
      taxes.map((tax: Tax): [string, TaxScope] => [tax.id, tax.scope]),
    );
  }
}
