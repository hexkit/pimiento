import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container } from 'inversify';

import { UserManagementInputPort } from '../../../application/ports/UserManagementInputPort.js';
import { IdTokenClaimsReader } from '../../../application/services/IdTokenClaimsReader.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { UserManagementContainerModule } from './UserManagementContainerModule.js';

describe(UserManagementContainerModule, () => {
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
        container.load(new UserManagementContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind UserManagementInputPort as a singleton', () => {
        const firstBinding: UserManagementInputPort = container.get(
          UserManagementInputPort,
        );
        const secondBinding: UserManagementInputPort = container.get(
          UserManagementInputPort,
        );

        expect(firstBinding).toBeInstanceOf(UserManagementInputPort);
        expect(secondBinding).toBe(firstBinding);
      });
    });
  });
});
