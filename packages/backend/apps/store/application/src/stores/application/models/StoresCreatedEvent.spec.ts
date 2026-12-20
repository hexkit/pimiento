import { beforeAll, describe, expect, it } from 'vitest';

import {
  CqrsProvider,
  type MessageRouteConfig,
} from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import { Container } from 'inversify';

import { RecordingAmqpTransportProvider } from '../../adapter/amqp/fixtures/RecordingAmqpTransportProvider.js';
import { StoresCreatedEvent } from './StoresCreatedEvent.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(StoresCreatedEvent, () => {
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
          messageRouteConfig.message.type === StoresCreatedEvent,
      );
    });

    it('should route it to the stores.events exchange with its routing key', () => {
      expect(result).toStrictEqual<MessageRouteConfig[]>([
        {
          message: {
            identifier: 'store.stores.created',
            type: StoresCreatedEvent,
          },
          transport: new Amqp1Dot0TransportDeclaration({
            address: '/exchanges/stores.events/store.stores.created',
            connectionIdentifier: amqpConnectionIdentifier,
          }),
        },
      ]);
    });
  });

  describe('having a store ID list', () => {
    describe('when serialized as JSON', () => {
      let result: unknown;

      beforeAll(() => {
        result = JSON.stringify(new StoresCreatedEvent([STORE_ID_FIXTURE]));
      });

      it('should return the ids body', () => {
        expect(result).toBe(`{"ids":["${STORE_ID_FIXTURE}"]}`);
      });
    });
  });
});
