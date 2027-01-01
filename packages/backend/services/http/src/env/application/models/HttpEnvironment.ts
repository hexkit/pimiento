export interface HttpEnvironment {
  allowedOrigins: readonly string[];
  authGrpcAddress: string;
  cartGrpcAddress: string;
  forwardingSecrets: readonly string[];
  fulfillmentGrpcAddress: string;
  host: string;
  port: number;
  priceGrpcAddress: string;
  productGrpcAddress: string;
  storeGrpcAddress: string;
  taxGrpcAddress: string;
  trustProxyHops: number;
}
