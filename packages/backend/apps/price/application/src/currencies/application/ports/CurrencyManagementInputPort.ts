import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type Currency } from '../../domain/models/Currency.js';
import { type CreateCurrencyCommand } from '../models/CreateCurrencyCommand.js';
import { CreateManyCurrencyCommand } from '../models/CreateManyCurrencyCommand.js';
import { CurrencyFindQuery } from '../models/CurrencyFindQuery.js';
import { CurrencyInvalidError } from '../models/CurrencyInvalidError.js';
import { type CurrencyToCreate } from '../models/CurrencyToCreate.js';
import { type CurrencyToUpdate } from '../models/CurrencyToUpdate.js';
import { DeleteCurrencyCommand } from '../models/DeleteCurrencyCommand.js';
import { UpdateCurrencyCommand } from '../models/UpdateCurrencyCommand.js';

@injectable()
export class CurrencyManagementInputPort {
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
    currencies: readonly CurrencyToCreate[],
  ): Promise<Currency[]> {
    for (const currency of currencies) {
      this.#assertText(currency);
    }

    const command: CreateManyCurrencyCommand =
      this.#toCreateManyCurrencyCommand(currencies);

    await this.#commandBus.send(command);

    return this.#queryBus.send<Currency[]>(
      new CurrencyFindQuery({
        filters: {
          codes: command.currencies.map(
            (currency: CreateCurrencyCommand): string => currency.code,
          ),
        },
      }),
    );
  }

  public async delete(id: string): Promise<void> {
    await this.#commandBus.send(new DeleteCurrencyCommand(id));
  }

  public async findMany(properties: CurrencyFindQuery): Promise<Currency[]> {
    return this.#queryBus.send<Currency[]>(new CurrencyFindQuery(properties));
  }

  public async findOne(
    properties: CurrencyFindQuery,
  ): Promise<Currency | null> {
    const [currency]: Currency[] = await this.findMany(properties);

    return currency ?? null;
  }

  public async update(currency: CurrencyToUpdate): Promise<Currency | null> {
    this.#assertText(currency);

    const query: CurrencyFindQuery = new CurrencyFindQuery({
      filters: {
        codes: [currency.code],
      },
    });

    await this.#commandBus.send(new UpdateCurrencyCommand(query, currency));

    const currencies: Currency[] = await this.#queryBus.send<Currency[]>(query);

    return currencies.at(0) ?? null;
  }

  #assertText(currency: {
    name?: string;
    native_symbol?: string;
    symbol?: string;
  }): void {
    if (
      currency.name === '' ||
      currency.native_symbol === '' ||
      currency.symbol === ''
    ) {
      throw new CurrencyInvalidError();
    }
  }

  #toCreateCurrencyCommand(currency: CurrencyToCreate): CreateCurrencyCommand {
    return {
      code: currency.code,
      decimal_digits: currency.decimal_digits,
      id: this.#uuidV4Generator.generate(),
      name: currency.name,
      native_symbol: currency.native_symbol,
      symbol: currency.symbol,
    };
  }

  #toCreateManyCurrencyCommand(
    currencies: readonly CurrencyToCreate[],
  ): CreateManyCurrencyCommand {
    return new CreateManyCurrencyCommand(
      currencies.map((currency: CurrencyToCreate): CreateCurrencyCommand =>
        this.#toCreateCurrencyCommand(currency),
      ),
    );
  }
}
