export interface HttpEnvironment {
  allowedOrigins: readonly string[];
  forwardingSecrets: readonly string[];
  host: string;
  port: number;
  trustProxyHops: number;
}
