export interface ProcessEnvironment {
  PIMIENTO_AUTH_DATABASE_URL: string | undefined;
  PIMIENTO_AUTH_EMAIL_VERIFICATION_URL: string | undefined;
  PIMIENTO_AUTH_GRPC_HOST: string | undefined;
  PIMIENTO_AUTH_GRPC_PORT: string | undefined;
  PIMIENTO_AUTH_OAUTH_ISSUERS: string | undefined;
  PIMIENTO_AUTH_PASSWORD_RESET_URL: string | undefined;
  PIMIENTO_AUTH_REDIS_URL: string | undefined;
}
