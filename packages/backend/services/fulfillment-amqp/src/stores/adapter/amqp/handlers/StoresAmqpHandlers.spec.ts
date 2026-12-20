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
import { type StoreEntityRefInputPort } from '@pimiento/backend-fulfillment-application';
import {
  STORES_CREATED_SUBJECT,
  STORES_DELETED_SUBJECT,
} from '@pimiento/backend-store-store-events';

import { StoresCreatedMessage } from '../models/StoresCreatedMessage.js';
import { StoresDeletedMessage } from '../models/StoresDeletedMessage.js';
import { StoresCreatedAmqpHandler } from './StoresCreatedAmqpHandler.js';
import { StoresDeletedAmqpHandler } from './StoresDeletedAmqpHandler.js';

const STORE_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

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
  messageType: typeof StoresCreatedMessage | typeof StoresDeletedMessage;
  name: string;
  otherSubject: string;
  subject: string;
  build: (
    storeEntityRefInputPort: StoreEntityRefInputPort,
  ) => StoresCreatedAmqpHandler | StoresDeletedAmqpHandler;
}

describe.each<[string, HandlerCase]>([
  [
    StoresCreatedAmqpHandler.name,
    {
      build: (storeEntityRefInputPort: StoreEntityRefInputPort) =>
        new StoresCreatedAmqpHandler(storeEntityRefInputPort),
      inputPortMethod: 'addMany',
      messageType: StoresCreatedMessage,
      name: 'StoresCreatedMessage',
      otherSubject: STORES_DELETED_SUBJECT,
      subject: STORES_CREATED_SUBJECT,
    },
  ],
  [
    StoresDeletedAmqpHandler.name,
    {
      build: (storeEntityRefInputPort: StoreEntityRefInputPort) =>
        new StoresDeletedAmqpHandler(storeEntityRefInputPort),
      inputPortMethod: 'removeMany',
      messageType: StoresDeletedMessage,
      name: 'StoresDeletedMessage',
      otherSubject: STORES_CREATED_SUBJECT,
      subject: STORES_DELETED_SUBJECT,
    },
  ],
])('%s', (_: string, handlerCase: HandlerCase) => {
  let handler: StoresCreatedAmqpHandler | StoresDeletedAmqpHandler;
  let storeEntityRefInputPortMock: Mocked<
    Pick<StoreEntityRefInputPort, 'addMany' | 'removeMany'>
  >;

  beforeAll(() => {
    storeEntityRefInputPortMock = {
      addMany: vitest.fn(),
      removeMany: vitest.fn(),
    };

    handler = handlerCase.build(
      storeEntityRefInputPortMock as Partial<
        Mocked<StoreEntityRefInputPort>
      > as Mocked<StoreEntityRefInputPort>,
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
              JSON.stringify({ ids: [STORE_ID_FIXTURE] }),
            ),
          );
        });

        it(`should return a ${handlerCase.name} with the ids`, () => {
          expect(result).toStrictEqual(
            new handlerCase.messageType([STORE_ID_FIXTURE]),
          );
        });
      });
    });

    describe.each<[string, Amqp1Dot0Message]>([
      [
        'the other stores event subject',
        buildMessage(
          handlerCase.otherSubject,
          JSON.stringify({ ids: [STORE_ID_FIXTURE] }),
        ),
      ],
      [
        'an unknown subject',
        buildMessage(
          'store.stores.renamed',
          JSON.stringify({ ids: [STORE_ID_FIXTURE] }),
        ),
      ],
      [
        'no subject',
        buildMessage(undefined, JSON.stringify({ ids: [STORE_ID_FIXTURE] })),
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
          storeEntityRefInputPortMock[
            handlerCase.inputPortMethod
          ].mockResolvedValueOnce(undefined);

          result = await handler.handle(
            new handlerCase.messageType([STORE_ID_FIXTURE]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it(`should call storeEntityRefInputPort.${handlerCase.inputPortMethod}() with the ids`, () => {
          expect(
            storeEntityRefInputPortMock[handlerCase.inputPortMethod],
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe(`when called, and storeEntityRefInputPort.${handlerCase.inputPortMethod}() rejects`, () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database down');

          storeEntityRefInputPortMock[
            handlerCase.inputPortMethod
          ].mockRejectedValueOnce(errorFixture);

          try {
            await handler.handle(
              new handlerCase.messageType([STORE_ID_FIXTURE]),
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
