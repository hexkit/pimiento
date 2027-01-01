import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type StockLocationAddress } from '../../domain/models/StockLocationAddress.js';
import { type StockLocationToUpdate } from './StockLocationToUpdate.js';

@Command({
  identifier: 'fulfillment.stockLocation.update',
})
export class UpdateStockLocationCommand {
  public readonly address: StockLocationAddress | undefined;
  public readonly id: string;
  public readonly name: string | undefined;
  public readonly storeId: string;

  constructor(properties: StockLocationToUpdate) {
    this.address = properties.address;
    this.id = properties.id;
    this.name = properties.name;
    this.storeId = properties.storeId;
  }
}
