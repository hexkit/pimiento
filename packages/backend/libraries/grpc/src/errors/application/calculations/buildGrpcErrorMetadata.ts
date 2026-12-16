import { Buffer } from 'node:buffer';

import { type Any } from '../../../generated/google/protobuf/any.js';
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

function buildErrorInfoDetail(details: GrpcErrorDetails): Any {
  return {
    typeUrl: errorInfoTypeUrl,
    value: Buffer.from(
      ErrorInfo.encode({
        domain: details.domain,
        metadata: {},
        reason: details.reason,
      }).finish(),
    ),
  };
}

function buildRetryInfoDetail(retryAfterSeconds: number): Any {
  return {
    typeUrl: retryInfoTypeUrl,
    value: Buffer.from(
      RetryInfo.encode({
        retryDelay: {
          nanos: 0,
          seconds: retryAfterSeconds,
        },
      }).finish(),
    ),
  };
}

export function buildGrpcErrorMetadata(
  code: number,
  message: string,
  details: GrpcErrorDetails,
): Record<string, Buffer> {
  const statusDetails: Any[] = [buildErrorInfoDetail(details)];

  if (details.retryAfterSeconds !== undefined) {
    statusDetails.push(buildRetryInfoDetail(details.retryAfterSeconds));
  }

  return {
    [grpcStatusDetailsMetadataKey]: Buffer.from(
      Status.encode({
        code,
        details: statusDetails,
        message,
      }).finish(),
    ),
  };
}
