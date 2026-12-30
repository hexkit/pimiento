import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import {
  type ProductEventOutputPort,
  productEventOutputPortIdentifier,
} from '../../../products/application/ports/ProductEventOutputPort.js';
import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { DeleteManyProductVariantCommand } from '../models/DeleteManyProductVariantCommand.js';
import { ProductVariantRemovalService } from '../services/ProductVariantRemovalService.js';
import { ProductVariantScopeService } from '../services/ProductVariantScopeService.js';

@CommandHandler({
  command: DeleteManyProductVariantCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyProductVariantCommandHandler implements CqrsCommandHandler<DeleteManyProductVariantCommand> {
  readonly #productEventOutputPort: ProductEventOutputPort;
  readonly #productVariantRemovalService: ProductVariantRemovalService;
  readonly #productVariantScopeService: ProductVariantScopeService;

  constructor(
    @inject(ProductVariantRemovalService)
    productVariantRemovalService: ProductVariantRemovalService,
    @inject(ProductVariantScopeService)
    productVariantScopeService: ProductVariantScopeService,
    @inject(productEventOutputPortIdentifier)
    productEventOutputPort: ProductEventOutputPort,
  ) {
    this.#productEventOutputPort = productEventOutputPort;
    this.#productVariantRemovalService = productVariantRemovalService;
    this.#productVariantScopeService = productVariantScopeService;
  }

  public async handle(command: DeleteManyProductVariantCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    const productVariants: ProductVariant[] =
      await this.#productVariantScopeService.findProductVariantsOfProduct(
        command,
      );

    try {
      await this.#productVariantRemovalService.remove(productVariants);
    } finally {
      await this.#productEventOutputPort.publishUpdated([command.productId]);
    }
  }
}
