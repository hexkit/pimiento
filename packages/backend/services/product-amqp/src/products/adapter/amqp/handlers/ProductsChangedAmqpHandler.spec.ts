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
import { type IndexedProductSynchronizationInputPort } from '@pimiento/backend-product-application';
import {
  PRODUCTS_CREATED_SUBJECT,
  PRODUCTS_DELETED_SUBJECT,
  PRODUCTS_UPDATED_SUBJECT,
} from '@pimiento/backend-product-events';

import { ProductsChangedMessage } from '../models/ProductsChangedMessage.js';
import { ProductsChangedAmqpHandler } from './ProductsChangedAmqpHandler.js';

const PRODUCT_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';
const BODY_FIXTURE: string = JSON.stringify({ ids: [PRODUCT_ID_FIXTURE] });

function buildMessage(
  subject: string | undefined,
  body: string,
): Amqp1Dot0Message {
  return {
    body: { kind: 'data', sections: [Buffer.from(body, 'utf8')] },
    properties: subject === undefined ? {} : { subject },
  } as unknown as Amqp1Dot0Message;
}

describe(ProductsChangedAmqpHandler, () => {
  let inputPortMock: Mocked<IndexedProductSynchronizationInputPort>;
  let handler: ProductsChangedAmqpHandler;

  beforeAll(() => {
    inputPortMock = {
      rebuild: vitest.fn(),
      synchronizeMany: vitest.fn(),
    } as Partial<
      Mocked<IndexedProductSynchronizationInputPort>
    > as Mocked<IndexedProductSynchronizationInputPort>;

    handler = new ProductsChangedAmqpHandler(inputPortMock);
  });

  describe('.deserialize', () => {
    describe.each<[string]>([
      [PRODUCTS_CREATED_SUBJECT],
      [PRODUCTS_DELETED_SUBJECT],
      [PRODUCTS_UPDATED_SUBJECT],
    ])(
      'having a message with subject %s and a valid body',
      (subject: string) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = handler.deserialize(buildMessage(subject, BODY_FIXTURE));
          });

          it('should return a ProductsChangedMessage with the ids', () => {
            expect(result).toStrictEqual(
              new ProductsChangedMessage([PRODUCT_ID_FIXTURE]),
            );
          });
        });
      },
    );

    describe.each<[string, Amqp1Dot0Message]>([
      [
        'an unknown subject',
        buildMessage('product.products.renamed', BODY_FIXTURE),
      ],
      ['no subject', buildMessage(undefined, BODY_FIXTURE)],
      [
        'its subject and a malformed body',
        buildMessage(PRODUCTS_CREATED_SUBJECT, '{'),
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
        beforeAll(async () => {
          await handler.handle(
            new ProductsChangedMessage([PRODUCT_ID_FIXTURE]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should synchronize the products', () => {
          expect(inputPortMock.synchronizeMany).toHaveBeenCalledExactlyOnceWith(
            [PRODUCT_ID_FIXTURE],
          );
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('index down');
          inputPortMock.synchronizeMany.mockRejectedValueOnce(errorFixture);

          try {
            await handler.handle(
              new ProductsChangedMessage([PRODUCT_ID_FIXTURE]),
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
