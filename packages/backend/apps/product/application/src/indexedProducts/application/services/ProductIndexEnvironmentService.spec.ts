import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import { type ConfigService } from '@inversifyjs/config';
import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { type ProductIndexProcessEnvironment } from '../models/ProductIndexProcessEnvironment.js';
import { ProductIndexEnvironmentService } from './ProductIndexEnvironmentService.js';

function buildService(
  elasticsearchUrl: string | undefined,
): ProductIndexEnvironmentService {
  const configServiceMock: Mocked<
    ConfigService<ProductIndexProcessEnvironment>
  > = {
    get: vitest.fn().mockReturnValue({
      PIMIENTO_PRODUCT_ELASTICSEARCH_URL: elasticsearchUrl,
    }),
  };

  return new ProductIndexEnvironmentService(configServiceMock);
}

describe(ProductIndexEnvironmentService, () => {
  describe('.get', () => {
    describe('having an Elasticsearch URL', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildService('http://localhost:9200').get();
        });

        it('should return the product index environment', () => {
          expect(result).toStrictEqual({
            elasticsearchUrl: 'http://localhost:9200',
          });
        });
      });
    });

    describe.each<[string, string | undefined]>([
      ['no Elasticsearch URL', undefined],
      ['an Elasticsearch URL that is not HTTP', 'amqp://localhost:9200'],
    ])('having %s', (_: string, urlFixture: string | undefined) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(() => {
          try {
            buildService(urlFixture).get();
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(thrown).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_PRODUCT_ELASTICSEARCH_URL is invalid: expected an http or https URL',
            ),
          );
        });
      });
    });
  });
});
