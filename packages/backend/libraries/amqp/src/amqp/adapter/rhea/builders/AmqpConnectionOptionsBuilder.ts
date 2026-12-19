import { type Amqp1Dot0ConnectionOptions } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { type Builder } from '@pimiento/backend-patterns';

import { type AmqpUrl } from '../../../../env/application/models/AmqpUrl.js';

const VIRTUAL_HOST_PREFIX: string = 'vhost:';

export class AmqpConnectionOptionsBuilder implements Builder<
  Amqp1Dot0ConnectionOptions,
  [AmqpUrl]
> {
  public build(amqpUrl: AmqpUrl): Amqp1Dot0ConnectionOptions {
    const connectionOptions: Amqp1Dot0ConnectionOptions = {
      host: amqpUrl.host,
      port: amqpUrl.port,
      sasl: {
        mechanism: 'plain',
        password: amqpUrl.password,
        username: amqpUrl.username,
      },
      virtualHost: `${VIRTUAL_HOST_PREFIX}${amqpUrl.virtualHost}`,
    };

    if (amqpUrl.tls) {
      return { ...connectionOptions, tls: {} };
    }

    return connectionOptions;
  }
}
