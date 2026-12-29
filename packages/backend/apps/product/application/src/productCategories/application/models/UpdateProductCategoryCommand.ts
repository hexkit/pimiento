import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

@Command({
  identifier: 'product.productCategory.update',
})
export class UpdateProductCategoryCommand {
  public readonly description: string | undefined;
  public readonly handle: string | undefined;
  public readonly id: string;
  public readonly isActive: boolean | undefined;
  public readonly isInternal: boolean | undefined;
  public readonly name: string | undefined;
  public readonly parentCategoryId: string | null | undefined;
  public readonly rank: number | undefined;
  public readonly storeId: string;
  public readonly taxClassId: string | null | undefined;

  constructor(properties: UpdateProductCategoryCommand) {
    this.description = properties.description;
    this.handle = properties.handle;
    this.id = properties.id;
    this.isActive = properties.isActive;
    this.isInternal = properties.isInternal;
    this.name = properties.name;
    this.parentCategoryId = properties.parentCategoryId;
    this.rank = properties.rank;
    this.storeId = properties.storeId;
    this.taxClassId = properties.taxClassId;
  }
}
