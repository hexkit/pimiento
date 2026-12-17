import { type ServiceError } from '@grpc/grpc-js';

function isGrpcMetadata(value: unknown): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    'get' in value &&
    typeof value.get === 'function'
  );
}

export function isGrpcServiceError(error: unknown): error is ServiceError {
  return (
    error instanceof Error &&
    'code' in error &&
    typeof error.code === 'number' &&
    'metadata' in error &&
    isGrpcMetadata(error.metadata)
  );
}
