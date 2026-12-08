import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  type CommandBus,
  CqrsProvider,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { Container } from 'inversify';

import { commandBusIdentifier } from '../../../../cqrs/application/ports/commandBusIdentifier.js';
import { queryBusIdentifier } from '../../../../cqrs/application/ports/queryBusIdentifier.js';
import { CreateManyServiceZoneCommandHandler } from '../../../application/handlers/CreateManyServiceZoneCommandHandler.js';
import { DeleteManyServiceZoneCommandHandler } from '../../../application/handlers/DeleteManyServiceZoneCommandHandler.js';
import { ServiceZoneFindQueryHandler } from '../../../application/handlers/ServiceZoneFindQueryHandler.js';
import { CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { ServiceZoneManagementInputPort } from '../../../application/ports/ServiceZoneManagementInputPort.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../../../application/ports/ServiceZonePersistenceOutputPort.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { ServiceZonePersistencePrismaAdapter } from '../../prisma/adapters/ServiceZonePersistencePrismaAdapter.js';
import { ServiceZoneContainerModule } from './ServiceZoneContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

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
        container.load(new ServiceZoneContainerModule());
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

      it('should bind UuidV4Generator as a singleton', () => {
        const firstBinding: UuidV4Generator = container.get(UuidV4Generator);
        const secondBinding: UuidV4Generator = container.get(UuidV4Generator);

        expect(firstBinding).toBeInstanceOf(UuidV4Generator);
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
        container.load(new ServiceZoneContainerModule());

        const provider: CqrsProvider = new CqrsProvider([], {
          logger: false,
        });

        await provider.provide(container);
        await provider
          .getCommandBus()
          .send(new CreateManyServiceZoneCommand([]));
      });

      it('should handle the command through the sync transport', () => {
        expect(transactionMock).toHaveBeenCalledExactlyOnceWith(
          expect.any(Function),
        );
      });
    });
  });
});
