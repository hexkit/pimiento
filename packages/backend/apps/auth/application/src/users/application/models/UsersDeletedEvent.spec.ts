import { beforeAll, describe, expect, it } from 'vitest';

import {
  CqrsProvider,
  type MessageRouteConfig,
} from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import { Container } from 'inversify';

import { RecordingAmqpTransportProvider } from '../../adapter/amqp/fixtures/RecordingAmqpTransportProvider.js';
import { UsersDeletedEvent } from './UsersDeletedEvent.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

describe(UsersDeletedEvent, () => {
  describe('when its routes reach a CqrsProvider', () => {
    let result: unknown;

    beforeAll(async () => {
      const transportProvider: RecordingAmqpTransportProvider =
        new RecordingAmqpTransportProvider();

      await new CqrsProvider([transportProvider], { logger: false }).provide(
        new Container(),
      );

      result = transportProvider.messageRouteConfigs.filter(
        (messageRouteConfig: MessageRouteConfig): boolean =>
          messageRouteConfig.message.type === UsersDeletedEvent,
      );
    });

    it('should route it to the users.events exchange with its routing key', () => {
      expect(result).toStrictEqual<MessageRouteConfig[]>([
        {
          message: {
            identifier: 'auth.users.deleted',
            type: UsersDeletedEvent,
          },
          transport: new Amqp1Dot0TransportDeclaration({
            address: '/exchanges/users.events/auth.users.deleted',
            connectionIdentifier: amqpConnectionIdentifier,
          }),
        },
      ]);
    });
  });

  describe('having a user ID list', () => {
    describe('when serialized as JSON', () => {
      let result: unknown;

      beforeAll(() => {
        result = JSON.stringify(new UsersDeletedEvent([USER_ID_FIXTURE]));
      });

      it('should return the ids body', () => {
        expect(result).toBe(`{"ids":["${USER_ID_FIXTURE}"]}`);
      });
    });
  });
});
