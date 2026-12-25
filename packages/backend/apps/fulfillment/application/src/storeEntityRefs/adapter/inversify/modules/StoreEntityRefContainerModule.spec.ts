import { beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, CqrsProvider } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { ShippingOptionRemovalService } from '../../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { ShippingProfileFixtures } from '../../../../shippingProfiles/application/fixtures/ShippingProfileFixtures.js';
import {
  type ShippingProfileEventOutputPort,
  shippingProfileEventOutputPortIdentifier,
} from '../../../../shippingProfiles/application/ports/ShippingProfileEventOutputPort.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../../../../shippingProfiles/application/ports/ShippingProfilePersistenceOutputPort.js';
import { AddStoreEntityRefsCommandHandler } from '../../../application/handlers/AddStoreEntityRefsCommandHandler.js';
import { RemoveStoreEntityRefsCommandHandler } from '../../../application/handlers/RemoveStoreEntityRefsCommandHandler.js';
import { RemoveStoreEntityRefsCommand } from '../../../application/models/RemoveStoreEntityRefsCommand.js';
import { StoreEntityRefInputPort } from '../../../application/ports/StoreEntityRefInputPort.js';
import {
  type StoreEntityRefPersistenceOutputPort,
  storeEntityRefPersistenceOutputPortIdentifier,
} from '../../../application/ports/StoreEntityRefPersistenceOutputPort.js';
import { StoreEntityRefPersistencePrismaAdapter } from '../../prisma/adapters/StoreEntityRefPersistencePrismaAdapter.js';
import { StoreEntityRefContainerModule } from './StoreEntityRefContainerModule.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindShippingOptionRemovalService(container: Container): void {
  container.bind(ShippingOptionRemovalService).toConstantValue({
    removeMany: vitest.fn(),
  } as unknown as ShippingOptionRemovalService);
}

function bindShippingProfileOutputPorts(
  container: Container,
  publishDeletedMock: ReturnType<typeof vitest.fn>,
): void {
  container.bind(shippingProfileEventOutputPortIdentifier).toConstantValue({
    publishDeleted: publishDeletedMock,
  } as unknown as ShippingProfileEventOutputPort);
  container
    .bind(shippingProfilePersistenceOutputPortIdentifier)
    .toConstantValue({
      findMany: vitest.fn(async () => [ShippingProfileFixtures.any]),
    } as unknown as ShippingProfilePersistenceOutputPort);
}

describe(StoreEntityRefContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const commandBus: CommandBus = {
          send: async (): Promise<void> => undefined,
        };

        container = new Container();

        container.bind(commandBusIdentifier).toConstantValue(commandBus);
        container.bind(prismaClientServiceIdentifier).toConstantValue({});
        bindShippingOptionRemovalService(container);
        bindShippingProfileOutputPorts(container, vitest.fn());
        container.load(new StoreEntityRefContainerModule());
      });

      it.each<[string, Newable<object>]>([
        ['AddStoreEntityRefsCommandHandler', AddStoreEntityRefsCommandHandler],
        [
          'RemoveStoreEntityRefsCommandHandler',
          RemoveStoreEntityRefsCommandHandler,
        ],
        ['StoreEntityRefInputPort', StoreEntityRefInputPort],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind storeEntityRefPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: StoreEntityRefPersistenceOutputPort = container.get(
          storeEntityRefPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          StoreEntityRefPersistencePrismaAdapter,
        );
        expect(
          container.get(storeEntityRefPersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a RemoveStoreEntityRefsCommand is sent', () => {
      let publishDeletedMock: ReturnType<typeof vitest.fn>;
      let transactionMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        publishDeletedMock = vitest.fn(async () => undefined);
        transactionMock = vitest.fn(async () => undefined);

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          $transaction: transactionMock,
        });
        bindShippingOptionRemovalService(container);
        bindShippingProfileOutputPorts(container, publishDeletedMock);
        container.load(new StoreEntityRefContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(new RemoveStoreEntityRefsCommand([STORE_ID_FIXTURE]));
      });

      it('should handle the command through the sync transport', () => {
        expect(transactionMock).toHaveBeenCalledTimes(1);
      });

      it('should publish the deleted shipping profiles', () => {
        expect(publishDeletedMock).toHaveBeenCalledExactlyOnceWith([
          ShippingProfileFixtures.any.id,
        ]);
      });
    });
  });
});
