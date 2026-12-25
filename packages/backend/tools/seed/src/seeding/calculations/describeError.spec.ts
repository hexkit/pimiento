import { beforeAll, describe, expect, it } from 'vitest';

import { Metadata, status } from '@grpc/grpc-js';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';

import { describeError } from './describeError.js';

function buildServiceError(metadata: Metadata): Error {
  return Object.assign(new Error('5 NOT_FOUND: store not found'), {
    code: status.NOT_FOUND,
    details: 'store not found',
    metadata,
  });
}

function buildReasonedMetadata(): Metadata {
  const metadata: Metadata = new Metadata();

  for (const [key, value] of Object.entries(
    buildGrpcErrorMetadata(status.NOT_FOUND, 'store not found', {
      domain: 'store.store.v1',
      reason: 'STORE_NOT_FOUND',
    }),
  )) {
    metadata.set(key, value);
  }

  return metadata;
}

describe(describeError, () => {
  describe.each<[string, unknown, string]>([
    [
      'a gRPC failure with a reason',
      buildServiceError(buildReasonedMetadata()),
      '5 NOT_FOUND: store not found (store.store.v1 STORE_NOT_FOUND)',
    ],
    [
      'a gRPC failure without a reason',
      buildServiceError(new Metadata()),
      '5 NOT_FOUND: store not found',
    ],
    [
      'another error',
      new Error('MailDev does not answer'),
      'MailDev does not answer',
    ],
    ['a value that is not an error', 'failure', 'failure'],
  ])('having %s', (_: string, error: unknown, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeError(error);
      });

      it('should return its description', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
