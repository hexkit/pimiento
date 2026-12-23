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

import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { CreateManyPriceSetCommandFixtures } from '../../../application/fixtures/CreateManyPriceSetCommandFixtures.js';
import { PriceSetFixtures } from '../../../application/fixtures/PriceSetFixtures.js';
import { CreateManyPriceSetCommandHandler } from '../../../application/handlers/CreateManyPriceSetCommandHandler.js';
import { PriceSetFindQueryHandler } from '../../../application/handlers/PriceSetFindQueryHandler.js';
import { PriceSetManagementInputPort } from '../../../application/ports/PriceSetManagementInputPort.js';
import {
  type PriceSetPersistenceOutputPort,
  priceSetPersistenceOutputPortIdentifier,
} from '../../../application/ports/PriceSetPersistenceOutputPort.js';
import { PriceSetPersistencePrismaAdapter } from '../../prisma/adapters/PriceSetPersistencePrismaAdapter.js';
import { PriceSetContainerModule } from './PriceSetContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(PriceSetContainerModule, () => {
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
        container.load(
          new UuidContainerModule(),
          new PriceSetContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        ['CreateManyPriceSetCommandHandler', CreateManyPriceSetCommandHandler],
        ['PriceSetFindQueryHandler', PriceSetFindQueryHandler],
        ['PriceSetManagementInputPort', PriceSetManagementInputPort],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind priceSetPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: PriceSetPersistenceOutputPort = container.get(
          priceSetPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(PriceSetPersistencePrismaAdapter);
        expect(container.get(priceSetPersistenceOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a CreateManyPriceSetCommand is sent', () => {
      let priceSetCreateManyMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        priceSetCreateManyMock = vitest.fn();

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          $transaction: async (
            callback: (transactionClient: unknown) => Promise<void>,
          ): Promise<void> =>
            callback({ priceSet: { createMany: priceSetCreateManyMock } }),
        });
        container.load(
          new UuidContainerModule(),
          new PriceSetContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(CreateManyPriceSetCommandFixtures.withNoPrices);
      });

      it('should handle the command through the sync transport', () => {
        expect(priceSetCreateManyMock).toHaveBeenCalledExactlyOnceWith({
          data: [{ id: PriceSetFixtures.any.id }],
        });
      });
    });
  });
});
