import { PrismaPg } from '@prisma/adapter-pg';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { prismaClientServiceIdentifier } from '../models/prismaClientServiceIdentifier.js';

export class StorePrismaContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(prismaClientServiceIdentifier)
        .toResolvedValue(
          (environmentService: EnvironmentService): PrismaClient =>
            new PrismaClient({
              adapter: new PrismaPg(environmentService.get().databaseUrl),
            }),
          [EnvironmentService],
        )
        .inSingletonScope();
    });
  }
}
