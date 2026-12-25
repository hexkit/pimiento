import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Amqp1Dot0Message } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import {
  SHIPPING_PROFILES_CREATED_SUBJECT,
  SHIPPING_PROFILES_DELETED_SUBJECT,
} from '@pimiento/backend-fulfillment-events';
import { type ShippingProfileEntityRefInputPort } from '@pimiento/backend-product-application';

import { ShippingProfilesCreatedMessage } from '../models/ShippingProfilesCreatedMessage.js';
import { ShippingProfilesDeletedMessage } from '../models/ShippingProfilesDeletedMessage.js';
import { ShippingProfilesCreatedAmqpHandler } from './ShippingProfilesCreatedAmqpHandler.js';
import { ShippingProfilesDeletedAmqpHandler } from './ShippingProfilesDeletedAmqpHandler.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

function buildMessage(
  subject: string | undefined,
  body: string,
): Amqp1Dot0Message {
  return {
    body: { kind: 'data', sections: [Buffer.from(body, 'utf8')] },
    properties: subject === undefined ? {} : { subject },
  } as unknown as Amqp1Dot0Message;
}

interface HandlerCase {
  inputPortMethod: 'addMany' | 'removeMany';
  messageType:
    | typeof ShippingProfilesCreatedMessage
    | typeof ShippingProfilesDeletedMessage;
  name: string;
  otherSubject: string;
  subject: string;
  build: (
    shippingProfileEntityRefInputPort: ShippingProfileEntityRefInputPort,
  ) => ShippingProfilesCreatedAmqpHandler | ShippingProfilesDeletedAmqpHandler;
}

describe.each<[string, HandlerCase]>([
  [
    ShippingProfilesCreatedAmqpHandler.name,
    {
      build: (
        shippingProfileEntityRefInputPort: ShippingProfileEntityRefInputPort,
      ) =>
        new ShippingProfilesCreatedAmqpHandler(
          shippingProfileEntityRefInputPort,
        ),
      inputPortMethod: 'addMany',
      messageType: ShippingProfilesCreatedMessage,
      name: 'ShippingProfilesCreatedMessage',
      otherSubject: SHIPPING_PROFILES_DELETED_SUBJECT,
      subject: SHIPPING_PROFILES_CREATED_SUBJECT,
    },
  ],
  [
    ShippingProfilesDeletedAmqpHandler.name,
    {
      build: (
        shippingProfileEntityRefInputPort: ShippingProfileEntityRefInputPort,
      ) =>
        new ShippingProfilesDeletedAmqpHandler(
          shippingProfileEntityRefInputPort,
        ),
      inputPortMethod: 'removeMany',
      messageType: ShippingProfilesDeletedMessage,
      name: 'ShippingProfilesDeletedMessage',
      otherSubject: SHIPPING_PROFILES_CREATED_SUBJECT,
      subject: SHIPPING_PROFILES_DELETED_SUBJECT,
    },
  ],
])('%s', (_: string, handlerCase: HandlerCase) => {
  let handler:
    | ShippingProfilesCreatedAmqpHandler
    | ShippingProfilesDeletedAmqpHandler;
  let shippingProfileEntityRefInputPortMock: Mocked<
    Pick<ShippingProfileEntityRefInputPort, 'addMany' | 'removeMany'>
  >;

  beforeAll(() => {
    shippingProfileEntityRefInputPortMock = {
      addMany: vitest.fn(),
      removeMany: vitest.fn(),
    };

    handler = handlerCase.build(
      shippingProfileEntityRefInputPortMock as Partial<
        Mocked<ShippingProfileEntityRefInputPort>
      > as Mocked<ShippingProfileEntityRefInputPort>,
    );
  });

  describe('.deserialize', () => {
    describe('having a message with its subject and a valid body', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = handler.deserialize(
            buildMessage(
              handlerCase.subject,
              JSON.stringify({ ids: [SHIPPING_PROFILE_ID_FIXTURE] }),
            ),
          );
        });

        it(`should return a ${handlerCase.name} with the ids`, () => {
          expect(result).toStrictEqual(
            new handlerCase.messageType([SHIPPING_PROFILE_ID_FIXTURE]),
          );
        });
      });
    });

    describe.each<[string, Amqp1Dot0Message]>([
      [
        'the other shipping profiles event subject',
        buildMessage(
          handlerCase.otherSubject,
          JSON.stringify({ ids: [SHIPPING_PROFILE_ID_FIXTURE] }),
        ),
      ],
      [
        'an unknown subject',
        buildMessage(
          'fulfillment.shipping-profiles.renamed',
          JSON.stringify({ ids: [SHIPPING_PROFILE_ID_FIXTURE] }),
        ),
      ],
      [
        'no subject',
        buildMessage(
          undefined,
          JSON.stringify({ ids: [SHIPPING_PROFILE_ID_FIXTURE] }),
        ),
      ],
      [
        'its subject and a malformed body',
        buildMessage(handlerCase.subject, '{'),
      ],
    ])('having a message with %s', (_: string, message: Amqp1Dot0Message) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = handler.deserialize(message);
        });

        it('should decline it', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.handle', () => {
    describe('having a message', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfileEntityRefInputPortMock[
            handlerCase.inputPortMethod
          ].mockResolvedValueOnce(undefined);

          result = await handler.handle(
            new handlerCase.messageType([SHIPPING_PROFILE_ID_FIXTURE]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it(`should call shippingProfileEntityRefInputPort.${handlerCase.inputPortMethod}() with the ids`, () => {
          expect(
            shippingProfileEntityRefInputPortMock[handlerCase.inputPortMethod],
          ).toHaveBeenCalledExactlyOnceWith([SHIPPING_PROFILE_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe(`when called, and shippingProfileEntityRefInputPort.${handlerCase.inputPortMethod}() rejects`, () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database down');

          shippingProfileEntityRefInputPortMock[
            handlerCase.inputPortMethod
          ].mockRejectedValueOnce(errorFixture);

          try {
            await handler.handle(
              new handlerCase.messageType([SHIPPING_PROFILE_ID_FIXTURE]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error, so the transport releases the message', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
