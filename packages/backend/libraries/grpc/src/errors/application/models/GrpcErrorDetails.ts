export interface GrpcErrorDetails {
  domain: string;
  reason: string;
  retryAfterSeconds?: number | undefined;
}
