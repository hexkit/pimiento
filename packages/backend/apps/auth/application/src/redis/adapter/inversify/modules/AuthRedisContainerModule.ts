import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';
import { createClient, type RedisClientType } from 'redis';

import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { withRedisCallTimeout } from '../../calculations/withRedisCallTimeout.js';
import { authRedisClientIdentifier } from '../models/authRedisClientIdentifier.js';

const COMMANDS_QUEUE_MAX_LENGTH: number = 1000;

export class AuthRedisContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(authRedisClientIdentifier)
        .toResolvedValue(
          async (
            environmentService: EnvironmentService,
          ): Promise<RedisClientType> =>
            this.#connectWithinCallTimeout(environmentService.get().redisUrl),
          [EnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation((client: RedisClientType): void => {
          client.destroy();
        });
    });
  }

  async #connectWithinCallTimeout(url: string): Promise<RedisClientType> {
    const client: RedisClientType = createClient({
      commandsQueueMaxLength: COMMANDS_QUEUE_MAX_LENGTH,
      disableOfflineQueue: true,
      url,
    });

    client.on('error', ignoreError);

    await withRedisCallTimeout(client.connect()).catch(ignoreError);

    return client;
  }
}

function ignoreError(): void {}
