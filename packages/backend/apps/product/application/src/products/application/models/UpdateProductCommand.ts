import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type ProductStatus } from '../../domain/models/ProductStatus.js';
import { type CreateProductImageCommand } from './CreateProductImageCommand.js';
import { type SetProductOptionCommand } from './SetProductOptionCommand.js';

@Command({
  identifier: 'product.product.update',
})
export class UpdateProductCommand {
  public readonly categoryIds: readonly string[] | undefined;
  public readonly categoryIdsToAdd: readonly string[];
  public readonly categoryIdsToRemove: readonly string[];
  public readonly description: string | null | undefined;
  public readonly handle: string | undefined;
  public readonly height: number | null | undefined;
  public readonly hsCode: string | null | undefined;
  public readonly id: string;
  public readonly images: readonly CreateProductImageCommand[] | undefined;
  public readonly length: number | null | undefined;
  public readonly material: string | null | undefined;
  public readonly midCode: string | null | undefined;
  public readonly options: readonly SetProductOptionCommand[] | undefined;
  public readonly originCountry: string | null | undefined;
  public readonly shippingProfileId: string | null | undefined;
  public readonly status: ProductStatus | undefined;
  public readonly storeId: string;
  public readonly subtitle: string | null | undefined;
  public readonly tagIds: readonly string[] | undefined;
  public readonly tagIdsToAdd: readonly string[];
  public readonly tagIdsToRemove: readonly string[];
  public readonly thumbnail: string | null | undefined;
  public readonly title: string | undefined;
  public readonly typeId: string | null | undefined;
  public readonly weight: number | null | undefined;
  public readonly width: number | null | undefined;

  constructor(properties: UpdateProductCommand) {
    this.categoryIds = properties.categoryIds;
    this.categoryIdsToAdd = properties.categoryIdsToAdd;
    this.categoryIdsToRemove = properties.categoryIdsToRemove;
    this.description = properties.description;
    this.handle = properties.handle;
    this.height = properties.height;
    this.hsCode = properties.hsCode;
    this.id = properties.id;
    this.images = properties.images;
    this.length = properties.length;
    this.material = properties.material;
    this.midCode = properties.midCode;
    this.options = properties.options;
    this.originCountry = properties.originCountry;
    this.shippingProfileId = properties.shippingProfileId;
    this.status = properties.status;
    this.storeId = properties.storeId;
    this.subtitle = properties.subtitle;
    this.tagIds = properties.tagIds;
    this.tagIdsToAdd = properties.tagIdsToAdd;
    this.tagIdsToRemove = properties.tagIdsToRemove;
    this.thumbnail = properties.thumbnail;
    this.title = properties.title;
    this.typeId = properties.typeId;
    this.weight = properties.weight;
    this.width = properties.width;
  }
}
