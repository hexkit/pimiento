import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type PriceSet } from '../../domain/models/PriceSet.js';
import { CreateManyPriceSetCommand } from '../models/CreateManyPriceSetCommand.js';
import { type CreatePriceCommand } from '../models/CreatePriceCommand.js';
import { type CreatePriceSetCommand } from '../models/CreatePriceSetCommand.js';
import { PriceSetFindQuery } from '../models/PriceSetFindQuery.js';
import { type PriceSetToCreate } from '../models/PriceSetToCreate.js';
import { type PriceToCreate } from '../models/PriceToCreate.js';

@injectable()
export class PriceSetManagementInputPort {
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
    priceSets: readonly PriceSetToCreate[],
  ): Promise<PriceSet[]> {
    const command: CreateManyPriceSetCommand = new CreateManyPriceSetCommand(
      priceSets.map((priceSet: PriceSetToCreate): CreatePriceSetCommand =>
        this.#toCreatePriceSetCommand(priceSet),
      ),
    );
    const ids: string[] = command.priceSets.map(
      (priceSet: CreatePriceSetCommand): string => priceSet.id,
    );

    await this.#commandBus.send(command);

    const createdPriceSets: PriceSet[] = await this.#queryBus.send<PriceSet[]>(
      new PriceSetFindQuery({
        filters: {
          ids,
        },
      }),
    );

    return this.#orderByIds(createdPriceSets, ids);
  }

  #orderByIds(
    priceSets: readonly PriceSet[],
    ids: readonly string[],
  ): PriceSet[] {
    const priceSetById: Map<string, PriceSet> = new Map(
      priceSets.map((priceSet: PriceSet): [string, PriceSet] => [
        priceSet.id,
        priceSet,
      ]),
    );

    return ids.flatMap((id: string): PriceSet[] => {
      const priceSet: PriceSet | undefined = priceSetById.get(id);

      return priceSet === undefined ? [] : [priceSet];
    });
  }

  #toCreatePriceSetCommand(priceSet: PriceSetToCreate): CreatePriceSetCommand {
    const priceSetId: string = this.#uuidV4Generator.generate();

    return {
      id: priceSetId,
      prices: priceSet.prices.map(
        (price: PriceToCreate): CreatePriceCommand => ({
          currencyCode: price.currencyCode,
          decimals: price.decimals,
          id: this.#uuidV4Generator.generate(),
          priceSetId,
          value: price.value,
        }),
      ),
    };
  }
}
