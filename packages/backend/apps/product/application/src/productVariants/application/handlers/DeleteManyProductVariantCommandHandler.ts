import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { DeleteManyProductVariantCommand } from '../models/DeleteManyProductVariantCommand.js';
import { ProductVariantRemovalService } from '../services/ProductVariantRemovalService.js';
import { ProductVariantScopeService } from '../services/ProductVariantScopeService.js';

@CommandHandler({
  command: DeleteManyProductVariantCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyProductVariantCommandHandler implements CqrsCommandHandler<DeleteManyProductVariantCommand> {
  readonly #productVariantRemovalService: ProductVariantRemovalService;
  readonly #productVariantScopeService: ProductVariantScopeService;

  constructor(
    @inject(ProductVariantRemovalService)
    productVariantRemovalService: ProductVariantRemovalService,
    @inject(ProductVariantScopeService)
    productVariantScopeService: ProductVariantScopeService,
  ) {
    this.#productVariantRemovalService = productVariantRemovalService;
    this.#productVariantScopeService = productVariantScopeService;
  }

  public async handle(command: DeleteManyProductVariantCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#productVariantRemovalService.remove(
      await this.#productVariantScopeService.findProductVariantsOfProduct(
        command,
      ),
    );
  }
}
