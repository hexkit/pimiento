export interface Environment {
  authGrpcAddress: string;
  forwardingSecret: string | undefined;
  httpApiUrl: string;
  maildevUrl: string;
}
