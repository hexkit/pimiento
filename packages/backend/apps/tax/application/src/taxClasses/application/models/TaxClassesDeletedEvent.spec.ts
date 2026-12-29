import { beforeAll, describe, expect, it } from 'vitest';

import {
  CqrsProvider,
  type MessageRouteConfig,
} from '@inversifyjs/framework-cqrs';
import { Amqp1Dot0TransportDeclaration } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { amqpConnectionIdentifier } from '@pimiento/backend-amqp';
import { Container } from 'inversify';

import { RecordingAmqpTransportProvider } from '../../adapter/amqp/fixtures/RecordingAmqpTransportProvider.js';
import { TaxClassesDeletedEvent } from './TaxClassesDeletedEvent.js';

const TAX_CLASS_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(TaxClassesDeletedEvent, () => {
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
          messageRouteConfig.message.type === TaxClassesDeletedEvent,
      );
    });

    it('should route it to the tax-classes.events exchange with its routing key', () => {
      expect(result).toStrictEqual<MessageRouteConfig[]>([
        {
          message: {
            identifier: 'tax.tax-classes.deleted',
            type: TaxClassesDeletedEvent,
          },
          transport: new Amqp1Dot0TransportDeclaration({
            address: '/exchanges/tax-classes.events/tax.tax-classes.deleted',
            connectionIdentifier: amqpConnectionIdentifier,
          }),
        },
      ]);
    });
  });

  describe('having a tax class ID list', () => {
    describe('when serialized as JSON', () => {
      let result: unknown;

      beforeAll(() => {
        result = JSON.stringify(
          new TaxClassesDeletedEvent([TAX_CLASS_ID_FIXTURE]),
        );
      });

      it('should return the ids body', () => {
        expect(result).toBe(`{"ids":["${TAX_CLASS_ID_FIXTURE}"]}`);
      });
    });
  });
});
