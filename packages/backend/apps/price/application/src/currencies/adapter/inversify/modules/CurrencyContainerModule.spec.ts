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
import { Container } from 'inversify';

import { CurrencyFixtures } from '../../../application/fixtures/CurrencyFixtures.js';
import { CreateManyCurrencyCommandHandler } from '../../../application/handlers/CreateManyCurrencyCommandHandler.js';
import { CurrencyCodeFindQueryHandler } from '../../../application/handlers/CurrencyCodeFindQueryHandler.js';
import { CurrencyFindByIdQueryHandler } from '../../../application/handlers/CurrencyFindByIdQueryHandler.js';
import { DeleteCurrencyCommandHandler } from '../../../application/handlers/DeleteCurrencyCommandHandler.js';
import { UpdateCurrencyCommandHandler } from '../../../application/handlers/UpdateCurrencyCommandHandler.js';
import { CreateManyCurrencyCommand } from '../../../application/models/CreateManyCurrencyCommand.js';
import { CurrencyManagementInputPort } from '../../../application/ports/CurrencyManagementInputPort.js';
import {
  type CurrencyPersistenceOutputPort,
  currencyPersistenceOutputPortIdentifier,
} from '../../../application/ports/CurrencyPersistenceOutputPort.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { CurrencyPersistencePrismaAdapter } from '../../prisma/adapters/CurrencyPersistencePrismaAdapter.js';
import { CurrencyContainerModule } from './CurrencyContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(CurrencyContainerModule, () => {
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
        container.load(new CurrencyContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind CreateManyCurrencyCommandHandler as a singleton', () => {
        const firstBinding: CreateManyCurrencyCommandHandler = container.get(
          CreateManyCurrencyCommandHandler,
        );
        const secondBinding: CreateManyCurrencyCommandHandler = container.get(
          CreateManyCurrencyCommandHandler,
        );

        expect(firstBinding).toBeInstanceOf(CreateManyCurrencyCommandHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind UpdateCurrencyCommandHandler as a singleton', () => {
        const firstBinding: UpdateCurrencyCommandHandler = container.get(
          UpdateCurrencyCommandHandler,
        );
        const secondBinding: UpdateCurrencyCommandHandler = container.get(
          UpdateCurrencyCommandHandler,
        );

        expect(firstBinding).toBeInstanceOf(UpdateCurrencyCommandHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind DeleteCurrencyCommandHandler as a singleton', () => {
        const firstBinding: DeleteCurrencyCommandHandler = container.get(
          DeleteCurrencyCommandHandler,
        );
        const secondBinding: DeleteCurrencyCommandHandler = container.get(
          DeleteCurrencyCommandHandler,
        );

        expect(firstBinding).toBeInstanceOf(DeleteCurrencyCommandHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind CurrencyCodeFindQueryHandler as a singleton', () => {
        const firstBinding: CurrencyCodeFindQueryHandler = container.get(
          CurrencyCodeFindQueryHandler,
        );
        const secondBinding: CurrencyCodeFindQueryHandler = container.get(
          CurrencyCodeFindQueryHandler,
        );

        expect(firstBinding).toBeInstanceOf(CurrencyCodeFindQueryHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind CurrencyFindByIdQueryHandler as a singleton', () => {
        const firstBinding: CurrencyFindByIdQueryHandler = container.get(
          CurrencyFindByIdQueryHandler,
        );
        const secondBinding: CurrencyFindByIdQueryHandler = container.get(
          CurrencyFindByIdQueryHandler,
        );

        expect(firstBinding).toBeInstanceOf(CurrencyFindByIdQueryHandler);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind CurrencyManagementInputPort as a singleton', () => {
        const firstBinding: CurrencyManagementInputPort = container.get(
          CurrencyManagementInputPort,
        );
        const secondBinding: CurrencyManagementInputPort = container.get(
          CurrencyManagementInputPort,
        );

        expect(firstBinding).toBeInstanceOf(CurrencyManagementInputPort);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind UuidV4Generator as a singleton', () => {
        const firstBinding: UuidV4Generator = container.get(UuidV4Generator);
        const secondBinding: UuidV4Generator = container.get(UuidV4Generator);

        expect(firstBinding).toBeInstanceOf(UuidV4Generator);
        expect(secondBinding).toBe(firstBinding);
      });

      it('should bind currencyPersistenceOutputPortIdentifier as a singleton', () => {
        const firstBinding: CurrencyPersistenceOutputPort = container.get(
          currencyPersistenceOutputPortIdentifier,
        );
        const secondBinding: CurrencyPersistenceOutputPort = container.get(
          currencyPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(CurrencyPersistencePrismaAdapter);
        expect(secondBinding).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a CreateManyCurrencyCommand is sent', () => {
      let createManyMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        createManyMock = vitest.fn(async () => ({}));

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          currency: {
            createMany: createManyMock,
          },
        });
        container.load(new CurrencyContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(new CreateManyCurrencyCommand([CurrencyFixtures.any]));
      });

      it('should handle the command through the sync transport', () => {
        expect(createManyMock).toHaveBeenCalledExactlyOnceWith({
          data: [
            {
              code: CurrencyFixtures.any.code,
              decimal_digits: CurrencyFixtures.any.decimal_digits,
              id: CurrencyFixtures.any.id,
              name: CurrencyFixtures.any.name,
              native_symbol: CurrencyFixtures.any.native_symbol,
              symbol: CurrencyFixtures.any.symbol,
            },
          ],
        });
      });
    });
  });
});
