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
import { type TaxClassEntityRefInputPort } from '@pimiento/backend-product-application';
import {
  TAX_CLASSES_CREATED_SUBJECT,
  TAX_CLASSES_DELETED_SUBJECT,
} from '@pimiento/backend-tax-events';

import { TaxClassesCreatedMessage } from '../models/TaxClassesCreatedMessage.js';
import { TaxClassesDeletedMessage } from '../models/TaxClassesDeletedMessage.js';
import { TaxClassesCreatedAmqpHandler } from './TaxClassesCreatedAmqpHandler.js';
import { TaxClassesDeletedAmqpHandler } from './TaxClassesDeletedAmqpHandler.js';

const TAX_CLASS_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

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
    | typeof TaxClassesCreatedMessage
    | typeof TaxClassesDeletedMessage;
  name: string;
  otherSubject: string;
  subject: string;
  build: (
    taxClassEntityRefInputPort: TaxClassEntityRefInputPort,
  ) => TaxClassesCreatedAmqpHandler | TaxClassesDeletedAmqpHandler;
}

describe.each<[string, HandlerCase]>([
  [
    TaxClassesCreatedAmqpHandler.name,
    {
      build: (taxClassEntityRefInputPort: TaxClassEntityRefInputPort) =>
        new TaxClassesCreatedAmqpHandler(taxClassEntityRefInputPort),
      inputPortMethod: 'addMany',
      messageType: TaxClassesCreatedMessage,
      name: 'TaxClassesCreatedMessage',
      otherSubject: TAX_CLASSES_DELETED_SUBJECT,
      subject: TAX_CLASSES_CREATED_SUBJECT,
    },
  ],
  [
    TaxClassesDeletedAmqpHandler.name,
    {
      build: (taxClassEntityRefInputPort: TaxClassEntityRefInputPort) =>
        new TaxClassesDeletedAmqpHandler(taxClassEntityRefInputPort),
      inputPortMethod: 'removeMany',
      messageType: TaxClassesDeletedMessage,
      name: 'TaxClassesDeletedMessage',
      otherSubject: TAX_CLASSES_CREATED_SUBJECT,
      subject: TAX_CLASSES_DELETED_SUBJECT,
    },
  ],
])('%s', (_: string, handlerCase: HandlerCase) => {
  let handler: TaxClassesCreatedAmqpHandler | TaxClassesDeletedAmqpHandler;
  let taxClassEntityRefInputPortMock: Mocked<
    Pick<TaxClassEntityRefInputPort, 'addMany' | 'removeMany'>
  >;

  beforeAll(() => {
    taxClassEntityRefInputPortMock = {
      addMany: vitest.fn(),
      removeMany: vitest.fn(),
    };

    handler = handlerCase.build(
      taxClassEntityRefInputPortMock as Partial<
        Mocked<TaxClassEntityRefInputPort>
      > as Mocked<TaxClassEntityRefInputPort>,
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
              JSON.stringify({ ids: [TAX_CLASS_ID_FIXTURE] }),
            ),
          );
        });

        it(`should return a ${handlerCase.name} with the ids`, () => {
          expect(result).toStrictEqual(
            new handlerCase.messageType([TAX_CLASS_ID_FIXTURE]),
          );
        });
      });
    });

    describe.each<[string, Amqp1Dot0Message]>([
      [
        'the other tax classes event subject',
        buildMessage(
          handlerCase.otherSubject,
          JSON.stringify({ ids: [TAX_CLASS_ID_FIXTURE] }),
        ),
      ],
      [
        'an unknown subject',
        buildMessage(
          'tax.tax-classes.renamed',
          JSON.stringify({ ids: [TAX_CLASS_ID_FIXTURE] }),
        ),
      ],
      [
        'no subject',
        buildMessage(
          undefined,
          JSON.stringify({ ids: [TAX_CLASS_ID_FIXTURE] }),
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
          taxClassEntityRefInputPortMock[
            handlerCase.inputPortMethod
          ].mockResolvedValueOnce(undefined);

          result = await handler.handle(
            new handlerCase.messageType([TAX_CLASS_ID_FIXTURE]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it(`should call taxClassEntityRefInputPort.${handlerCase.inputPortMethod}() with the ids`, () => {
          expect(
            taxClassEntityRefInputPortMock[handlerCase.inputPortMethod],
          ).toHaveBeenCalledExactlyOnceWith([TAX_CLASS_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe(`when called, and taxClassEntityRefInputPort.${handlerCase.inputPortMethod}() rejects`, () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database down');

          taxClassEntityRefInputPortMock[
            handlerCase.inputPortMethod
          ].mockRejectedValueOnce(errorFixture);

          try {
            await handler.handle(
              new handlerCase.messageType([TAX_CLASS_ID_FIXTURE]),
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
