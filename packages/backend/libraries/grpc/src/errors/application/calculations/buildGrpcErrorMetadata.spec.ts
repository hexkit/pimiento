import { beforeAll, describe, expect, it } from 'vitest';

import { Buffer } from 'node:buffer';

import {
  ErrorInfo,
  RetryInfo,
} from '../../../generated/google/rpc/error_details.js';
import { Status } from '../../../generated/google/rpc/status.js';
import { buildGrpcErrorMetadata } from './buildGrpcErrorMetadata.js';

const NOT_FOUND_CODE: number = 5;
const RESOURCE_EXHAUSTED_CODE: number = 8;

function encodeErrorInfo(domain: string, reason: string): Buffer {
  return Buffer.from(
    ErrorInfo.encode({ domain, metadata: {}, reason }).finish(),
  );
}

function encodeRetryInfo(seconds: number): Buffer {
  return Buffer.from(
    RetryInfo.encode({ retryDelay: { nanos: 0, seconds } }).finish(),
  );
}

describe(buildGrpcErrorMetadata, () => {
  describe('having details without a retry delay', () => {
    describe('when called', () => {
      let result: Record<string, Buffer>;

      beforeAll(() => {
        result = buildGrpcErrorMetadata(NOT_FOUND_CODE, 'store not found', {
          domain: 'store.store.v1',
          reason: 'STORE_NOT_FOUND',
        });
      });

      it('should set only the status details key', () => {
        expect(Object.keys(result)).toStrictEqual(['grpc-status-details-bin']);
      });

      it('should encode a status with an ErrorInfo detail', () => {
        const expected: Status = {
          code: NOT_FOUND_CODE,
          details: [
            {
              typeUrl: 'type.googleapis.com/google.rpc.ErrorInfo',
              value: encodeErrorInfo('store.store.v1', 'STORE_NOT_FOUND'),
            },
          ],
          message: 'store not found',
        };

        expect(
          Status.decode(result['grpc-status-details-bin'] as Buffer),
        ).toStrictEqual(expected);
      });
    });
  });

  describe('having details with a retry delay', () => {
    describe('when called', () => {
      let result: Record<string, Buffer>;

      beforeAll(() => {
        result = buildGrpcErrorMetadata(
          RESOURCE_EXHAUSTED_CODE,
          'too many attempts',
          {
            domain: 'auth.user.v1',
            reason: 'TOO_MANY_ATTEMPTS',
            retryAfterSeconds: 91,
          },
        );
      });

      it('should encode a status with an ErrorInfo and a RetryInfo detail', () => {
        const expected: Status = {
          code: RESOURCE_EXHAUSTED_CODE,
          details: [
            {
              typeUrl: 'type.googleapis.com/google.rpc.ErrorInfo',
              value: encodeErrorInfo('auth.user.v1', 'TOO_MANY_ATTEMPTS'),
            },
            {
              typeUrl: 'type.googleapis.com/google.rpc.RetryInfo',
              value: encodeRetryInfo(91),
            },
          ],
          message: 'too many attempts',
        };

        expect(
          Status.decode(result['grpc-status-details-bin'] as Buffer),
        ).toStrictEqual(expected);
      });
    });
  });
});
