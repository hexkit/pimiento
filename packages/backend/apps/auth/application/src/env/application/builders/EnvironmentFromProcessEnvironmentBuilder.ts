import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { OAuthIssuerService } from '../../../users/domain/services/OAuthIssuerService.js';
import { type Environment } from '../models/Environment.js';
import { EnvironmentInvalidError } from '../models/EnvironmentInvalidError.js';
import { type OAuthIssuerConfiguration } from '../models/OAuthIssuerConfiguration.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

const OAUTH_ISSUERS_VARIABLE: string = 'PIMIENTO_AUTH_OAUTH_ISSUERS';
const INVALID_EMAIL_VERIFICATION_URL_MESSAGE: string =
  'PIMIENTO_AUTH_EMAIL_VERIFICATION_URL is invalid: expected an https URL, or an http URL on localhost or 127.0.0.1, with no query, fragment, or credentials';
const INVALID_PASSWORD_RESET_URL_MESSAGE: string =
  'PIMIENTO_AUTH_PASSWORD_RESET_URL is invalid: expected an https URL, or an http URL on localhost or 127.0.0.1, with no query, fragment, or credentials';
const SECURE_PROTOCOL: string = 'https:';
const LOCAL_PROTOCOL: string = 'http:';
const LOCAL_HOSTNAMES: ReadonlySet<string> = new Set([
  '127.0.0.1',
  'localhost',
]);
const ENTRY_SEPARATOR: string = ',';
const ISSUER_CLIENT_ID_SEPARATOR: string = '|';

@injectable()
export class EnvironmentFromProcessEnvironmentBuilder implements Builder<
  Environment,
  [ProcessEnvironment]
> {
  readonly #oauthIssuerService: OAuthIssuerService = new OAuthIssuerService();

  public build(processEnvironment: ProcessEnvironment): Environment {
    return {
      databaseUrl: processEnvironment.PIMIENTO_AUTH_DATABASE_URL,
      emailVerificationUrl: this.#buildPageUrl(
        processEnvironment.PIMIENTO_AUTH_EMAIL_VERIFICATION_URL,
        INVALID_EMAIL_VERIFICATION_URL_MESSAGE,
      ),
      grpcHost: processEnvironment.PIMIENTO_AUTH_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_AUTH_GRPC_PORT,
      oauthIssuers: this.#buildOAuthIssuers(
        processEnvironment.PIMIENTO_AUTH_OAUTH_ISSUERS,
      ),
      passwordResetUrl: this.#buildPageUrl(
        processEnvironment.PIMIENTO_AUTH_PASSWORD_RESET_URL,
        INVALID_PASSWORD_RESET_URL_MESSAGE,
      ),
      redisUrl: processEnvironment.PIMIENTO_AUTH_REDIS_URL,
    };
  }

  #buildOAuthIssuer(
    entry: string,
    position: number,
    previousIssuers: ReadonlyMap<string, number>,
  ): OAuthIssuerConfiguration {
    const separatorIndex: number = entry.indexOf(ISSUER_CLIENT_ID_SEPARATOR);

    if (separatorIndex === -1) {
      throw this.#buildError(
        position,
        `expected "issuer${ISSUER_CLIENT_ID_SEPARATOR}clientId"`,
      );
    }

    const issuer: string = entry.slice(0, separatorIndex).trim();
    const clientId: string = entry.slice(separatorIndex + 1).trim();

    if (clientId === '') {
      throw this.#buildError(position, 'the client id is empty');
    }

    if (!this.#oauthIssuerService.isValidIssuer(issuer)) {
      throw this.#buildError(
        position,
        'the issuer is not an https URL with a host and without user, password, query, or fragment',
      );
    }

    const previousPosition: number | undefined = previousIssuers.get(issuer);

    if (previousPosition !== undefined) {
      throw this.#buildError(
        position,
        `the issuer repeats entry ${previousPosition.toString()}`,
      );
    }

    return {
      clientId,
      issuer,
    };
  }

  #buildOAuthIssuers(value: string): OAuthIssuerConfiguration[] {
    const configurations: OAuthIssuerConfiguration[] = [];
    const issuerPositions: Map<string, number> = new Map();

    value.split(ENTRY_SEPARATOR).forEach((rawEntry: string, index: number) => {
      const entry: string = rawEntry.trim();

      if (entry === '') {
        return;
      }

      const position: number = index + 1;
      const configuration: OAuthIssuerConfiguration = this.#buildOAuthIssuer(
        entry,
        position,
        issuerPositions,
      );

      issuerPositions.set(configuration.issuer, position);
      configurations.push(configuration);
    });

    return configurations;
  }

  #buildPageUrl(pageUrl: string | undefined, invalidMessage: string): string {
    if (pageUrl === undefined || !this.#isPageUrl(pageUrl)) {
      throw new EnvironmentInvalidError(invalidMessage);
    }

    return pageUrl;
  }

  #isAllowedProtocolAndHost(url: URL): boolean {
    return (
      url.protocol === SECURE_PROTOCOL ||
      (url.protocol === LOCAL_PROTOCOL && LOCAL_HOSTNAMES.has(url.hostname))
    );
  }

  #isPageUrl(value: string): boolean {
    if (!URL.canParse(value)) {
      return false;
    }

    const url: URL = new URL(value);

    return (
      this.#isAllowedProtocolAndHost(url) &&
      url.search === '' &&
      url.hash === '' &&
      url.username === '' &&
      url.password === ''
    );
  }

  #buildError(position: number, reason: string): EnvironmentInvalidError {
    return new EnvironmentInvalidError(
      `${OAUTH_ISSUERS_VARIABLE} entry ${position.toString()} is invalid: ${reason}`,
    );
  }
}
