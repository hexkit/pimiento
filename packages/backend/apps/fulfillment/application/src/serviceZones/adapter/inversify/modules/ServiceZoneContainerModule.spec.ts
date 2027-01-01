import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  type CommandBus,
  CqrsProvider,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { FulfillmentSetFixtures } from '../../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { fulfillmentSetPersistenceOutputPortIdentifier } from '../../../../fulfillmentSets/application/ports/FulfillmentSetPersistenceOutputPort.js';
import { ShippingOptionRemovalService } from '../../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { ServiceZoneFixtures } from '../../../application/fixtures/ServiceZoneFixtures.js';
import { AddGeoZonesCommandHandler } from '../../../application/handlers/AddGeoZonesCommandHandler.js';
import { CreateManyServiceZoneCommandHandler } from '../../../application/handlers/CreateManyServiceZoneCommandHandler.js';
import { DeleteGeoZoneCommandHandler } from '../../../application/handlers/DeleteGeoZoneCommandHandler.js';
import { DeleteManyServiceZoneCommandHandler } from '../../../application/handlers/DeleteManyServiceZoneCommandHandler.js';
import { GeoZoneFindQueryHandler } from '../../../application/handlers/GeoZoneFindQueryHandler.js';
import { ServiceZoneFindQueryHandler } from '../../../application/handlers/ServiceZoneFindQueryHandler.js';
import { CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { GeoZoneManagementInputPort } from '../../../application/ports/GeoZoneManagementInputPort.js';
import {
  type GeoZonePersistenceOutputPort,
  geoZonePersistenceOutputPortIdentifier,
} from '../../../application/ports/GeoZonePersistenceOutputPort.js';
import { ServiceZoneManagementInputPort } from '../../../application/ports/ServiceZoneManagementInputPort.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../../../application/ports/ServiceZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from '../../../application/services/ServiceZoneScopeService.js';
import { GeoZonePersistencePrismaAdapter } from '../../prisma/adapters/GeoZonePersistencePrismaAdapter.js';
import { ServiceZonePersistencePrismaAdapter } from '../../prisma/adapters/ServiceZonePersistencePrismaAdapter.js';
import { ServiceZoneContainerModule } from './ServiceZoneContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindShippingOptionRemovalService(container: Container): void {
  container.bind(ShippingOptionRemovalService).toConstantValue({
    removeMany: vitest.fn(),
  } as unknown as ShippingOptionRemovalService);
}

describe(ServiceZoneContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const commandBus: CommandBus = {
          send: async (): Promise<void> => undefined,
        };
        const queryBus: QueryBus = {
          send: async <TResult = unknown>(): Promise<TResult> =>
            undefined as TResult,
        };

        container = new Container();

        container.bind(commandBusIdentifier).toConstantValue(commandBus);
        container.bind(queryBusIdentifier).toConstantValue(queryBus);
        container.bind(prismaClientServiceIdentifier).toConstantValue({});
        container
          .bind(fulfillmentSetPersistenceOutputPortIdentifier)
          .toConstantValue({
            createMany: vitest.fn(),
            deleteMany: vitest.fn(),
            findMany: vitest.fn(),
            findOne: vitest.fn(),
            update: vitest.fn(),
          });
        bindShippingOptionRemovalService(container);
        container.load(
          new UuidContainerModule(),
          new ServiceZoneContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind CreateManyServiceZoneCommandHandler as a singleton', () => {
        const firstBinding: CreateManyServiceZoneCommandHandler = container.get(
          CreateManyServiceZoneCommandHandler,
        );
        const secondBinding: CreateManyServiceZoneCommandHandler =
          container.get(CreateManyServiceZoneCommandHandler);

        expect(firstBinding).toBeInstanceOf(
          CreateManyServiceZoneCommandHandler,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind DeleteManyServiceZoneCommandHandler as a singleton', () => {
        const firstBinding: DeleteManyServiceZoneCommandHandler = container.get(
          DeleteManyServiceZoneCommandHandler,
        );
        const secondBinding: DeleteManyServiceZoneCommandHandler =
          container.get(DeleteManyServiceZoneCommandHandler);

        expect(firstBinding).toBeInstanceOf(
          DeleteManyServiceZoneCommandHandler,
        );
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind ServiceZoneFindQueryHandler as a singleton', () => {
        const firstBinding: ServiceZoneFindQueryHandler = container.get(
          ServiceZoneFindQueryHandler,
        );
        const secondBinding: ServiceZoneFindQueryHandler = container.get(
          ServiceZoneFindQueryHandler,
        );

        expect(firstBinding).toBeInstanceOf(ServiceZoneFindQueryHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind ServiceZoneManagementInputPort as a singleton', () => {
        const firstBinding: ServiceZoneManagementInputPort = container.get(
          ServiceZoneManagementInputPort,
        );
        const secondBinding: ServiceZoneManagementInputPort = container.get(
          ServiceZoneManagementInputPort,
        );

        expect(firstBinding).toBeInstanceOf(ServiceZoneManagementInputPort);
        expect(secondBinding).toBe(firstBinding);
      });

      it.each<[string, Newable<object>]>([
        ['AddGeoZonesCommandHandler', AddGeoZonesCommandHandler],
        ['DeleteGeoZoneCommandHandler', DeleteGeoZoneCommandHandler],
        ['GeoZoneFindQueryHandler', GeoZoneFindQueryHandler],
        ['GeoZoneManagementInputPort', GeoZoneManagementInputPort],
        ['ServiceZoneScopeService', ServiceZoneScopeService],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind geoZonePersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: GeoZonePersistenceOutputPort = container.get(
          geoZonePersistenceOutputPortIdentifier,
        );
        const secondBinding: GeoZonePersistenceOutputPort = container.get(
          geoZonePersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(GeoZonePersistencePrismaAdapter);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind serviceZonePersistenceOutputPortIdentifier as a singleton', () => {
        const firstBinding: ServiceZonePersistenceOutputPort = container.get(
          serviceZonePersistenceOutputPortIdentifier,
        );
        const secondBinding: ServiceZonePersistenceOutputPort = container.get(
          serviceZonePersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          ServiceZonePersistencePrismaAdapter,
        );
        expect(secondBinding).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a CreateManyServiceZoneCommand is sent', () => {
      let transactionMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        transactionMock = vitest.fn(async () => undefined);

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          $transaction: transactionMock,
        });
        container
          .bind(fulfillmentSetPersistenceOutputPortIdentifier)
          .toConstantValue({
            createMany: vitest.fn(),
            deleteMany: vitest.fn(),
            findMany: vitest.fn(async () => [FulfillmentSetFixtures.any]),
            findOne: vitest.fn(),
            update: vitest.fn(),
          });
        bindShippingOptionRemovalService(container);
        container.load(
          new UuidContainerModule(),
          new ServiceZoneContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider.getCommandBus().send(
          new CreateManyServiceZoneCommand({
            serviceZones: [{ ...ServiceZoneFixtures.any, geoZones: [] }],
            storeId: FulfillmentSetFixtures.any.storeId,
          }),
        );
      });

      it('should handle the command through the sync transport', () => {
        expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
          expect.any(Function),
        );
      });
    });
  });
});
