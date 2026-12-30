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

import { type IndexedProduct } from '../../domain/models/IndexedProduct.js';
import { IndexedProductFindQueryFixtures } from '../fixtures/IndexedProductFindQueryFixtures.js';
import { IndexedProductFixtures } from '../fixtures/IndexedProductFixtures.js';
import { IndexedProductInputPort } from './IndexedProductInputPort.js';

describe(IndexedProductInputPort, () => {
  let queryBusMock: Mocked<QueryBus>;
  let indexedProductInputPort: IndexedProductInputPort;

  beforeAll(() => {
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    indexedProductInputPort = new IndexedProductInputPort(queryBusMock);
  });

  describe('.findMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([IndexedProductFixtures.any]);

        result = await indexedProductInputPort.findMany(
          IndexedProductFindQueryFixtures.any,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send the query', () => {
        expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
          IndexedProductFindQueryFixtures.any,
        );
      });

      it('should return the products', () => {
        expect(result).toStrictEqual([IndexedProductFixtures.any]);
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, IndexedProduct[], IndexedProduct | null]>([
      ['no product', [], null],
      ['a product', [IndexedProductFixtures.any], IndexedProductFixtures.any],
    ])(
      'when called, and the query answers %s',
      (
        _: string,
        productsFixture: IndexedProduct[],
        expected: IndexedProduct | null,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce(productsFixture);

          result = await indexedProductInputPort.findOne(
            IndexedProductFindQueryFixtures.any,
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
