import 'reflect-metadata';

import { injectable } from 'inversify';

import { OAuthProviderError } from '../../../application/models/OAuthProviderError.js';
import { OAuthIssuerService } from '../../../domain/services/OAuthIssuerService.js';
import { isOAuthProviderKeys } from '../../oauth/calculations/isOAuthProviderKeys.js';
import { type OAuthProviderKeySet } from '../../oauth/models/OAuthProviderKeySet.js';
import { type OAuthProviderMetadata } from '../../oauth/models/OAuthProviderMetadata.js';

const HTTP_OK: number = 200;
const REQUEST_TIMEOUT_MS: number = 5000;

@injectable()
export class OAuthProviderHttpClient {
  readonly #oauthIssuerService: OAuthIssuerService = new OAuthIssuerService();

  public async fetchKeySet(jwksUri: string): Promise<OAuthProviderKeySet> {
    const response: Response = await this.#get(jwksUri);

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
    let response: Response = await this.#get(openIdConfigurationUrl);

    if (response.status !== HTTP_OK) {
      await response.body?.cancel();

      url = this.#oauthIssuerService.authorizationServerMetadataUrl(issuer);
      response = await this.#get(url);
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

  async #get(url: string): Promise<Response> {
    try {
      return await fetch(url, {
        headers: {
          accept: 'application/json',
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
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

    // Code-point equality, with no Unicode normalization (RFC 8414 section 4).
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
