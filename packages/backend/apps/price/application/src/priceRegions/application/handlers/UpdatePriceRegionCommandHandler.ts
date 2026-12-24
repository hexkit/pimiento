import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { CurrencyService } from '../../../currencies/domain/services/CurrencyService.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { areValidCountryCodes } from '../../domain/calculations/areValidCountryCodes.js';
import { type CreatePriceRegionCountryCommand } from '../models/CreatePriceRegionCountryCommand.js';
import { PriceRegionInvalidError } from '../models/PriceRegionInvalidError.js';
import { PriceRegionNotFoundError } from '../models/PriceRegionNotFoundError.js';
import { UpdatePriceRegionCommand } from '../models/UpdatePriceRegionCommand.js';
import {
  type PriceRegionPersistenceOutputPort,
  priceRegionPersistenceOutputPortIdentifier,
} from '../ports/PriceRegionPersistenceOutputPort.js';

@CommandHandler({
  command: UpdatePriceRegionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdatePriceRegionCommandHandler implements CqrsCommandHandler<UpdatePriceRegionCommand> {
  readonly #currencyService: CurrencyService = new CurrencyService();
  readonly #priceRegionPersistenceOutputPort: PriceRegionPersistenceOutputPort;

  constructor(
    @inject(priceRegionPersistenceOutputPortIdentifier)
    priceRegionPersistenceOutputPort: PriceRegionPersistenceOutputPort,
  ) {
    this.#priceRegionPersistenceOutputPort = priceRegionPersistenceOutputPort;
  }

  public async handle(command: UpdatePriceRegionCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new PriceRegionNotFoundError();
    }

    if (
      !this.#isValidCurrencyCode(command.currencyCode) ||
      !this.#areValidCountries(command.countries)
    ) {
      throw new PriceRegionInvalidError();
    }

    await this.#priceRegionPersistenceOutputPort.update(command);
  }

  #areValidCountries(
    countries: readonly CreatePriceRegionCountryCommand[] | undefined,
  ): boolean {
    return (
      countries === undefined ||
      areValidCountryCodes(
        countries.map(
          (country: CreatePriceRegionCountryCommand): string =>
            country.countryCode,
        ),
      )
    );
  }

  #isValidCurrencyCode(currencyCode: string | undefined): boolean {
    return (
      currencyCode === undefined ||
      this.#currencyService.isValidCode(currencyCode)
    );
  }
}
