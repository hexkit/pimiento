import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { CqrsProvider } from '@inversifyjs/framework-cqrs';
import { Container } from 'inversify';

import { CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { ServiceZoneDbService } from '../../prisma/services/ServiceZoneDbService.js';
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

      it('should bind ServiceZoneDbService as a singleton', () => {
        const firstBinding: ServiceZoneDbService =
          container.get(ServiceZoneDbService);
        const secondBinding: ServiceZoneDbService =
          container.get(ServiceZoneDbService);

        expect(firstBinding).toBeInstanceOf(ServiceZoneDbService);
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
