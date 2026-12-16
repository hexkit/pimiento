import 'reflect-metadata';

import { env } from 'node:process';

import { ConfigContainerModule, type ConfigObject } from '@inversifyjs/config';
import { envFile } from '@inversifyjs/config-dotenv';
import { type Logger } from '@inversifyjs/logger';
import { Container } from 'inversify';

import { HttpEnvContainerModule } from '../../env/adapter/inversify/modules/HttpEnvContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ProblemHttpContainerModule } from '../../problems/adapter/inversify/modules/ProblemHttpContainerModule.js';
import { StoreHttpContainerModule } from '../../stores/adapter/inversify/modules/StoreHttpContainerModule.js';
import { AuthGrpcClientContainerModule } from '../../users/adapter/inversify/modules/AuthGrpcClientContainerModule.js';
import { UserHttpContainerModule } from '../../users/adapter/inversify/modules/UserHttpContainerModule.js';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_HTTP_ALLOWED_ORIGINS',
  'PIMIENTO_HTTP_AUTH_GRPC_ADDRESS',
  'PIMIENTO_HTTP_FORWARDING_SECRETS',
  'PIMIENTO_HTTP_HOST',
  'PIMIENTO_HTTP_PORT',
  'PIMIENTO_HTTP_STORE_GRPC_ADDRESS',
  'PIMIENTO_HTTP_TRUST_PROXY_HOPS',
];

export async function buildHttpContainer(logger: Logger): Promise<Container> {
  const container: Container = new Container();

  container.bind(loggerServiceIdentifier).toConstantValue(logger);

  await container.loadAsync(
    ConfigContainerModule.fromOptions({
      source: {
        load: async (): Promise<ConfigObject> => {
          const config: ConfigObject = await envFile({
            path: ['.env'],
          }).load();

          for (const name of PROCESS_ENVIRONMENT_NAMES) {
            const value: string | undefined = env[name];

            if (value !== undefined) {
              config[name] = value;
            }
          }

          return config;
        },
      },
    }),
    new HttpEnvContainerModule(),
    new AuthGrpcClientContainerModule(),
    new ProblemHttpContainerModule(),
    new StoreHttpContainerModule(),
    new UserHttpContainerModule(),
  );

  return container;
}
