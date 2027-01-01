import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PublishedProductFindQueryHandler } from '../../../application/handlers/PublishedProductFindQueryHandler.js';
import { PublishedProductVariantFindQueryHandler } from '../../../application/handlers/PublishedProductVariantFindQueryHandler.js';
import { PublishedProductInputPort } from '../../../application/ports/PublishedProductInputPort.js';
import { PublishedProductVariantInputPort } from '../../../application/ports/PublishedProductVariantInputPort.js';

export class PublishedProductContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(PublishedProductFindQueryHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(PublishedProductInputPort).toSelf().inSingletonScope();

      options
        .bind(PublishedProductVariantFindQueryHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(PublishedProductVariantInputPort)
        .toSelf()
        .inSingletonScope();
    });
  }
}
