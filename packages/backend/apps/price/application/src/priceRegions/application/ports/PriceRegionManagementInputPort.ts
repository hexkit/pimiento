import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type PriceRegion } from '../../domain/models/PriceRegion.js';
import { CreateManyPriceRegionCommand } from '../models/CreateManyPriceRegionCommand.js';
import { type CreatePriceRegionCommand } from '../models/CreatePriceRegionCommand.js';
import { type CreatePriceRegionCountryCommand } from '../models/CreatePriceRegionCountryCommand.js';
import { DeleteManyPriceRegionCommand } from '../models/DeleteManyPriceRegionCommand.js';
import { PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';
import { PriceRegionNotFoundError } from '../models/PriceRegionNotFoundError.js';
import { type PriceRegionToCreate } from '../models/PriceRegionToCreate.js';
import { type PriceRegionToUpdate } from '../models/PriceRegionToUpdate.js';
import { UpdatePriceRegionCommand } from '../models/UpdatePriceRegionCommand.js';

const DEFAULT_PRICES_INCLUDE_TAX: boolean = true;

@injectable()
export class PriceRegionManagementInputPort {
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
    priceRegions: readonly PriceRegionToCreate[],
  ): Promise<PriceRegion[]> {
    const command: CreateManyPriceRegionCommand =
      new CreateManyPriceRegionCommand(
        priceRegions.map(
          (priceRegion: PriceRegionToCreate): CreatePriceRegionCommand =>
            this.#toCreatePriceRegionCommand(priceRegion),
        ),
      );
    const ids: string[] = command.priceRegions.map(
      (priceRegion: CreatePriceRegionCommand): string => priceRegion.id,
    );

    await this.#commandBus.send(command);

    const createdPriceRegions: PriceRegion[] = await this.findMany(
      new PriceRegionFindQuery({ filters: { ids } }),
    );

    return this.#orderByIds(createdPriceRegions, ids);
  }

  public async deleteMany(
    properties: DeleteManyPriceRegionCommand,
  ): Promise<void> {
    await this.#commandBus.send(new DeleteManyPriceRegionCommand(properties));
  }

  public async findMany(
    properties: PriceRegionFindQuery,
  ): Promise<PriceRegion[]> {
    return this.#queryBus.send<PriceRegion[]>(
      new PriceRegionFindQuery(properties),
    );
  }

  public async findOne(
    properties: PriceRegionFindQuery,
  ): Promise<PriceRegion | null> {
    const [priceRegion]: PriceRegion[] = await this.findMany(properties);

    return priceRegion ?? null;
  }

  public async update(priceRegion: PriceRegionToUpdate): Promise<PriceRegion> {
    await this.#commandBus.send(
      new UpdatePriceRegionCommand({
        countries:
          priceRegion.countryCodes === undefined
            ? undefined
            : this.#toCreatePriceRegionCountryCommands(
                priceRegion.id,
                priceRegion.countryCodes,
              ),
        currencyCode: priceRegion.currencyCode,
        id: priceRegion.id,
        name: priceRegion.name,
        pricesIncludeTax: priceRegion.pricesIncludeTax,
        storeId: priceRegion.storeId,
      }),
    );

    const updatedPriceRegion: PriceRegion | null = await this.findOne(
      new PriceRegionFindQuery({
        filters: {
          ids: [priceRegion.id],
          storeIds: [priceRegion.storeId],
        },
      }),
    );

    if (updatedPriceRegion === null) {
      throw new PriceRegionNotFoundError();
    }

    return updatedPriceRegion;
  }

  #orderByIds(
    priceRegions: readonly PriceRegion[],
    ids: readonly string[],
  ): PriceRegion[] {
    const priceRegionById: Map<string, PriceRegion> = new Map(
      priceRegions.map((priceRegion: PriceRegion): [string, PriceRegion] => [
        priceRegion.id,
        priceRegion,
      ]),
    );

    return ids.flatMap((id: string): PriceRegion[] => {
      const priceRegion: PriceRegion | undefined = priceRegionById.get(id);

      return priceRegion === undefined ? [] : [priceRegion];
    });
  }

  #toCreatePriceRegionCommand(
    priceRegion: PriceRegionToCreate,
  ): CreatePriceRegionCommand {
    const id: string = this.#uuidV4Generator.generate();

    return {
      countries: this.#toCreatePriceRegionCountryCommands(
        id,
        priceRegion.countryCodes,
      ),
      currencyCode: priceRegion.currencyCode,
      id,
      name: priceRegion.name,
      pricesIncludeTax:
        priceRegion.pricesIncludeTax ?? DEFAULT_PRICES_INCLUDE_TAX,
      storeId: priceRegion.storeId,
    };
  }

  #toCreatePriceRegionCountryCommands(
    regionId: string,
    countryCodes: readonly string[],
  ): CreatePriceRegionCountryCommand[] {
    return countryCodes.map(
      (countryCode: string): CreatePriceRegionCountryCommand => ({
        countryCode,
        id: this.#uuidV4Generator.generate(),
        regionId,
      }),
    );
  }
}
