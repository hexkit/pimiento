import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';
import { createClient, type RedisClientType } from 'redis';

import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { authRedisClientIdentifier } from '../models/authRedisClientIdentifier.js';

const COMMANDS_QUEUE_MAX_LENGTH: number = 1000;

export class AuthRedisContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(authRedisClientIdentifier)
        .toResolvedValue(
          (environmentService: EnvironmentService): RedisClientType =>
            this.#connectInBackground(environmentService.get().redisUrl),
          [EnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation((client: RedisClientType): void => {
          client.destroy();
        });
    });
  }

  #connectInBackground(url: string): RedisClientType {
    const client: RedisClientType = createClient({
      commandsQueueMaxLength: COMMANDS_QUEUE_MAX_LENGTH,
      disableOfflineQueue: true,
      url,
    });

    client.on('error', ignoreError);

    void client.connect().catch(ignoreError);

    return client;
  }
}

function ignoreError(): void {}
