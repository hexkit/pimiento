import 'reflect-metadata';

import { RPC, Service } from '@inversifyjs/grpc-core';
import {
  type Currency,
  type CurrencyCodeFindQuery,
  CurrencyManagementInputPort,
  type CurrencyToCreate,
  type CurrencyToUpdate,
} from '@pimiento/backend-price-application';
import {
  type Currency as CurrencyMessage,
  type CreateCurrency,
  type CreateManyCurrencyRequest,
  type CreateManyCurrencyResponse,
  CurrencyServiceService,
  type DeleteCurrencyRequest,
  type DeleteCurrencyResponse,
  type FindCurrencyRequest,
  type FindCurrencyResponse,
  type UpdateCurrencyRequest,
  type UpdateCurrencyResponse,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

@Service(CurrencyServiceService)
export class CurrencyGrpcService {
  readonly #currencyManagementInputPort: CurrencyManagementInputPort;

  constructor(
    @inject(CurrencyManagementInputPort)
    currencyManagementInputPort: CurrencyManagementInputPort,
  ) {
    this.#currencyManagementInputPort = currencyManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyCurrencyRequest;
  }): Promise<CreateManyCurrencyResponse> {
    const currencies: Currency[] =
      await this.#currencyManagementInputPort.createMany(
        call.request.currencies.map(
          (currency: CreateCurrency): CurrencyToCreate =>
            this.#toCurrencyToCreate(currency),
        ),
      );

    return {
      currencies: currencies.map((currency: Currency): CurrencyMessage =>
        this.#toCurrencyMessage(currency),
      ),
    };
  }

  @RPC('delete')
  public async delete(call: {
    request: DeleteCurrencyRequest;
  }): Promise<DeleteCurrencyResponse> {
    await this.#currencyManagementInputPort.delete(call.request.id);

    return {};
  }

  @RPC('find')
  public async find(call: {
    request: FindCurrencyRequest;
  }): Promise<FindCurrencyResponse> {
    const currencies: Currency[] = await this.#currencyManagementInputPort.find(
      this.#toCurrencyFindProperties(call.request),
    );

    return {
      currencies: currencies.map((currency: Currency): CurrencyMessage =>
        this.#toCurrencyMessage(currency),
      ),
    };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateCurrencyRequest;
  }): Promise<UpdateCurrencyResponse> {
    const currency: Currency | null =
      await this.#currencyManagementInputPort.update(
        this.#toCurrencyToUpdate(call.request),
      );

    if (currency === null) {
      return {};
    }

    return {
      currency: this.#toCurrencyMessage(currency),
    };
  }

  #toCurrencyFindProperties(
    request: FindCurrencyRequest,
  ): Partial<CurrencyCodeFindQuery> {
    if (request.codes.length === 0) {
      return {};
    }

    return {
      codes: request.codes,
    };
  }

  #toCurrencyMessage(currency: Currency): CurrencyMessage {
    return {
      code: currency.code,
      decimalDigits: currency.decimal_digits,
      id: currency.id,
      name: currency.name,
      nativeSymbol: currency.native_symbol,
      symbol: currency.symbol,
    };
  }

  #toCurrencyToCreate(currency: CreateCurrency): CurrencyToCreate {
    return {
      code: currency.code,
      decimal_digits: currency.decimalDigits,
      name: currency.name,
      native_symbol: currency.nativeSymbol,
      symbol: currency.symbol,
    };
  }

  #toCurrencyToUpdate(request: UpdateCurrencyRequest): CurrencyToUpdate {
    const currencyToUpdate: CurrencyToUpdate = {
      code: request.code,
    };

    if (request.decimalDigits !== undefined) {
      currencyToUpdate.decimal_digits = request.decimalDigits;
    }

    if (request.name !== undefined) {
      currencyToUpdate.name = request.name;
    }

    if (request.nativeSymbol !== undefined) {
      currencyToUpdate.native_symbol = request.nativeSymbol;
    }

    if (request.symbol !== undefined) {
      currencyToUpdate.symbol = request.symbol;
    }

    return currencyToUpdate;
  }
}
