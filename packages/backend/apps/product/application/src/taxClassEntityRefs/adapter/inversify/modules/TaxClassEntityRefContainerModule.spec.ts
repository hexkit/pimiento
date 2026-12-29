import { beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, CqrsProvider } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { AddTaxClassEntityRefsCommandHandler } from '../../../application/handlers/AddTaxClassEntityRefsCommandHandler.js';
import { RemoveTaxClassEntityRefsCommandHandler } from '../../../application/handlers/RemoveTaxClassEntityRefsCommandHandler.js';
import { RemoveTaxClassEntityRefsCommand } from '../../../application/models/RemoveTaxClassEntityRefsCommand.js';
import { TaxClassEntityRefInputPort } from '../../../application/ports/TaxClassEntityRefInputPort.js';
import {
  type TaxClassEntityRefPersistenceOutputPort,
  taxClassEntityRefPersistenceOutputPortIdentifier,
} from '../../../application/ports/TaxClassEntityRefPersistenceOutputPort.js';
import { TaxClassEntityRefPersistencePrismaAdapter } from '../../prisma/adapters/TaxClassEntityRefPersistencePrismaAdapter.js';
import { TaxClassEntityRefContainerModule } from './TaxClassEntityRefContainerModule.js';

const TAX_CLASS_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(TaxClassEntityRefContainerModule, () => {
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
        container.load(new TaxClassEntityRefContainerModule());
      });

      it.each<[string, Newable<object>]>([
        [
          'AddTaxClassEntityRefsCommandHandler',
          AddTaxClassEntityRefsCommandHandler,
        ],
        [
          'RemoveTaxClassEntityRefsCommandHandler',
          RemoveTaxClassEntityRefsCommandHandler,
        ],
        ['TaxClassEntityRefInputPort', TaxClassEntityRefInputPort],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );

      it('should bind taxClassEntityRefPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: TaxClassEntityRefPersistenceOutputPort =
          container.get(taxClassEntityRefPersistenceOutputPortIdentifier);

        expect(firstBinding).toBeInstanceOf(
          TaxClassEntityRefPersistencePrismaAdapter,
        );
        expect(
          container.get(taxClassEntityRefPersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });

  describe('having a sync command bus', () => {
    describe('when a RemoveTaxClassEntityRefsCommand is sent', () => {
      let transactionMock: ReturnType<typeof vitest.fn>;

      beforeAll(async () => {
        transactionMock = vitest.fn(async () => undefined);

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          $transaction: transactionMock,
        });
        container.load(new TaxClassEntityRefContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(new RemoveTaxClassEntityRefsCommand([TAX_CLASS_ID_FIXTURE]));
      });

      it('should handle the command through the sync transport', () => {
        expect(transactionMock).toHaveBeenCalledTimes(1);
      });
    });
  });
});
