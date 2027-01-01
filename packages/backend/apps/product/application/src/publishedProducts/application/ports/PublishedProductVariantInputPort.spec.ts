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

import { type PublishedProductVariant } from '../../domain/models/PublishedProductVariant.js';
import { PublishedProductVariantFindQueryFixtures } from '../fixtures/PublishedProductVariantFindQueryFixtures.js';
import { PublishedProductVariantFixtures } from '../fixtures/PublishedProductVariantFixtures.js';
import { PublishedProductVariantInputPort } from './PublishedProductVariantInputPort.js';

describe(PublishedProductVariantInputPort, () => {
  let queryBusMock: Mocked<QueryBus>;
  let publishedProductVariantInputPort: PublishedProductVariantInputPort;

  beforeAll(() => {
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    publishedProductVariantInputPort = new PublishedProductVariantInputPort(
      queryBusMock,
    );
  });

  describe('.findMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([
          PublishedProductVariantFixtures.any,
        ]);

        result = await publishedProductVariantInputPort.findMany(
          PublishedProductVariantFindQueryFixtures.any,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send the query', () => {
        expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
          PublishedProductVariantFindQueryFixtures.any,
        );
      });

      it('should return the variants', () => {
        expect(result).toStrictEqual([PublishedProductVariantFixtures.any]);
      });
    });
  });

  describe('.findOne', () => {
    describe.each<
      [string, PublishedProductVariant[], PublishedProductVariant | null]
    >([
      ['no variant', [], null],
      [
        'a variant',
        [PublishedProductVariantFixtures.any],
        PublishedProductVariantFixtures.any,
      ],
    ])(
      'when called, and the query answers %s',
      (
        _: string,
        variantsFixture: PublishedProductVariant[],
        expected: PublishedProductVariant | null,
      ) => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce(variantsFixture);

          result = await publishedProductVariantInputPort.findOne(
            PublishedProductVariantFindQueryFixtures.any,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first variant or null', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
