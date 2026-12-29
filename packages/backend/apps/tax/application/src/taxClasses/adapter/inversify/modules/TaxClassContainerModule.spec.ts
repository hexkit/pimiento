import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  type CommandBus,
  CqrsProvider,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';

import { StoreReferenceResolver } from '../../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { UuidContainerModule } from '../../../../uuid/adapter/inversify/modules/UuidContainerModule.js';
import { CreateManyTaxClassCommandHandler } from '../../../application/handlers/CreateManyTaxClassCommandHandler.js';
import { DeleteManyTaxClassCommandHandler } from '../../../application/handlers/DeleteManyTaxClassCommandHandler.js';
import { TaxClassFindQueryHandler } from '../../../application/handlers/TaxClassFindQueryHandler.js';
import { UpdateTaxClassCommandHandler } from '../../../application/handlers/UpdateTaxClassCommandHandler.js';
import { DeleteManyTaxClassCommand } from '../../../application/models/DeleteManyTaxClassCommand.js';
import { TaxClassesDeletedEvent } from '../../../application/models/TaxClassesDeletedEvent.js';
import { TaxClassManagementInputPort } from '../../../application/ports/TaxClassManagementInputPort.js';
import {
  type RecordedSend,
  RecordingAmqpTransportProvider,
} from '../../amqp/fixtures/RecordingAmqpTransportProvider.js';
import { TaxClassContainerModule } from './TaxClassContainerModule.js';
import { TaxClassRemovalContainerModule } from './TaxClassRemovalContainerModule.js';

const TAX_CLASS_ID_FIXTURE: string = '50000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '40000000-0000-4000-8000-000000000001';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

function bindStoreReferenceResolver(container: Container): void {
  container.bind(StoreReferenceResolver).toConstantValue({
    resolve: vitest.fn(),
  } as unknown as StoreReferenceResolver);
}

describe(TaxClassContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const commandBus: CommandBus = {
          send: async (): Promise<void> => undefined,
        };
        const eventBus: EventBus = {
          send: (): void => undefined,
        };
        const queryBus: QueryBus = {
          send: async <TResult = unknown>(): Promise<TResult> =>
            undefined as TResult,
        };

        container = new Container();

        container.bind(commandBusIdentifier).toConstantValue(commandBus);
        container.bind(eventBusIdentifier).toConstantValue(eventBus);
        container.bind(queryBusIdentifier).toConstantValue(queryBus);
        container.bind(prismaClientServiceIdentifier).toConstantValue({});
        bindStoreReferenceResolver(container);
        container.load(
          new UuidContainerModule(),
          new TaxClassRemovalContainerModule(),
          new TaxClassContainerModule(),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        ['CreateManyTaxClassCommandHandler', CreateManyTaxClassCommandHandler],
        ['DeleteManyTaxClassCommandHandler', DeleteManyTaxClassCommandHandler],
        ['TaxClassFindQueryHandler', TaxClassFindQueryHandler],
        ['TaxClassManagementInputPort', TaxClassManagementInputPort],
        ['UpdateTaxClassCommandHandler', UpdateTaxClassCommandHandler],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );
    });
  });

  describe('having a sync command bus', () => {
    describe('when a DeleteManyTaxClassCommand is sent', () => {
      let deleteManyMock: ReturnType<typeof vitest.fn>;
      let transportProvider: RecordingAmqpTransportProvider;

      beforeAll(async () => {
        deleteManyMock = vitest.fn(async () => ({ count: 1 }));
        transportProvider = new RecordingAmqpTransportProvider();

        const container: Container = new Container();

        container.bind(prismaClientServiceIdentifier).toConstantValue({
          taxClass: {
            deleteMany: deleteManyMock,
            findMany: vitest.fn(async () => [
              {
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                id: TAX_CLASS_ID_FIXTURE,
                name: 'Books',
                store_id: STORE_ID_FIXTURE,
                updated_at: new Date('2026-01-01T00:00:00.000Z'),
              },
            ]),
            findOne: vitest.fn(),
          },
        });
        bindStoreReferenceResolver(container);
        container.load(
          new UuidContainerModule(),
          new TaxClassRemovalContainerModule(),
          new TaxClassContainerModule(),
        );

        const provider: CqrsProvider = new CqrsProvider([transportProvider], {
          logger: false,
        });

        await provider.provide(container);

        container
          .bind(eventBusIdentifier)
          .toConstantValue(provider.getEventBus());

        await provider.getCommandBus().send(
          new DeleteManyTaxClassCommand({
            ids: [TAX_CLASS_ID_FIXTURE],
            storeId: STORE_ID_FIXTURE,
          }),
        );
      });

      it('should handle the command through the sync transport', () => {
        expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith({
          where: {
            id: {
              in: [TAX_CLASS_ID_FIXTURE],
            },
            store_id: {
              in: [STORE_ID_FIXTURE],
            },
          },
        });
      });

      it('should send one TaxClassesDeletedEvent through the AMQP transport', () => {
        expect(transportProvider.sends).toStrictEqual<RecordedSend[]>([
          {
            message: new TaxClassesDeletedEvent([TAX_CLASS_ID_FIXTURE]),
            params: {
              address: '/exchanges/tax-classes.events/tax.tax-classes.deleted',
              connectionIdentifier: amqpConnectionIdentifier,
            },
          },
        ]);
      });
    });
  });
});
