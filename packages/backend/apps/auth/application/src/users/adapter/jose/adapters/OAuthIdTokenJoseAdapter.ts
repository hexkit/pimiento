import 'reflect-metadata';

import { inject, injectable } from 'inversify';
import {
  createLocalJWKSet,
  decodeJwt,
  errors,
  type JSONWebKeySet,
  type JWTPayload,
  jwtVerify,
} from 'jose';

import { type OAuthIssuerConfiguration } from '../../../../env/application/models/OAuthIssuerConfiguration.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { type OAuthIdTokenClaims } from '../../../application/models/OAuthIdTokenClaims.js';
import { OAuthKeySetRefreshStoreUnavailableError } from '../../../application/models/OAuthKeySetRefreshStoreUnavailableError.js';
import { OAuthProviderError } from '../../../application/models/OAuthProviderError.js';
import { type OAuthIdTokenOutputPort } from '../../../application/ports/OAuthIdTokenOutputPort.js';
import { OAuthIssuerService } from '../../../domain/services/OAuthIssuerService.js';
import { OAuthProviderHttpClient } from '../../http/services/OAuthProviderHttpClient.js';
import { type OAuthProviderKeySet } from '../../oauth/models/OAuthProviderKeySet.js';
import { type OAuthProviderMetadata } from '../../oauth/models/OAuthProviderMetadata.js';
import { OAuthProviderRedisCache } from '../../redis/services/OAuthProviderRedisCache.js';

const ALGORITHMS: string[] = [
  'RS256',
  'RS384',
  'RS512',
  'PS256',
  'PS384',
  'PS512',
  'ES256',
  'ES384',
  'ES512',
  'EdDSA',
];
const CLOCK_TOLERANCE_SECONDS: number = 60;
const KEY_SET_MAXIMUM_AGE_MS: number = 3_600_000;
const KEY_SET_REFETCH_INTERVAL_MS: number = 30_000;
const ID_TOKEN_REQUIRED_CLAIMS: string[] = ['exp', 'iat'];

@injectable()
export class OAuthIdTokenJoseAdapter implements OAuthIdTokenOutputPort {
  readonly #fetchedKeySetsNotYetCached: Map<string, OAuthProviderKeySet> =
    new Map();
  readonly #keySetRefreshClaims: Map<string, Promise<boolean>> = new Map();
  readonly #keySetRefreshes: Map<string, Promise<OAuthProviderKeySet>> =
    new Map();
  readonly #oauthIssuerService: OAuthIssuerService = new OAuthIssuerService();
  readonly #environmentService: EnvironmentService;
  readonly #oauthProviderHttpClient: OAuthProviderHttpClient;
  readonly #oauthProviderRedisCache: OAuthProviderRedisCache;

  constructor(
    @inject(EnvironmentService)
    environmentService: EnvironmentService,
    @inject(OAuthProviderHttpClient)
    oauthProviderHttpClient: OAuthProviderHttpClient,
    @inject(OAuthProviderRedisCache)
    oauthProviderRedisCache: OAuthProviderRedisCache,
  ) {
    this.#environmentService = environmentService;
    this.#oauthProviderHttpClient = oauthProviderHttpClient;
    this.#oauthProviderRedisCache = oauthProviderRedisCache;
  }

  public async verify(idToken: string): Promise<OAuthIdTokenClaims> {
    try {
      return await this.#verify(idToken);
    } catch (error: unknown) {
      if (
        OAuthProviderError.is(error) ||
        OAuthKeySetRefreshStoreUnavailableError.is(error)
      ) {
        throw error;
      }

      throw new OAuthProviderError('ID token is invalid', error);
    }
  }

  #assertAuthorizedParty(payload: JWTPayload, clientId: string): void {
    const { azp }: { azp?: unknown } = payload as { azp?: unknown };

    if (
      Array.isArray(payload.aud) &&
      payload.aud.length > 1 &&
      azp === undefined
    ) {
      throw new OAuthProviderError('ID token has several audiences and no azp');
    }

    if (azp !== undefined && azp !== clientId) {
      throw new OAuthProviderError('ID token azp is another client');
    }
  }

  #findIssuerConfiguration(issuer: unknown): OAuthIssuerConfiguration {
    if (
      typeof issuer !== 'string' ||
      !this.#oauthIssuerService.isValidIssuer(issuer)
    ) {
      throw new OAuthProviderError('ID token issuer is invalid');
    }

    const configuration: OAuthIssuerConfiguration | undefined =
      this.#environmentService
        .get()
        .oauthIssuers.find(
          (candidate: OAuthIssuerConfiguration): boolean =>
            candidate.issuer === issuer,
        );

    if (configuration === undefined) {
      throw new OAuthProviderError('ID token issuer is not configured');
    }

    return configuration;
  }

  async #getKeySet(jwksUri: string): Promise<OAuthProviderKeySet> {
    const cachedKeySet: OAuthProviderKeySet | undefined =
      await this.#oauthProviderRedisCache.getKeySet(jwksUri);
    const fetchedKeySet: OAuthProviderKeySet | undefined =
      this.#fetchedKeySetsNotYetCached.get(jwksUri);

    if (
      fetchedKeySet !== undefined &&
      this.#isFreshAndNewer(fetchedKeySet, cachedKeySet)
    ) {
      return fetchedKeySet;
    }

    this.#fetchedKeySetsNotYetCached.delete(jwksUri);

    return cachedKeySet ?? this.#joinOrStartKeySetRefresh(jwksUri);
  }

  async #getMetadata(issuer: string): Promise<OAuthProviderMetadata> {
    const cachedMetadata: OAuthProviderMetadata | undefined =
      await this.#oauthProviderRedisCache.getMetadata(issuer);

    if (cachedMetadata !== undefined) {
      return cachedMetadata;
    }

    const metadata: OAuthProviderMetadata =
      await this.#oauthProviderHttpClient.fetchMetadata(issuer);

    await this.#oauthProviderRedisCache.setMetadata(issuer, metadata);

    return metadata;
  }

  async #fetchAndStoreKeySet(jwksUri: string): Promise<OAuthProviderKeySet> {
    const keySet: OAuthProviderKeySet =
      await this.#oauthProviderHttpClient.fetchKeySet(jwksUri);

    this.#fetchedKeySetsNotYetCached.set(jwksUri, keySet);

    await this.#oauthProviderRedisCache.setKeySet(jwksUri, keySet);

    return keySet;
  }

  #isFreshAndNewer(
    keySet: OAuthProviderKeySet,
    otherKeySet: OAuthProviderKeySet | undefined,
  ): boolean {
    return (
      Date.now() - keySet.fetchedAt < KEY_SET_MAXIMUM_AGE_MS &&
      (otherKeySet === undefined || keySet.fetchedAt > otherKeySet.fetchedAt)
    );
  }

  async #joinOrStartKeySetRefreshClaim(jwksUri: string): Promise<boolean> {
    const inFlightClaim: Promise<boolean> | undefined =
      this.#keySetRefreshClaims.get(jwksUri);

    if (inFlightClaim !== undefined) {
      return inFlightClaim;
    }

    const claim: Promise<boolean> = this.#oauthProviderRedisCache
      .claimKeySetRefresh(jwksUri)
      .finally((): void => {
        this.#keySetRefreshClaims.delete(jwksUri);
      });

    this.#keySetRefreshClaims.set(jwksUri, claim);

    return claim;
  }

  async #joinOrStartKeySetRefresh(
    jwksUri: string,
  ): Promise<OAuthProviderKeySet> {
    const inFlightRefresh: Promise<OAuthProviderKeySet> | undefined =
      this.#keySetRefreshes.get(jwksUri);

    if (inFlightRefresh !== undefined) {
      return inFlightRefresh;
    }

    const refresh: Promise<OAuthProviderKeySet> = this.#fetchAndStoreKeySet(
      jwksUri,
    ).finally((): void => {
      this.#keySetRefreshes.delete(jwksUri);
    });

    this.#keySetRefreshes.set(jwksUri, refresh);

    return refresh;
  }

  async #mayRefreshKeySet(
    jwksUri: string,
    keySet: OAuthProviderKeySet,
  ): Promise<boolean> {
    if (this.#keySetRefreshes.has(jwksUri)) {
      return true;
    }

    if (Date.now() - keySet.fetchedAt < KEY_SET_REFETCH_INTERVAL_MS) {
      return false;
    }

    return this.#joinOrStartKeySetRefreshClaim(jwksUri);
  }

  async #verify(idToken: string): Promise<OAuthIdTokenClaims> {
    const configuration: OAuthIssuerConfiguration =
      this.#findIssuerConfiguration(decodeJwt(idToken).iss);
    const metadata: OAuthProviderMetadata = await this.#getMetadata(
      configuration.issuer,
    );

    let keySet: OAuthProviderKeySet = await this.#getKeySet(metadata.jwksUri);
    let payload: JWTPayload;

    try {
      payload = await this.#verifySignature(idToken, keySet, configuration);
    } catch (error: unknown) {
      if (
        !(error instanceof errors.JWKSNoMatchingKey) ||
        !(await this.#mayRefreshKeySet(metadata.jwksUri, keySet))
      ) {
        throw error;
      }

      keySet = await this.#joinOrStartKeySetRefresh(metadata.jwksUri);
      payload = await this.#verifySignature(idToken, keySet, configuration);
    }

    this.#assertAuthorizedParty(payload, configuration.clientId);

    if (
      typeof payload.sub !== 'string' ||
      !this.#oauthIssuerService.isValidSubject(payload.sub)
    ) {
      throw new OAuthProviderError('ID token subject is invalid');
    }

    const {
      email,
      email_verified: emailVerified,
      exp: expiresAt,
      nonce,
    }: JWTPayload = payload;

    if (expiresAt === undefined) {
      throw new OAuthProviderError('ID token expiration time is missing');
    }

    return {
      email: typeof email === 'string' ? email : undefined,
      emailVerified: emailVerified === true,
      expiresAt,
      issuer: configuration.issuer,
      nonce: typeof nonce === 'string' ? nonce : undefined,
      subject: payload.sub,
    };
  }

  async #verifySignature(
    idToken: string,
    keySet: OAuthProviderKeySet,
    configuration: OAuthIssuerConfiguration,
  ): Promise<JWTPayload> {
    const { payload }: { payload: JWTPayload } = await jwtVerify(
      idToken,
      createLocalJWKSet({
        keys: keySet.keys,
      } as unknown as JSONWebKeySet),
      {
        algorithms: ALGORITHMS,
        audience: configuration.clientId,
        clockTolerance: CLOCK_TOLERANCE_SECONDS,
        issuer: configuration.issuer,
        requiredClaims: ID_TOKEN_REQUIRED_CLAIMS,
      },
    );

    return payload;
  }
}
