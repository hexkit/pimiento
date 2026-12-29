import { beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, CqrsProvider } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { TaxClassFixtures } from '../../../../taxClasses/application/fixtures/TaxClassFixtures.js';
import {
  type TaxClassEventOutputPort,
  taxClassEventOutputPortIdentifier,
} from '../../../../taxClasses/application/ports/TaxClassEventOutputPort.js';
import {
  type TaxClassPersistenceOutputPort,
  taxClassPersistenceOutputPortIdentifier,
} from '../../../../taxClasses/application/ports/TaxClassPersistenceOutputPort.js';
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

function bindTaxClassOutputPorts(
  container: Container,
  publishDeletedMock: ReturnType<typeof vitest.fn>,
): void {
  container.bind(taxClassEventOutputPortIdentifier).toConstantValue({
    publishDeleted: publishDeletedMock,
  } as unknown as TaxClassEventOutputPort);
  container.bind(taxClassPersistenceOutputPortIdentifier).toConstantValue({
    findMany: vitest.fn(async () => [TaxClassFixtures.any]),
  } as unknown as TaxClassPersistenceOutputPort);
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
        bindTaxClassOutputPorts(container, vitest.fn());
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
        bindTaxClassOutputPorts(container, publishDeletedMock);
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

      it('should publish the deleted tax classes', () => {
        expect(publishDeletedMock).toHaveBeenCalledExactlyOnceWith([
          TaxClassFixtures.any.id,
        ]);
      });
    });
  });
});
