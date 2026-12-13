import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';
import { createClient } from 'redis';

import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import {
  type AuthRedisClient,
  authRedisClientIdentifier,
} from '../models/AuthRedisClient.js';

export class AuthRedisContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(authRedisClientIdentifier)
        .toResolvedValue(
          (environmentService: EnvironmentService): AuthRedisClient =>
            this.#buildClient(environmentService.get().redisUrl),
          [EnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(async (client: AuthRedisClient): Promise<void> => {
          if (client.isOpen) {
            await client.close();
          }
        });
    });
  }

  #buildClient(url: string): AuthRedisClient {
    const client: ReturnType<typeof createClient> = createClient({
      // Fail a command at once while disconnected: the cache falls back to the provider.
      disableOfflineQueue: true,
      url,
    });

    // Without a listener, a lost connection would crash the process.
    client.on('error', (): void => undefined);

    // Do not wait: the service starts while Redis is down.
    void client.connect().catch((): void => undefined);

    return client;
  }
}
