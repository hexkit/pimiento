import 'reflect-metadata';

import { injectable } from 'inversify';

import { OAuthProviderError } from '../../../application/models/OAuthProviderError.js';
import { OAuthIssuerService } from '../../../domain/services/OAuthIssuerService.js';
import { isOAuthProviderKeys } from '../../oauth/calculations/isOAuthProviderKeys.js';
import { type OAuthProviderKeySet } from '../../oauth/models/OAuthProviderKeySet.js';
import { type OAuthProviderMetadata } from '../../oauth/models/OAuthProviderMetadata.js';

const HTTP_OK: number = 200;
const MAXIMUM_REDIRECTS: number = 5;
const HTTP_MOVED_PERMANENTLY: number = 301;
const HTTP_FOUND: number = 302;
const HTTP_SEE_OTHER: number = 303;
const HTTP_TEMPORARY_REDIRECT: number = 307;
const HTTP_PERMANENT_REDIRECT: number = 308;
const REDIRECT_STATUSES: ReadonlySet<number> = new Set([
  HTTP_MOVED_PERMANENTLY,
  HTTP_FOUND,
  HTTP_SEE_OTHER,
  HTTP_TEMPORARY_REDIRECT,
  HTTP_PERMANENT_REDIRECT,
]);
const REQUEST_TIMEOUT_MS: number = 5000;

@injectable()
export class OAuthProviderHttpClient {
  readonly #oauthIssuerService: OAuthIssuerService = new OAuthIssuerService();

  public async fetchKeySet(jwksUri: string): Promise<OAuthProviderKeySet> {
    const response: Response =
      await this.#getFollowingHttpsRedirectsOnly(jwksUri);

    if (response.status !== HTTP_OK) {
      throw this.#buildStatusError(jwksUri, response);
    }

    const body: unknown = await this.#readJsonObject(jwksUri, response);
    const { keys }: { keys?: unknown } = body as { keys?: unknown };

    if (!isOAuthProviderKeys(keys)) {
      throw new OAuthProviderError(`${jwksUri} has no "keys" array`);
    }

    return {
      fetchedAt: Date.now(),
      keys,
    };
  }

  public async fetchMetadata(issuer: string): Promise<OAuthProviderMetadata> {
    const openIdConfigurationUrl: string =
      this.#oauthIssuerService.openIdConfigurationUrl(issuer);

    let url: string = openIdConfigurationUrl;
    let response: Response = await this.#getFollowingHttpsRedirectsOnly(
      openIdConfigurationUrl,
    );

    if (response.status !== HTTP_OK) {
      await response.body?.cancel();

      url = this.#oauthIssuerService.authorizationServerMetadataUrl(issuer);
      response = await this.#getFollowingHttpsRedirectsOnly(url);
    }

    if (response.status !== HTTP_OK) {
      throw this.#buildStatusError(url, response);
    }

    const body: unknown = await this.#readJsonObject(url, response);

    return this.#toMetadata(url, issuer, body);
  }

  #buildStatusError(url: string, response: Response): OAuthProviderError {
    return new OAuthProviderError(
      `${url} answered ${response.status.toString()}`,
    );
  }

  async #getFollowingHttpsRedirectsOnly(url: string): Promise<Response> {
    const signal: AbortSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);

    let currentUrl: string = url;

    for (let hop: number = 0; hop <= MAXIMUM_REDIRECTS; hop += 1) {
      const response: Response = await this.#getOnce(currentUrl, signal);

      if (!REDIRECT_STATUSES.has(response.status)) {
        return response;
      }

      await response.body?.cancel();

      currentUrl = this.#toRedirectUrl(currentUrl, response);
    }

    throw new OAuthProviderError(
      `${url} redirects more than ${MAXIMUM_REDIRECTS.toString()} times`,
    );
  }

  async #getOnce(url: string, signal: AbortSignal): Promise<Response> {
    try {
      return await fetch(url, {
        headers: {
          accept: 'application/json',
        },
        redirect: 'manual',
        signal,
      });
    } catch (error: unknown) {
      throw new OAuthProviderError(`${url} could not be read`, error);
    }
  }

  #isHttpsUrl(value: string): boolean {
    try {
      return new URL(value).protocol === 'https:';
    } catch {
      return false;
    }
  }

  #toRedirectUrl(url: string, response: Response): string {
    const location: string | null = response.headers.get('location');

    if (location === null) {
      throw new OAuthProviderError(`${url} redirects without a location`);
    }

    let redirectUrl: URL;

    try {
      redirectUrl = new URL(location, url);
    } catch (error: unknown) {
      throw new OAuthProviderError(`${url} redirects to an invalid URL`, error);
    }

    if (redirectUrl.protocol !== 'https:') {
      throw new OAuthProviderError(`${url} redirects away from https`);
    }

    return redirectUrl.href;
  }

  async #readJsonObject(url: string, response: Response): Promise<object> {
    let body: unknown;

    try {
      body = await response.json();
    } catch (error: unknown) {
      throw new OAuthProviderError(`${url} is not JSON`, error);
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      throw new OAuthProviderError(`${url} is not a JSON object`);
    }

    return body;
  }

  #toMetadata(
    url: string,
    issuer: string,
    body: unknown,
  ): OAuthProviderMetadata {
    const {
      issuer: documentIssuer,
      jwks_uri: jwksUri,
    }: { issuer?: unknown; jwks_uri?: unknown } = body as {
      issuer?: unknown;
      jwks_uri?: unknown;
    };

    if (documentIssuer !== issuer) {
      throw new OAuthProviderError(`${url} names another issuer`);
    }

    if (typeof jwksUri !== 'string' || !this.#isHttpsUrl(jwksUri)) {
      throw new OAuthProviderError(`${url} has no https "jwks_uri"`);
    }

    return {
      issuer,
      jwksUri,
    };
  }
}
