import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type QueryBus } from '@inversifyjs/framework-cqrs';

import { type PublishedProduct } from '../../domain/models/PublishedProduct.js';
import { PublishedProductFindQueryFixtures } from '../fixtures/PublishedProductFindQueryFixtures.js';
import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.js';
import { PublishedProductInputPort } from './PublishedProductInputPort.js';

describe(PublishedProductInputPort, () => {
  let queryBusMock: Mocked<QueryBus>;
  let publishedProductInputPort: PublishedProductInputPort;

  beforeAll(() => {
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    publishedProductInputPort = new PublishedProductInputPort(queryBusMock);
  });

  describe('.findMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([PublishedProductFixtures.any]);

        result = await publishedProductInputPort.findMany(
          PublishedProductFindQueryFixtures.any,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send the query', () => {
        expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
          PublishedProductFindQueryFixtures.any,
        );
      });

      it('should return the products', () => {
        expect(result).toStrictEqual([PublishedProductFixtures.any]);
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, PublishedProduct[], PublishedProduct | null]>([
      ['no product', [], null],
      [
        'a product',
        [PublishedProductFixtures.any],
        PublishedProductFixtures.any,
      ],
    ])(
      'when called, and the query answers %s',
      (
        _: string,
        productsFixture: PublishedProduct[],
        expected: PublishedProduct | null,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce(productsFixture);

          result = await publishedProductInputPort.findOne(
            PublishedProductFindQueryFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first product or null', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
