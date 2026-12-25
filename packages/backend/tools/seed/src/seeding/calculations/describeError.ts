import {
  type GrpcErrorDetails,
  isGrpcServiceError,
  readGrpcErrorDetails,
} from '@pimiento/backend-grpc';

export function describeError(error: unknown): string {
  if (isGrpcServiceError(error)) {
    const details: GrpcErrorDetails | undefined = readGrpcErrorDetails(
      error.metadata,
    );

    return details === undefined
      ? error.message
      : `${error.message} (${details.domain} ${details.reason})`;
  }

  return error instanceof Error ? error.message : String(error);
}
