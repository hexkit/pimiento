export interface HttpProcessEnvironment {
  PIMIENTO_HTTP_ALLOWED_ORIGINS: string | undefined;
  PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: string | undefined;
  PIMIENTO_HTTP_CART_GRPC_ADDRESS: string | undefined;
  PIMIENTO_HTTP_FORWARDING_SECRETS: string | undefined;
  PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS: string | undefined;
  PIMIENTO_HTTP_HOST: string | undefined;
  PIMIENTO_HTTP_PORT: string | undefined;
  PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: string | undefined;
  PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: string | undefined;
  PIMIENTO_HTTP_STORE_GRPC_ADDRESS: string | undefined;
  PIMIENTO_HTTP_TAX_GRPC_ADDRESS: string | undefined;
  PIMIENTO_HTTP_TRUST_PROXY_HOPS: string | undefined;
}
