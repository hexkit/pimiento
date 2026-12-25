import { beforeAll, describe, expect, it } from 'vitest';

import {
  CqrsProvider,
  type MessageRouteConfig,
} from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import { Container } from 'inversify';

import { RecordingAmqpTransportProvider } from '../../adapter/amqp/fixtures/RecordingAmqpTransportProvider.js';
import { ShippingProfilesDeletedEvent } from './ShippingProfilesDeletedEvent.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(ShippingProfilesDeletedEvent, () => {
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
          messageRouteConfig.message.type === ShippingProfilesDeletedEvent,
      );
    });

    it('should route it to the shipping-profiles.events exchange with its routing key', () => {
      expect(result).toStrictEqual<MessageRouteConfig[]>([
        {
          message: {
            identifier: 'fulfillment.shipping-profiles.deleted',
            type: ShippingProfilesDeletedEvent,
          },
          transport: new Amqp1Dot0TransportDeclaration({
            address:
              '/exchanges/shipping-profiles.events/fulfillment.shipping-profiles.deleted',
            connectionIdentifier: amqpConnectionIdentifier,
          }),
        },
      ]);
    });
  });

  describe('having a shipping profile ID list', () => {
    describe('when serialized as JSON', () => {
      let result: unknown;

      beforeAll(() => {
        result = JSON.stringify(
          new ShippingProfilesDeletedEvent([SHIPPING_PROFILE_ID_FIXTURE]),
        );
      });

      it('should return the ids body', () => {
        expect(result).toBe(`{"ids":["${SHIPPING_PROFILE_ID_FIXTURE}"]}`);
      });
    });
  });
});
