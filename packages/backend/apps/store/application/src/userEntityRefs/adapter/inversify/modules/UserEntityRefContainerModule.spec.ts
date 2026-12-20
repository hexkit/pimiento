import { beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, CqrsProvider } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { AddUserEntityRefsCommandHandler } from '../../../application/handlers/AddUserEntityRefsCommandHandler.js';
import { RemoveUserEntityRefsCommandHandler } from '../../../application/handlers/RemoveUserEntityRefsCommandHandler.js';
import { RemoveUserEntityRefsCommand } from '../../../application/models/RemoveUserEntityRefsCommand.js';
import { UserEntityRefInputPort } from '../../../application/ports/UserEntityRefInputPort.js';
import {
  type UserEntityRefPersistenceOutputPort,
  userEntityRefPersistenceOutputPortIdentifier,
} from '../../../application/ports/UserEntityRefPersistenceOutputPort.js';
import { UserEntityRefPersistencePrismaAdapter } from '../../prisma/adapters/UserEntityRefPersistencePrismaAdapter.js';
import { UserEntityRefContainerModule } from './UserEntityRefContainerModule.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(UserEntityRefContainerModule, () => {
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
        container.load(new UserEntityRefContainerModule());
      });

      it.each<[string, Newable<object>]>([
        ['AddUserEntityRefsCommandHandler', AddUserEntityRefsCommandHandler],
        [
          'RemoveUserEntityRefsCommandHandler',
          RemoveUserEntityRefsCommandHandler,
        ],
        ['UserEntityRefInputPort', UserEntityRefInputPort],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind userEntityRefPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: UserEntityRefPersistenceOutputPort = container.get(
          userEntityRefPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          UserEntityRefPersistencePrismaAdapter,
        );
        expect(
          container.get(userEntityRefPersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a RemoveUserEntityRefsCommand is sent', () => {
      let transactionMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        transactionMock = vitest.fn(async () => undefined);

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          $transaction: transactionMock,
        });
        container.load(new UserEntityRefContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(new RemoveUserEntityRefsCommand([USER_ID_FIXTURE]));
      });

      it('should handle the command through the sync transport', () => {
        expect(transactionMock).toHaveBeenCalledTimes(1);
      });
    });
  });
});
