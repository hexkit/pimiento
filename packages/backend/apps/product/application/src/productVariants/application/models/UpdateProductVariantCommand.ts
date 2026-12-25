import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type PriceSetToCreate } from '../../../priceSets/application/models/PriceSetToCreate.js';

@Command({
  identifier: 'product.productVariant.update',
})
export class UpdateProductVariantCommand {
  public readonly barcode: string | null | undefined;
  public readonly ean: string | null | undefined;
  public readonly height: number | null | undefined;
  public readonly hsCode: string | null | undefined;
  public readonly id: string;
  public readonly imageIds: readonly string[] | undefined;
  public readonly length: number | null | undefined;
  public readonly material: string | null | undefined;
  public readonly midCode: string | null | undefined;
  public readonly optionValueIds: readonly string[] | undefined;
  public readonly originCountry: string | null | undefined;
  public readonly priceSet: PriceSetToCreate | undefined;
  public readonly productId: string;
  public readonly rank: number | undefined;
  public readonly sku: string | null | undefined;
  public readonly storeId: string;
  public readonly thumbnail: string | null | undefined;
  public readonly title: string | undefined;
  public readonly upc: string | null | undefined;
  public readonly weight: number | null | undefined;
  public readonly width: number | null | undefined;

  constructor(properties: UpdateProductVariantCommand) {
    this.barcode = properties.barcode;
    this.ean = properties.ean;
    this.height = properties.height;
    this.hsCode = properties.hsCode;
    this.id = properties.id;
    this.imageIds = properties.imageIds;
    this.length = properties.length;
    this.material = properties.material;
    this.midCode = properties.midCode;
    this.optionValueIds = properties.optionValueIds;
    this.originCountry = properties.originCountry;
    this.priceSet = properties.priceSet;
    this.productId = properties.productId;
    this.rank = properties.rank;
    this.sku = properties.sku;
    this.storeId = properties.storeId;
    this.thumbnail = properties.thumbnail;
    this.title = properties.title;
    this.upc = properties.upc;
    this.weight = properties.weight;
    this.width = properties.width;
  }
}
