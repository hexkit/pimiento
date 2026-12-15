import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container } from 'inversify';

import { AccessTokenGenerator } from '../../../../accessTokens/application/services/AccessTokenGenerator.js';
import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { EmailVerificationMailBuilder } from '../../../application/builders/EmailVerificationMailBuilder.js';
import { PasswordResetMailBuilder } from '../../../application/builders/PasswordResetMailBuilder.js';
import { UserSelfServiceInputPort } from '../../../application/ports/UserSelfServiceInputPort.js';
import { EmailLinkTokenGenerator } from '../../../application/services/EmailLinkTokenGenerator.js';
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
        container.bind(EmailLinkTokenGenerator).toSelf();
        container.bind(EmailVerificationMailBuilder).toSelf();
        container.bind(PasswordResetMailBuilder).toSelf();
        container.bind(AccessTokenGenerator).toSelf();
        container.bind(EnvironmentService).toConstantValue({
          get: () => EnvironmentFixtures.any,
        } as unknown as EnvironmentService);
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
