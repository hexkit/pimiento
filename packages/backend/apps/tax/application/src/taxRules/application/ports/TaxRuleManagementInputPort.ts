import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type TaxRule } from '../../domain/models/TaxRule.js';
import { CreateManyTaxRuleCommand } from '../models/CreateManyTaxRuleCommand.js';
import { type CreateTaxRuleCommand } from '../models/CreateTaxRuleCommand.js';
import { DeleteManyTaxRuleCommand } from '../models/DeleteManyTaxRuleCommand.js';
import { TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import { TaxRuleNotFoundError } from '../models/TaxRuleNotFoundError.js';
import { type TaxRuleToCreate } from '../models/TaxRuleToCreate.js';
import { UpdateTaxRuleCommand } from '../models/UpdateTaxRuleCommand.js';

@injectable()
export class TaxRuleManagementInputPort {
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;
  readonly #uuidV4Generator: UuidV4Generator;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
    @inject(UuidV4Generator)
    uuidV4Generator: UuidV4Generator,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
    this.#uuidV4Generator = uuidV4Generator;
  }

  public async createMany(
    storeId: string,
    taxRules: readonly TaxRuleToCreate[],
  ): Promise<TaxRule[]> {
    const command: CreateManyTaxRuleCommand = new CreateManyTaxRuleCommand({
      storeId,
      taxRules: taxRules.map(
        (taxRule: TaxRuleToCreate): CreateTaxRuleCommand => ({
          ...taxRule,
          id: this.#uuidV4Generator.generate(),
        }),
      ),
    });

    await this.#commandBus.send(command);

    const ids: string[] = command.taxRules.map(
      (taxRule: CreateTaxRuleCommand): string => taxRule.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(properties: DeleteManyTaxRuleCommand): Promise<void> {
    await this.#commandBus.send(new DeleteManyTaxRuleCommand(properties));
  }

  public async findMany(properties: TaxRuleFindQuery): Promise<TaxRule[]> {
    return this.#queryBus.send<TaxRule[]>(new TaxRuleFindQuery(properties));
  }

  public async findOne(properties: TaxRuleFindQuery): Promise<TaxRule | null> {
    const [taxRule]: TaxRule[] = await this.findMany(properties);

    return taxRule ?? null;
  }

  public async update(properties: UpdateTaxRuleCommand): Promise<TaxRule> {
    await this.#commandBus.send(new UpdateTaxRuleCommand(properties));

    const updatedTaxRule: TaxRule | null = await this.findOne({
      filters: { ids: [properties.id], storeIds: [properties.storeId] },
      pagination: undefined,
    });

    if (updatedTaxRule === null) {
      throw new TaxRuleNotFoundError();
    }

    return updatedTaxRule;
  }
}
