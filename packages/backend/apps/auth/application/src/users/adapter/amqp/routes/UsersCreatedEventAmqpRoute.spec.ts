import { beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { CqrsProvider, type HandlerConfig } from '@inversifyjs/framework-cqrs';
import { type Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import { Container } from 'inversify';

import { UsersCreatedEvent } from '../../../application/models/UsersCreatedEvent.js';
import { RecordingAmqpTransportProvider } from '../fixtures/RecordingAmqpTransportProvider.js';
import {
  USERS_CREATED_EXCHANGE_ADDRESS,
  UsersCreatedEventAmqpRoute,
} from './UsersCreatedEventAmqpRoute.js';

describe(UsersCreatedEventAmqpRoute, () => {
  let usersCreatedEventAmqpRoute: UsersCreatedEventAmqpRoute;

  beforeAll(() => {
    usersCreatedEventAmqpRoute = new UsersCreatedEventAmqpRoute();
  });

  describe('having the event handler metadata', () => {
    describe('when a CQRS provider is provided with an AMQP transport', () => {
      let routeHandlerConfigs: HandlerConfig[];

      beforeAll(async () => {
        const transportProvider: RecordingAmqpTransportProvider =
          new RecordingAmqpTransportProvider();

        await new CqrsProvider([transportProvider], { logger: false }).provide(
          new Container(),
        );

        routeHandlerConfigs = transportProvider.handlerConfigs.filter(
          (handlerConfig: HandlerConfig): boolean =>
            handlerConfig.handler === UsersCreatedEventAmqpRoute,
        );
      });

      it('should route UsersCreatedEvent through one AMQP declaration', () => {
        expect(
          routeHandlerConfigs.map((handlerConfig: HandlerConfig) => {
            const declaration: Amqp1Dot0TransportDeclaration =
              handlerConfig.transport as Amqp1Dot0TransportDeclaration;

            return {
              address: declaration.address,
              connectionIdentifier: declaration.connectionIdentifier,
              message: handlerConfig.message,
            };
          }),
        ).toStrictEqual([
          {
            address: '/exchanges/users.created',
            connectionIdentifier: amqpConnectionIdentifier,
            message: {
              identifier: 'auth.users.created',
              type: UsersCreatedEvent,
            },
          },
        ]);
      });

      it('should use the exchange address constant', () => {
        expect(USERS_CREATED_EXCHANGE_ADDRESS).toBe('/exchanges/users.created');
      });
    });
  });

  describe('.deserialize', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = usersCreatedEventAmqpRoute.deserialize({
          body: {
            kind: 'data',
            sections: [new TextEncoder().encode('{"ids":["x"]}')],
          },
        });
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.handle', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await usersCreatedEventAmqpRoute.handle(
          new UsersCreatedEvent(['x']),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
