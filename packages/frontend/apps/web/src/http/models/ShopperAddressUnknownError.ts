export class ShopperAddressUnknownError extends Error {
  constructor() {
    super(
      'X-Forwarded-For has no IP address at the position PIMIENTO_WEB_TRUST_PROXY_HOPS names',
    );
    this.name = 'ShopperAddressUnknownError';
  }
}
