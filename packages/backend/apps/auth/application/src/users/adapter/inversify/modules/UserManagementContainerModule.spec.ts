import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container } from 'inversify';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { EmailVerificationMailBuilder } from '../../../application/builders/EmailVerificationMailBuilder.js';
import { UserManagementInputPort } from '../../../application/ports/UserManagementInputPort.js';
import { EmailVerificationTokenGenerator } from '../../../application/services/EmailVerificationTokenGenerator.js';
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
        container.bind(EmailVerificationTokenGenerator).toSelf();
        container.bind(EmailVerificationMailBuilder).toSelf();
        container.bind(EnvironmentService).toConstantValue({
          get: () => EnvironmentFixtures.any,
        } as unknown as EnvironmentService);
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
