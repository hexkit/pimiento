import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { priceSetOutputPortIdentifier } from '../../../../priceSets/application/ports/PriceSetOutputPort.js';
import { serviceZonePersistenceOutputPortIdentifier } from '../../../../serviceZones/application/ports/ServiceZonePersistenceOutputPort.js';
import { shippingProfilePersistenceOutputPortIdentifier } from '../../../../shippingProfiles/application/ports/ShippingProfilePersistenceOutputPort.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { CreateManyShippingOptionCommandHandler } from '../../../application/handlers/CreateManyShippingOptionCommandHandler.js';
import { DeleteManyShippingOptionCommandHandler } from '../../../application/handlers/DeleteManyShippingOptionCommandHandler.js';
import { ShippingOptionFindQueryHandler } from '../../../application/handlers/ShippingOptionFindQueryHandler.js';
import { UpdateShippingOptionCommandHandler } from '../../../application/handlers/UpdateShippingOptionCommandHandler.js';
import { ShippingOptionManagementInputPort } from '../../../application/ports/ShippingOptionManagementInputPort.js';
import {
  type ShippingOptionPersistenceOutputPort,
  shippingOptionPersistenceOutputPortIdentifier,
} from '../../../application/ports/ShippingOptionPersistenceOutputPort.js';
import { ShippingOptionRemovalService } from '../../../application/services/ShippingOptionRemovalService.js';
import { ShippingOptionScopeService } from '../../../application/services/ShippingOptionScopeService.js';
import { ShippingOptionPersistencePrismaAdapter } from '../../prisma/adapters/ShippingOptionPersistencePrismaAdapter.js';
import { ShippingOptionContainerModule } from './ShippingOptionContainerModule.js';
import { ShippingOptionRemovalContainerModule } from './ShippingOptionRemovalContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(ShippingOptionContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and ShippingOptionRemovalContainerModule is loaded', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const identifier of [
          commandBusIdentifier,
          priceSetOutputPortIdentifier,
          prismaClientServiceIdentifier,
          queryBusIdentifier,
          serviceZonePersistenceOutputPortIdentifier,
          shippingProfilePersistenceOutputPortIdentifier,
        ]) {
          container.bind<unknown>(identifier).toConstantValue({});
        }

        container.load(
          new UuidContainerModule(),
          new ShippingOptionRemovalContainerModule(),
          new ShippingOptionContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'CreateManyShippingOptionCommandHandler',
          CreateManyShippingOptionCommandHandler,
        ],
        [
          'DeleteManyShippingOptionCommandHandler',
          DeleteManyShippingOptionCommandHandler,
        ],
        ['ShippingOptionFindQueryHandler', ShippingOptionFindQueryHandler],
        [
          'ShippingOptionManagementInputPort',
          ShippingOptionManagementInputPort,
        ],
        ['ShippingOptionRemovalService', ShippingOptionRemovalService],
        ['ShippingOptionScopeService', ShippingOptionScopeService],
        [
          'UpdateShippingOptionCommandHandler',
          UpdateShippingOptionCommandHandler,
        ],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind shippingOptionPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: ShippingOptionPersistenceOutputPort = container.get(
          shippingOptionPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          ShippingOptionPersistencePrismaAdapter,
        );
        expect(
          container.get(shippingOptionPersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });
});
