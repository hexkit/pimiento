import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { IndexedProductFindQueryHandler } from '../../../application/handlers/IndexedProductFindQueryHandler.js';
import { IndexedProductInputPort } from '../../../application/ports/IndexedProductInputPort.js';

export class IndexedProductContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(IndexedProductFindQueryHandler).toSelf().inSingletonScope();

      options.bind(IndexedProductInputPort).toSelf().inSingletonScope();
    });
  }
}
