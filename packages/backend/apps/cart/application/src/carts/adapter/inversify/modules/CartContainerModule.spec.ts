import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { CartShippingOptionFinder } from '../../../../cartShippingOptions/application/services/CartShippingOptionFinder.js';
import { fulfillmentDirectoryOutputPortIdentifier } from '../../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { CountryCurrencyFinder } from '../../../../prices/application/services/CountryCurrencyFinder.js';
import { PriceFinder } from '../../../../prices/application/services/PriceFinder.js';
import { CatalogItemFinder } from '../../../../productCatalog/application/services/CatalogItemFinder.js';
import { StoreReferenceResolver } from '../../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { taxCalculationOutputPortIdentifier } from '../../../../taxes/application/ports/TaxCalculationOutputPort.js';
import { UserReferenceResolver } from '../../../../userDirectory/application/services/UserReferenceResolver.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { AddCartItemsCommandHandler } from '../../../application/handlers/AddCartItemsCommandHandler.js';
import { AddCartShippingMethodCommandHandler } from '../../../application/handlers/AddCartShippingMethodCommandHandler.js';
import { CartFindQueryHandler } from '../../../application/handlers/CartFindQueryHandler.js';
import { CompleteCartCommandHandler } from '../../../application/handlers/CompleteCartCommandHandler.js';
import { CreateCartCommandHandler } from '../../../application/handlers/CreateCartCommandHandler.js';
import { DeleteCartItemCommandHandler } from '../../../application/handlers/DeleteCartItemCommandHandler.js';
import { DeleteCartShippingMethodCommandHandler } from '../../../application/handlers/DeleteCartShippingMethodCommandHandler.js';
import { UpdateCartCommandHandler } from '../../../application/handlers/UpdateCartCommandHandler.js';
import { UpdateCartItemCommandHandler } from '../../../application/handlers/UpdateCartItemCommandHandler.js';
import { CartManagementInputPort } from '../../../application/ports/CartManagementInputPort.js';
import { cartPersistenceOutputPortIdentifier } from '../../../application/ports/CartPersistenceOutputPort.js';
import { CartResolver } from '../../../application/services/CartResolver.js';
import { OpenCartFinder } from '../../../application/services/OpenCartFinder.js';
import { TaxedCartResolver } from '../../../application/services/TaxedCartResolver.js';
import { CartPersistencePrismaAdapter } from '../../prisma/adapters/CartPersistencePrismaAdapter.js';
import { CartContainerModule } from './CartContainerModule.js';

const PRISMA_CLIENT_IDENTIFIER: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(CartContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          CatalogItemFinder,
          CountryCurrencyFinder,
          PriceFinder,
          StoreReferenceResolver,
          UserReferenceResolver,
          CartShippingOptionFinder,
          commandBusIdentifier,
          fulfillmentDirectoryOutputPortIdentifier,
          PRISMA_CLIENT_IDENTIFIER,
          queryBusIdentifier,
          taxCalculationOutputPortIdentifier,
        ] as ServiceIdentifier[]) {
          container
            .bind(serviceIdentifier)
            .toConstantValue({ get: (): object => ({}) });
        }

        container.load(new UuidContainerModule(), new CartContainerModule());
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'AddCartItemsCommandHandler',
          AddCartItemsCommandHandler,
          AddCartItemsCommandHandler,
        ],
        [
          'AddCartShippingMethodCommandHandler',
          AddCartShippingMethodCommandHandler,
          AddCartShippingMethodCommandHandler,
        ],
        ['CartFindQueryHandler', CartFindQueryHandler, CartFindQueryHandler],
        [
          'CompleteCartCommandHandler',
          CompleteCartCommandHandler,
          CompleteCartCommandHandler,
        ],
        [
          'CreateCartCommandHandler',
          CreateCartCommandHandler,
          CreateCartCommandHandler,
        ],
        [
          'DeleteCartItemCommandHandler',
          DeleteCartItemCommandHandler,
          DeleteCartItemCommandHandler,
        ],
        [
          'DeleteCartShippingMethodCommandHandler',
          DeleteCartShippingMethodCommandHandler,
          DeleteCartShippingMethodCommandHandler,
        ],
        [
          'UpdateCartCommandHandler',
          UpdateCartCommandHandler,
          UpdateCartCommandHandler,
        ],
        [
          'UpdateCartItemCommandHandler',
          UpdateCartItemCommandHandler,
          UpdateCartItemCommandHandler,
        ],
        [
          'CartManagementInputPort',
          CartManagementInputPort,
          CartManagementInputPort,
        ],
        ['CartResolver', CartResolver, CartResolver],
        ['OpenCartFinder', OpenCartFinder, OpenCartFinder],
        ['TaxedCartResolver', TaxedCartResolver, TaxedCartResolver],
        [
          'CartPersistenceOutputPort',
          cartPersistenceOutputPortIdentifier,
          CartPersistencePrismaAdapter,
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
