import { beforeAll, describe, expect, it } from 'vitest';

import { Buffer } from 'node:buffer';

import { Metadata } from '@grpc/grpc-js';

import { type Any } from '../../../generated/google/protobuf/any.js';
import {
  ErrorInfo,
  RetryInfo,
} from '../../../generated/google/rpc/error_details.js';
import { Status } from '../../../generated/google/rpc/status.js';
import { type GrpcErrorDetails } from '../models/GrpcErrorDetails.js';
import { readGrpcErrorDetails } from './readGrpcErrorDetails.js';

const STATUS_DETAILS_KEY: string = 'grpc-status-details-bin';
const ERROR_INFO_TYPE_URL: string = 'type.googleapis.com/google.rpc.ErrorInfo';
const RETRY_INFO_TYPE_URL: string = 'type.googleapis.com/google.rpc.RetryInfo';
const MALFORMED_BYTES: Buffer = Buffer.from([0xff]);
const NOT_FOUND_CODE: number = 5;

const ERROR_INFO_DETAIL: Any = {
  typeUrl: ERROR_INFO_TYPE_URL,
  value: Buffer.from(
    ErrorInfo.encode({
      domain: 'store.store.v1',
      metadata: {},
      reason: 'STORE_NOT_FOUND',
    }).finish(),
  ),
};

function buildRetryInfoDetail(retryInfo: RetryInfo): Any {
  return {
    typeUrl: RETRY_INFO_TYPE_URL,
    value: Buffer.from(RetryInfo.encode(retryInfo).finish()),
  };
}

function buildMetadata(details: Any[]): Metadata {
  const metadata: Metadata = new Metadata();

  metadata.set(
    STATUS_DETAILS_KEY,
    Buffer.from(
      Status.encode({
        code: NOT_FOUND_CODE,
        details,
        message: 'store not found',
      }).finish(),
    ),
  );

  return metadata;
}

describe(readGrpcErrorDetails, () => {
  describe.each<[string, () => Metadata]>([
    ['metadata without status details', (): Metadata => new Metadata()],
    [
      'status details that are not a buffer',
      (): Metadata =>
        ({
          get: (): string[] => ['status'],
        }) as unknown as Metadata,
    ],
    [
      'status details that are not a status',
      (): Metadata => {
        const metadata: Metadata = new Metadata();

        metadata.set(STATUS_DETAILS_KEY, MALFORMED_BYTES);

        return metadata;
      },
    ],
    ['a status without an ErrorInfo detail', (): Metadata => buildMetadata([])],
    [
      'a status with a malformed ErrorInfo detail',
      (): Metadata =>
        buildMetadata([
          { typeUrl: ERROR_INFO_TYPE_URL, value: MALFORMED_BYTES },
        ]),
    ],
  ])('having %s', (_: string, buildMetadataFixture: () => Metadata) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readGrpcErrorDetails(buildMetadataFixture());
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe.each<[string, Any[], number | undefined]>([
    ['an ErrorInfo detail only', [ERROR_INFO_DETAIL], undefined],
    [
      'an ErrorInfo and a RetryInfo detail',
      [
        ERROR_INFO_DETAIL,
        buildRetryInfoDetail({ retryDelay: { nanos: 0, seconds: 91 } }),
      ],
      91,
    ],
    [
      'an ErrorInfo and a RetryInfo detail with a fraction of a second',
      [
        ERROR_INFO_DETAIL,
        buildRetryInfoDetail({
          retryDelay: { nanos: 500_000_000, seconds: 1 },
        }),
      ],
      2,
    ],
    [
      'an ErrorInfo and a RetryInfo detail without a delay',
      [ERROR_INFO_DETAIL, buildRetryInfoDetail({})],
      undefined,
    ],
    [
      'an ErrorInfo and a malformed RetryInfo detail',
      [
        ERROR_INFO_DETAIL,
        { typeUrl: RETRY_INFO_TYPE_URL, value: MALFORMED_BYTES },
      ],
      undefined,
    ],
  ])(
    'having a status with %s',
    (
      _: string,
      detailsFixture: Any[],
      expectedRetryAfterSeconds: number | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readGrpcErrorDetails(buildMetadata(detailsFixture));
        });

        it('should return the error details', () => {
          const expected: GrpcErrorDetails = {
            domain: 'store.store.v1',
            reason: 'STORE_NOT_FOUND',
            retryAfterSeconds: expectedRetryAfterSeconds,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
