export interface HttpEnvironment {
  allowedOrigins: readonly string[];
  authGrpcAddress: string;
  forwardingSecrets: readonly string[];
  fulfillmentGrpcAddress: string;
  host: string;
  port: number;
  priceGrpcAddress: string;
  storeGrpcAddress: string;
  trustProxyHops: number;
}
