import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { type Price } from '../../domain/models/Price.js';
import {
  type PriceDirectoryOutputPort,
  priceDirectoryOutputPortIdentifier,
} from '../ports/PriceDirectoryOutputPort.js';

@injectable()
export class PriceFinder {
  readonly #priceDirectoryOutputPort: PriceDirectoryOutputPort;

  constructor(
    @inject(priceDirectoryOutputPortIdentifier)
    priceDirectoryOutputPort: PriceDirectoryOutputPort,
  ) {
    this.#priceDirectoryOutputPort = priceDirectoryOutputPort;
  }

  public async findByPriceSetId(
    priceSetIds: ReadonlySet<string>,
    deadline: Date,
  ): Promise<Map<string, Price[]>> {
    const prices: Price[] = await this.#priceDirectoryOutputPort.findPrices(
      [...priceSetIds],
      deadline,
    );

    const pricesByPriceSetId: Map<string, Price[]> = new Map<string, Price[]>();

    for (const price of prices) {
      pricesByPriceSetId.set(price.priceSetId, [
        ...(pricesByPriceSetId.get(price.priceSetId) ?? []),
        price,
      ]);
    }

    return pricesByPriceSetId;
  }
}
