import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { PriceFixtures } from '../../../../prices/application/fixtures/PriceFixtures.js';
import { CartFixtures } from '../../../application/fixtures/CartFixtures.js';
import { type CartChanges } from '../../../application/models/CartChanges.js';
import { CartPersistenceUnavailableError } from '../../../application/models/CartPersistenceUnavailableError.js';
import { CartPersistencePrismaAdapter } from './CartPersistencePrismaAdapter.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');
const UNCHANGED: CartChanges = {
  billingAddress: undefined,
  countryCode: undefined,
  shippingAddress: undefined,
};
const UNEXPECTED_ERROR_FIXTURE: Error = new Error('unexpected');

function buildUnavailableError(): Error {
  return new Prisma.PrismaClientInitializationError(
    'database unreachable',
    '7.10.1',
  );
}

type Transact = (
  write: (transaction: Prisma.TransactionClient) => Promise<void>,
  options: { maxWait: number; timeout: number },
) => Promise<void>;

describe(CartPersistencePrismaAdapter, () => {
  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.deleteItem', () => {
    describe.each<[string, Date, number, number, boolean]>([
      ['time left', DEADLINE_FIXTURE, 0, 1, false],
      [
        'a deadline that passed',
        new Date('2026-12-31T10:00:00.000Z'),
        0,
        0,
        true,
      ],
      [
        'a deadline that passes during the write',
        DEADLINE_FIXTURE,
        4000,
        1,
        true,
      ],
    ])(
      'having %s',
      (
        _: string,
        deadlineFixture: Date,
        writeMilliseconds: number,
        expectedTransactions: number,
        isRefused: boolean,
      ) => {
        describe('when called', () => {
          let transactionMock: Mock<Transact>;
          let thrown: unknown;

          beforeAll(async () => {
            const transaction: Prisma.TransactionClient = {
              cart: { updateMany: vitest.fn().mockResolvedValue({ count: 1 }) },
              cartItem: {
                deleteMany: vitest.fn(
                  async (): Promise<Prisma.BatchPayload> => {
                    vitest.setSystemTime(Date.now() + writeMilliseconds);

                    return { count: 1 };
                  },
                ),
              },
            } as unknown as Prisma.TransactionClient;

            transactionMock = vitest.fn<Transact>(
              async (
                write: (client: Prisma.TransactionClient) => Promise<void>,
              ): Promise<void> => write(transaction),
            );

            try {
              await new CartPersistencePrismaAdapter({
                $transaction: transactionMock,
              } as unknown as PrismaClient).deleteItem(
                {
                  cartId: CartFixtures.any.id,
                  id: CartFixtures.anyItem.id,
                  userId: CartFixtures.any.userId,
                },
                deadlineFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.setSystemTime(new Date('2026-12-31T10:00:00.000Z'));
          });

          it('should give the transaction the time that is left', () => {
            expect(
              transactionMock.mock.calls.map(
                ([, options]: Parameters<Transact>): unknown => options,
              ),
            ).toStrictEqual(
              Array.from({ length: expectedTransactions }, (): unknown => ({
                maxWait: 4000,
                timeout: 4000,
              })),
            );
          });

          it(`should have a refusal that is ${String(isRefused)}`, () => {
            expect(CartPersistenceUnavailableError.is(thrown)).toBe(isRefused);
          });
        });
      },
    );
  });

  describe.each<
    [string, (adapter: CartPersistencePrismaAdapter) => Promise<unknown>]
  >([
    [
      '.create',
      async (adapter: CartPersistencePrismaAdapter): Promise<unknown> =>
        adapter.create({
          countryCode: 'ES',
          createdAt: CartFixtures.any.createdAt,
          currency: PriceFixtures.anyCurrency,
          deadline: DEADLINE_FIXTURE,
          id: CartFixtures.any.id,
          storeId: CartFixtures.any.storeId,
          userId: CartFixtures.any.userId,
        }),
    ],
    [
      '.findOne',
      async (adapter: CartPersistencePrismaAdapter): Promise<unknown> =>
        adapter.findOne({ filters: {}, pagination: { page: 1, pageSize: 1 } }),
    ],
    [
      '.update',
      async (adapter: CartPersistencePrismaAdapter): Promise<unknown> =>
        adapter.update(CartFixtures.any, UNCHANGED, DEADLINE_FIXTURE),
    ],
  ])(
    '%s',
    (
      _: string,
      call: (adapter: CartPersistencePrismaAdapter) => Promise<unknown>,
    ) => {
      describe.each<[string, Error, (error: unknown) => boolean]>([
        [
          'a database that is unavailable',
          buildUnavailableError(),
          CartPersistenceUnavailableError.is,
        ],
        [
          'an unexpected error',
          UNEXPECTED_ERROR_FIXTURE,
          (error: unknown): boolean => error === UNEXPECTED_ERROR_FIXTURE,
        ],
      ])(
        'having %s',
        (
          _description: string,
          errorFixture: Error,
          isExpected: (error: unknown) => boolean,
        ) => {
          describe('when called', () => {
            let thrown: unknown;

            beforeAll(async () => {
              const reject: () => Promise<never> = vitest
                .fn()
                .mockRejectedValue(errorFixture);

              try {
                await call(
                  new CartPersistencePrismaAdapter({
                    $transaction: reject,
                    cart: { create: reject, findMany: reject },
                  } as unknown as PrismaClient),
                );
              } catch (error: unknown) {
                thrown = error;
              }
            });

            it('should throw the expected error', () => {
              expect(isExpected(thrown)).toBe(true);
            });
          });
        },
      );
    },
  );
});
