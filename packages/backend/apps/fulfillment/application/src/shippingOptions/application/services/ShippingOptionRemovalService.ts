import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import {
  type PriceSetOutputPort,
  priceSetOutputPortIdentifier,
} from '../../../priceSets/application/ports/PriceSetOutputPort.js';
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { type ShippingOptionFindFilters } from '../models/ShippingOptionFindFilters.js';
import { ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import {
  type ShippingOptionPersistenceOutputPort,
  shippingOptionPersistenceOutputPortIdentifier,
} from '../ports/ShippingOptionPersistenceOutputPort.js';

@injectable()
export class ShippingOptionRemovalService {
  readonly #priceSetOutputPort: PriceSetOutputPort;
  readonly #shippingOptionPersistenceOutputPort: ShippingOptionPersistenceOutputPort;

  constructor(
    @inject(priceSetOutputPortIdentifier)
    priceSetOutputPort: PriceSetOutputPort,
    @inject(shippingOptionPersistenceOutputPortIdentifier)
    shippingOptionPersistenceOutputPort: ShippingOptionPersistenceOutputPort,
  ) {
    this.#priceSetOutputPort = priceSetOutputPort;
    this.#shippingOptionPersistenceOutputPort =
      shippingOptionPersistenceOutputPort;
  }

  public async removeMany(filters: ShippingOptionFindFilters): Promise<void> {
    await this.remove(
      await this.#shippingOptionPersistenceOutputPort.findMany(
        new ShippingOptionFindQuery({ filters }),
      ),
    );
  }

  public async remove(
    shippingOptions: readonly ShippingOption[],
  ): Promise<void> {
    if (shippingOptions.length === 0) {
      return;
    }

    await this.#priceSetOutputPort.deleteMany(
      shippingOptions.map(
        (shippingOption: ShippingOption): string => shippingOption.priceSetId,
      ),
    );

    await this.#shippingOptionPersistenceOutputPort.deleteMany(
      shippingOptions.map(
        (shippingOption: ShippingOption): string => shippingOption.id,
      ),
    );
  }
}
