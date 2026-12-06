import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { CqrsProvider } from '@inversifyjs/framework-cqrs';
import { Container } from 'inversify';

import { CreateManyServiceZoneCommandHandler } from '../../../application/handlers/CreateManyServiceZoneCommandHandler.js';
import { ServiceZoneFindQueryHandler } from '../../../application/handlers/ServiceZoneFindQueryHandler.js';
import { CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../../../application/ports/ServiceZonePersistenceOutputPort.js';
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
        container = new Container();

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

      it('should bind ServiceZonePersistenceOutputPort as a singleton', () => {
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
