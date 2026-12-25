import { beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, CqrsProvider } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { AddShippingProfileEntityRefsCommandHandler } from '../../../application/handlers/AddShippingProfileEntityRefsCommandHandler.js';
import { RemoveShippingProfileEntityRefsCommandHandler } from '../../../application/handlers/RemoveShippingProfileEntityRefsCommandHandler.js';
import { RemoveShippingProfileEntityRefsCommand } from '../../../application/models/RemoveShippingProfileEntityRefsCommand.js';
import { ShippingProfileEntityRefInputPort } from '../../../application/ports/ShippingProfileEntityRefInputPort.js';
import {
  type ShippingProfileEntityRefPersistenceOutputPort,
  shippingProfileEntityRefPersistenceOutputPortIdentifier,
} from '../../../application/ports/ShippingProfileEntityRefPersistenceOutputPort.js';
import { ShippingProfileEntityRefPersistencePrismaAdapter } from '../../prisma/adapters/ShippingProfileEntityRefPersistencePrismaAdapter.js';
import { ShippingProfileEntityRefContainerModule } from './ShippingProfileEntityRefContainerModule.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(ShippingProfileEntityRefContainerModule, () => {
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
        container.load(new ShippingProfileEntityRefContainerModule());
      });

      it.each<[string, Newable<object>]>([
        [
          'AddShippingProfileEntityRefsCommandHandler',
          AddShippingProfileEntityRefsCommandHandler,
        ],
        [
          'RemoveShippingProfileEntityRefsCommandHandler',
          RemoveShippingProfileEntityRefsCommandHandler,
        ],
        [
          'ShippingProfileEntityRefInputPort',
          ShippingProfileEntityRefInputPort,
        ],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind shippingProfileEntityRefPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: ShippingProfileEntityRefPersistenceOutputPort =
          container.get(
            shippingProfileEntityRefPersistenceOutputPortIdentifier,
          );

        expect(firstBinding).toBeInstanceOf(
          ShippingProfileEntityRefPersistencePrismaAdapter,
        );
        expect(
          container.get(
            shippingProfileEntityRefPersistenceOutputPortIdentifier,
          ),
        ).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a RemoveShippingProfileEntityRefsCommand is sent', () => {
      let transactionMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        transactionMock = vitest.fn(async () => undefined);

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          $transaction: transactionMock,
        });
        container.load(new ShippingProfileEntityRefContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(
            new RemoveShippingProfileEntityRefsCommand([
              SHIPPING_PROFILE_ID_FIXTURE,
            ]),
          );
      });

      it('should handle the command through the sync transport', () => {
        expect(transactionMock).toHaveBeenCalledTimes(1);
      });
    });
  });
});
