import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { Client } from '@elastic/elasticsearch';
import { configServiceIdentifier } from '@inversifyjs/config';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { indexedProductPersistenceOutputPortIdentifier } from '../../../application/ports/IndexedProductPersistenceOutputPort.js';
import { ProductIndexEnvironmentService } from '../../../application/services/ProductIndexEnvironmentService.js';
import { IndexedProductPersistenceElasticsearchAdapter } from '../../elasticsearch/adapters/IndexedProductPersistenceElasticsearchAdapter.js';
import { IndexedProductPersistenceContainerModule } from './IndexedProductPersistenceContainerModule.js';

describe(IndexedProductPersistenceContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(configServiceIdentifier).toConstantValue({
          get: () => ({
            PIMIENTO_PRODUCT_ELASTICSEARCH_URL: 'http://localhost:9200',
          }),
        });
        container.load(new IndexedProductPersistenceContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        ['Client', Client, Client],
        [
          'ProductIndexEnvironmentService',
          ProductIndexEnvironmentService,
          ProductIndexEnvironmentService,
        ],
        [
          'indexedProductPersistenceOutputPortIdentifier',
          indexedProductPersistenceOutputPortIdentifier,
          IndexedProductPersistenceElasticsearchAdapter,
        ],
      ])(
        'should bind %s as a singleton',
        (
          _: string,
          serviceIdentifier: ServiceIdentifier<object>,
          expected: Newable<object>,
        ) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(expected);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );
    });
  });
});
