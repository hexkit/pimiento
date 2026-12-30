import { Client } from '@elastic/elasticsearch';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { indexedProductPersistenceOutputPortIdentifier } from '../../../application/ports/IndexedProductPersistenceOutputPort.js';
import { ProductIndexEnvironmentService } from '../../../application/services/ProductIndexEnvironmentService.js';
import { IndexedProductPersistenceElasticsearchAdapter } from '../../elasticsearch/adapters/IndexedProductPersistenceElasticsearchAdapter.js';

const MAXIMUM_RETRIES: number = 1;
const REQUEST_TIMEOUT_MILLISECONDS: number = 2000;

export class IndexedProductPersistenceContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductIndexEnvironmentService).toSelf().inSingletonScope();

      options
        .bind(Client)
        .toResolvedValue(
          (
            productIndexEnvironmentService: ProductIndexEnvironmentService,
          ): Client =>
            new Client({
              maxRetries: MAXIMUM_RETRIES,
              node: productIndexEnvironmentService.get().elasticsearchUrl,
              requestTimeout: REQUEST_TIMEOUT_MILLISECONDS,
            }),
          [ProductIndexEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(async (client: Client): Promise<void> => {
          await client.close();
        });

      options
        .bind(indexedProductPersistenceOutputPortIdentifier)
        .to(IndexedProductPersistenceElasticsearchAdapter)
        .inSingletonScope();
    });
  }
}
