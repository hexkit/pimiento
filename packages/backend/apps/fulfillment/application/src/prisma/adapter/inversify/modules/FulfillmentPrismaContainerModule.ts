import { PrismaContainerModule } from '@inversifyjs/prisma';
import { PrismaPg } from '@prisma/adapter-pg';

import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';

export class FulfillmentPrismaContainerModule extends PrismaContainerModule<
  string,
  (environmentService: EnvironmentService) => string
> {
  constructor() {
    super({
      adapter: {
        build: (connectionString: string): PrismaPg =>
          new PrismaPg(connectionString),
      },
      options: {
        factory: (environmentService: EnvironmentService): string =>
          environmentService.get().databaseUrl,
        params: [EnvironmentService],
      },
      PrismaClient,
    });
  }
}
