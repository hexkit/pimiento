import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { queryBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { priceDirectoryOutputPortIdentifier } from '../../../../priceDirectory/application/ports/PriceDirectoryOutputPort.js';
import { productOptionPersistenceOutputPortIdentifier } from '../../../../productOptions/application/ports/ProductOptionPersistenceOutputPort.js';
import { productPersistenceOutputPortIdentifier } from '../../../../products/application/ports/ProductPersistenceOutputPort.js';
import { productVariantPersistenceOutputPortIdentifier } from '../../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { PublishedProductFindQueryHandler } from '../../../application/handlers/PublishedProductFindQueryHandler.js';
import { PublishedProductVariantFindQueryHandler } from '../../../application/handlers/PublishedProductVariantFindQueryHandler.js';
import { PublishedProductInputPort } from '../../../application/ports/PublishedProductInputPort.js';
import { PublishedProductVariantInputPort } from '../../../application/ports/PublishedProductVariantInputPort.js';
import { PublishedProductContainerModule } from './PublishedProductContainerModule.js';

describe(PublishedProductContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          queryBusIdentifier,
          priceDirectoryOutputPortIdentifier,
          productOptionPersistenceOutputPortIdentifier,
          productPersistenceOutputPortIdentifier,
          productVariantPersistenceOutputPortIdentifier,
        ] as ServiceIdentifier[]) {
          container.bind(serviceIdentifier).toConstantValue({});
        }

        container.load(new PublishedProductContainerModule());
      });

      it.each<[string, Newable<object>]>([
        ['PublishedProductFindQueryHandler', PublishedProductFindQueryHandler],
        ['PublishedProductInputPort', PublishedProductInputPort],
        [
          'PublishedProductVariantFindQueryHandler',
          PublishedProductVariantFindQueryHandler,
        ],
        ['PublishedProductVariantInputPort', PublishedProductVariantInputPort],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );
    });
  });
});
