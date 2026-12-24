import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { CurrencyService } from '../../../currencies/domain/services/CurrencyService.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { areValidCountryCodes } from '../../domain/calculations/areValidCountryCodes.js';
import { CreateManyPriceRegionCommand } from '../models/CreateManyPriceRegionCommand.js';
import { type CreatePriceRegionCommand } from '../models/CreatePriceRegionCommand.js';
import { type CreatePriceRegionCountryCommand } from '../models/CreatePriceRegionCountryCommand.js';
import { PriceRegionInvalidError } from '../models/PriceRegionInvalidError.js';
import {
  type PriceRegionPersistenceOutputPort,
  priceRegionPersistenceOutputPortIdentifier,
} from '../ports/PriceRegionPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyPriceRegionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyPriceRegionCommandHandler implements CqrsCommandHandler<CreateManyPriceRegionCommand> {
  readonly #currencyService: CurrencyService = new CurrencyService();
  readonly #priceRegionPersistenceOutputPort: PriceRegionPersistenceOutputPort;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(priceRegionPersistenceOutputPortIdentifier)
    priceRegionPersistenceOutputPort: PriceRegionPersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
  ) {
    this.#priceRegionPersistenceOutputPort = priceRegionPersistenceOutputPort;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(command: CreateManyPriceRegionCommand): Promise<void> {
    if (command.priceRegions.length === 0) {
      return;
    }

    if (
      !command.priceRegions.every(
        (priceRegion: CreatePriceRegionCommand): boolean =>
          this.#isValid(priceRegion),
      )
    ) {
      throw new PriceRegionInvalidError();
    }

    const priceRegions: CreatePriceRegionCommand[] =
      await this.#storeReferenceResolver.resolve(command.priceRegions);

    await this.#priceRegionPersistenceOutputPort.createMany(
      new CreateManyPriceRegionCommand(priceRegions),
    );
  }

  #isValid(priceRegion: CreatePriceRegionCommand): boolean {
    return (
      this.#currencyService.isValidCode(priceRegion.currencyCode) &&
      areValidCountryCodes(
        priceRegion.countries.map(
          (country: CreatePriceRegionCountryCommand): string =>
            country.countryCode,
        ),
      )
    );
  }
}
