import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { queryBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { cartPersistenceOutputPortIdentifier } from '../../../../carts/application/ports/CartPersistenceOutputPort.js';
import { fulfillmentDirectoryOutputPortIdentifier } from '../../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { CountryCurrencyFinder } from '../../../../prices/application/services/CountryCurrencyFinder.js';
import { PriceFinder } from '../../../../prices/application/services/PriceFinder.js';
import { CatalogItemFinder } from '../../../../productCatalog/application/services/CatalogItemFinder.js';
import { CartShippingOptionFindQueryHandler } from '../../../application/handlers/CartShippingOptionFindQueryHandler.js';
import { CartShippingOptionInputPort } from '../../../application/ports/CartShippingOptionInputPort.js';
import { CartShippingOptionFinder } from '../../../application/services/CartShippingOptionFinder.js';
import { CartShippingOptionContainerModule } from './CartShippingOptionContainerModule.js';

describe(CartShippingOptionContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          CatalogItemFinder,
          CountryCurrencyFinder,
          PriceFinder,
          cartPersistenceOutputPortIdentifier,
          fulfillmentDirectoryOutputPortIdentifier,
          queryBusIdentifier,
        ] as ServiceIdentifier[]) {
          container
            .bind(serviceIdentifier)
            .toConstantValue({ get: (): object => ({}) });
        }

        container.load(new CartShippingOptionContainerModule());
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'CartShippingOptionFindQueryHandler',
          CartShippingOptionFindQueryHandler,
          CartShippingOptionFindQueryHandler,
        ],
        [
          'CartShippingOptionInputPort',
          CartShippingOptionInputPort,
          CartShippingOptionInputPort,
        ],
        [
          'CartShippingOptionFinder',
          CartShippingOptionFinder,
          CartShippingOptionFinder,
        ],
      ])(
        'should bind %s as a singleton',
        (
          _: string,
          serviceIdentifier: ServiceIdentifier<object>,
          implementation: Newable<object>,
        ) => {
          const instance: object = container.get(serviceIdentifier);

          expect(instance).toBeInstanceOf(implementation);
          expect(container.get(serviceIdentifier)).toBe(instance);
        },
      );
    });
  });
});
