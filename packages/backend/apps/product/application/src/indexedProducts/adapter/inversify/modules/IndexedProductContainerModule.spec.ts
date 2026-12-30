import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { queryBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { IndexedProductFindQueryHandler } from '../../../application/handlers/IndexedProductFindQueryHandler.js';
import { IndexedProductInputPort } from '../../../application/ports/IndexedProductInputPort.js';
import { indexedProductPersistenceOutputPortIdentifier } from '../../../application/ports/IndexedProductPersistenceOutputPort.js';
import { IndexedProductContainerModule } from './IndexedProductContainerModule.js';

describe(IndexedProductContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          queryBusIdentifier,
          indexedProductPersistenceOutputPortIdentifier,
        ] as ServiceIdentifier[]) {
          container.bind(serviceIdentifier).toConstantValue({});
        }

        container.load(new IndexedProductContainerModule());
      });

      it.each<[string, Newable<object>]>([
        ['IndexedProductFindQueryHandler', IndexedProductFindQueryHandler],
        ['IndexedProductInputPort', IndexedProductInputPort],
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
