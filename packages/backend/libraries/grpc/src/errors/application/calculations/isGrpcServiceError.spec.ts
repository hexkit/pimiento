import { beforeAll, describe, expect, it } from 'vitest';

import { Metadata, type MetadataValue } from '@grpc/grpc-js';

import { isGrpcServiceError } from './isGrpcServiceError.js';

const NOT_FOUND_CODE: number = 5;

describe(isGrpcServiceError, () => {
  describe.each<[string, unknown, boolean]>([
    [
      'an Error with a numeric code and metadata',
      Object.assign(new Error('5 NOT_FOUND: store not found'), {
        code: NOT_FOUND_CODE,
        metadata: new Metadata(),
      }),
      true,
    ],
    [
      'an Error whose metadata comes from another copy of @grpc/grpc-js',
      Object.assign(new Error('5 NOT_FOUND: store not found'), {
        code: NOT_FOUND_CODE,
        metadata: { get: (): MetadataValue[] => [] },
      }),
      true,
    ],
    ['an Error without a code', new Error('boom'), false],
    [
      'an Error with a code that is not a number',
      Object.assign(new Error('boom'), {
        code: 'ECONNREFUSED',
        metadata: new Metadata(),
      }),
      false,
    ],
    [
      'an Error with a numeric code and no metadata',
      Object.assign(new Error('boom'), { code: NOT_FOUND_CODE }),
      false,
    ],
    [
      'an Error whose metadata is not gRPC metadata',
      Object.assign(new Error('boom'), {
        code: NOT_FOUND_CODE,
        metadata: {},
      }),
      false,
    ],
    [
      'an Error whose metadata get is not a function',
      Object.assign(new Error('boom'), {
        code: NOT_FOUND_CODE,
        metadata: { get: 'value' },
      }),
      false,
    ],
    [
      'an Error with null metadata',
      Object.assign(new Error('boom'), {
        code: NOT_FOUND_CODE,
        metadata: null,
      }),
      false,
    ],
    [
      'an object that is not an Error',
      { code: NOT_FOUND_CODE, metadata: new Metadata() },
      false,
    ],
  ])('having %s', (_: string, errorFixture: unknown, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isGrpcServiceError(errorFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
