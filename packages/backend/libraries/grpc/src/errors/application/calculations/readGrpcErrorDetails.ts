import { Buffer } from 'node:buffer';

import { type Metadata, type MetadataValue } from '@grpc/grpc-js';

import { type Any } from '../../../generated/google/protobuf/any.js';
import { type Duration } from '../../../generated/google/protobuf/duration.js';
import {
  ErrorInfo,
  RetryInfo,
} from '../../../generated/google/rpc/error_details.js';
import { Status } from '../../../generated/google/rpc/status.js';
import {
  errorInfoTypeUrl,
  grpcStatusDetailsMetadataKey,
  retryInfoTypeUrl,
} from '../data/grpcStatusDetails.js';
import { type GrpcErrorDetails } from '../models/GrpcErrorDetails.js';

const NANOSECONDS_PER_SECOND: number = 1_000_000_000;

function decodeOrUndefined<TMessage>(
  decode: (input: Uint8Array) => TMessage,
  input: Uint8Array,
): TMessage | undefined {
  try {
    return decode(input);
  } catch {
    return undefined;
  }
}

function findDetail(details: Any[], typeUrl: string): Any | undefined {
  return details.find((detail: Any): boolean => detail.typeUrl === typeUrl);
}

function readRetryAfterSeconds(details: Any[]): number | undefined {
  const retryInfoDetail: Any | undefined = findDetail(
    details,
    retryInfoTypeUrl,
  );

  if (retryInfoDetail === undefined) {
    return undefined;
  }

  const retryDelay: Duration | undefined = decodeOrUndefined(
    (input: Uint8Array): RetryInfo => RetryInfo.decode(input),
    retryInfoDetail.value,
  )?.retryDelay;

  if (retryDelay === undefined) {
    return undefined;
  }

  return Math.ceil(
    retryDelay.seconds + retryDelay.nanos / NANOSECONDS_PER_SECOND,
  );
}

export function readGrpcErrorDetails(
  metadata: Metadata,
): GrpcErrorDetails | undefined {
  const [statusValue]: MetadataValue[] = metadata.get(
    grpcStatusDetailsMetadataKey,
  );

  if (!Buffer.isBuffer(statusValue)) {
    return undefined;
  }

  const status: Status | undefined = decodeOrUndefined(
    (input: Uint8Array): Status => Status.decode(input),
    statusValue,
  );

  if (status === undefined) {
    return undefined;
  }

  const errorInfoDetail: Any | undefined = findDetail(
    status.details,
    errorInfoTypeUrl,
  );

  if (errorInfoDetail === undefined) {
    return undefined;
  }

  const errorInfo: ErrorInfo | undefined = decodeOrUndefined(
    (input: Uint8Array): ErrorInfo => ErrorInfo.decode(input),
    errorInfoDetail.value,
  );

  if (errorInfo === undefined) {
    return undefined;
  }

  return {
    domain: errorInfo.domain,
    reason: errorInfo.reason,
    retryAfterSeconds: readRetryAfterSeconds(status.details),
  };
}
