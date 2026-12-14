export interface HttpEnvironment {
  allowedOrigins: readonly string[];
  host: string;
  port: number;
  trustProxyHops: number;
}
