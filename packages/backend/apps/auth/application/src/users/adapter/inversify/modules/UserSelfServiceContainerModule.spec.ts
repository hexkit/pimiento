import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container } from 'inversify';

import { UserSelfServiceInputPort } from '../../../application/ports/UserSelfServiceInputPort.js';
import { IdTokenClaimsReader } from '../../../application/services/IdTokenClaimsReader.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { UserSelfServiceContainerModule } from './UserSelfServiceContainerModule.js';

describe(UserSelfServiceContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const commandBus: CommandBus = {
          send: async (): Promise<void> => undefined,
        };
        const queryBus: QueryBus = {
          send: async <TResult = unknown>(): Promise<TResult> =>
            undefined as TResult,
        };

        container = new Container();

        container.bind(commandBusIdentifier).toConstantValue(commandBus);
        container.bind(queryBusIdentifier).toConstantValue(queryBus);
        container.bind(UuidV4Generator).toSelf();
        container.bind(IdTokenClaimsReader).toSelf();
        container.load(new UserSelfServiceContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind UserSelfServiceInputPort as a singleton', () => {
        const firstBinding: UserSelfServiceInputPort = container.get(
          UserSelfServiceInputPort,
        );
        const secondBinding: UserSelfServiceInputPort = container.get(
          UserSelfServiceInputPort,
        );

        expect(firstBinding).toBeInstanceOf(UserSelfServiceInputPort);
        expect(secondBinding).toBe(firstBinding);
      });
    });
  });
});
