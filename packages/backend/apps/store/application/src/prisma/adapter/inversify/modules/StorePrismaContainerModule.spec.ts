import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type PrismaPg } from '@prisma/adapter-pg';
import { Container } from 'inversify';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { type PrismaClient } from '../../../../generated/prisma/client.js';
import { StorePrismaContainerModule } from './StorePrismaContainerModule.js';

const { prismaClientConstructorMock, prismaPgConstructorMock } = vitest.hoisted(
  () => ({
    prismaClientConstructorMock: vitest.fn(function PrismaClient(): void {}),
    prismaPgConstructorMock: vitest.fn(function PrismaPg(): void {}),
  }),
);

vitest.mock(import('../../../../generated/prisma/client.js'), () => ({
  PrismaClient: prismaClientConstructorMock as unknown as typeof PrismaClient,
}));

vitest.mock(import('@prisma/adapter-pg'), () => ({
  PrismaPg: prismaPgConstructorMock as unknown as typeof PrismaPg,
}));

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);
const DATABASE_URL: string =
  'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_store';

describe(StorePrismaContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the client is resolved', () => {
      let container: Container;
      let result: unknown;

      beforeAll(async () => {
        const environment: Environment = {
          databaseUrl: DATABASE_URL,
          grpcHost: '127.0.0.1',
          grpcPort: '50054',
        };

        container = new Container();

        container.bind(EnvironmentService).toConstantValue({
          get: (): Environment => environment,
        } as EnvironmentService);
        container.load(new StorePrismaContainerModule());

        result = await container.getAsync(prismaClientServiceIdentifier);
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it('should build the pg adapter with the store database URL', () => {
        expect(prismaPgConstructorMock).toHaveBeenCalledExactlyOnceWith(
          DATABASE_URL,
        );
      });

      it('should build one Prisma client with the pg adapter', () => {
        expect(prismaClientConstructorMock).toHaveBeenCalledExactlyOnceWith({
          adapter: prismaPgConstructorMock.mock.instances[0],
        });
      });

      it('should return the Prisma client', () => {
        expect(result).toBe(prismaClientConstructorMock.mock.instances[0]);
      });
    });
  });
});
