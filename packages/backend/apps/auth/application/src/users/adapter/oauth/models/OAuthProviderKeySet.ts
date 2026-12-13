export interface OAuthProviderKeySet {
  fetchedAt: number;
  keys: readonly Record<string, unknown>[];
}
