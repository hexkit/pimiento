import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type StockLocation } from '../../domain/models/StockLocation.js';
import { StockLocationFindQuery } from '../models/StockLocationFindQuery.js';
import { StockLocationNotFoundError } from '../models/StockLocationNotFoundError.js';
import { type StockLocationReference } from '../models/StockLocationReference.js';
import {
  type StockLocationPersistenceOutputPort,
  stockLocationPersistenceOutputPortIdentifier,
} from '../ports/StockLocationPersistenceOutputPort.js';

@injectable()
export class StockLocationScopeService {
  readonly #stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort;

  constructor(
    @inject(stockLocationPersistenceOutputPortIdentifier)
    stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort,
  ) {
    this.#stockLocationPersistenceOutputPort =
      stockLocationPersistenceOutputPort;
  }

  public async assertStockLocationsOfStores(
    references: readonly StockLocationReference[],
  ): Promise<void> {
    if (
      !references.every(
        ({ stockLocationId, storeId }: StockLocationReference): boolean =>
          isUuid(stockLocationId) && isUuid(storeId),
      )
    ) {
      throw new StockLocationNotFoundError();
    }

    const stockLocations: StockLocation[] =
      await this.#stockLocationPersistenceOutputPort.findMany(
        new StockLocationFindQuery({
          filters: {
            ids: this.#toDistinct(
              references.map(
                ({ stockLocationId }: StockLocationReference): string =>
                  stockLocationId,
              ),
            ),
            storeIds: this.#toDistinct(
              references.map(
                ({ storeId }: StockLocationReference): string => storeId,
              ),
            ),
          },
        }),
      );
    const storeIdByStockLocationId: ReadonlyMap<string, string> = new Map(
      stockLocations.map((stockLocation: StockLocation): [string, string] => [
        stockLocation.id,
        stockLocation.storeId,
      ]),
    );

    if (
      !references.every(
        ({ stockLocationId, storeId }: StockLocationReference): boolean =>
          storeIdByStockLocationId.get(stockLocationId.toLowerCase()) ===
          storeId.toLowerCase(),
      )
    ) {
      throw new StockLocationNotFoundError();
    }
  }

  #toDistinct(ids: readonly string[]): string[] {
    return [...new Set(ids.map((id: string): string => id.toLowerCase()))];
  }
}
