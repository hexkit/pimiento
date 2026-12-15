import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { Container, type Newable } from 'inversify';
import { type RedisClientType } from 'redis';

import { authRedisClientIdentifier } from '../../../../redis/adapter/inversify/models/authRedisClientIdentifier.js';
import { AccessTokenFindQueryHandler } from '../../../application/handlers/AccessTokenFindQueryHandler.js';
import { IssueAccessTokenCommandHandler } from '../../../application/handlers/IssueAccessTokenCommandHandler.js';
import { RevokeAccessTokenCommandHandler } from '../../../application/handlers/RevokeAccessTokenCommandHandler.js';
import { AccessTokenInputPort } from '../../../application/ports/AccessTokenInputPort.js';
import {
  type AccessTokenPersistenceOutputPort,
  accessTokenPersistenceOutputPortIdentifier,
} from '../../../application/ports/AccessTokenPersistenceOutputPort.js';
import { AccessTokenGenerator } from '../../../application/services/AccessTokenGenerator.js';
import { AccessTokenRedisAdapter } from '../../redis/adapters/AccessTokenRedisAdapter.js';
import { AccessTokenContainerModule } from './AccessTokenContainerModule.js';

describe(AccessTokenContainerModule, () => {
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
        container
          .bind(authRedisClientIdentifier)
          .toConstantValue({} as RedisClientType);
        container.load(new AccessTokenContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        ['AccessTokenFindQueryHandler', AccessTokenFindQueryHandler],
        ['IssueAccessTokenCommandHandler', IssueAccessTokenCommandHandler],
        ['RevokeAccessTokenCommandHandler', RevokeAccessTokenCommandHandler],
        ['AccessTokenInputPort', AccessTokenInputPort],
        ['AccessTokenGenerator', AccessTokenGenerator],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);
          const secondBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(secondBinding).toBe(firstBinding);
        },
      );

      it('should bind the persistence output port to AccessTokenRedisAdapter as a singleton', () => {
        const firstBinding: AccessTokenPersistenceOutputPort = container.get(
          accessTokenPersistenceOutputPortIdentifier,
        );
        const secondBinding: AccessTokenPersistenceOutputPort = container.get(
          accessTokenPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(AccessTokenRedisAdapter);
        expect(secondBinding).toBe(firstBinding);
      });
    });
  });
});
