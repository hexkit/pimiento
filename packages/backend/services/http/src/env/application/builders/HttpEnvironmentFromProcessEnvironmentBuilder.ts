import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type HttpEnvironment } from '../models/HttpEnvironment.js';
import { HttpEnvironmentInvalidError } from '../models/HttpEnvironmentInvalidError.js';
import { type HttpProcessEnvironment } from '../models/HttpProcessEnvironment.js';

const ALLOWED_ORIGINS_VARIABLE: string = 'PIMIENTO_HTTP_ALLOWED_ORIGINS';
const FORWARDING_SECRETS_VARIABLE: string = 'PIMIENTO_HTTP_FORWARDING_SECRETS';
const HOST_VARIABLE: string = 'PIMIENTO_HTTP_HOST';
const PORT_VARIABLE: string = 'PIMIENTO_HTTP_PORT';
const TRUST_PROXY_HOPS_VARIABLE: string = 'PIMIENTO_HTTP_TRUST_PROXY_HOPS';

const LIST_SEPARATOR: string = ',';
const DEFAULT_TRUST_PROXY_HOPS: number = 0;
const MIN_PORT: number = 1;
const MAX_PORT: number = 65_535;
const MIN_TRUST_PROXY_HOPS: number = 0;
const MAX_TRUST_PROXY_HOPS: number = 10;
const DECIMAL_INTEGER_PATTERN: RegExp = /^\d+$/;
const FORWARDING_SECRET_PATTERN: RegExp = /^[\x21-\x7E]{32,}$/;
const MAX_FORWARDING_SECRETS: number = 2;
const HTTPS_PROTOCOL: string = 'https:';
const HTTP_PROTOCOL: string = 'http:';
const LOCAL_HTTP_HOSTNAMES: ReadonlySet<string> = new Set([
  '127.0.0.1',
  'localhost',
]);

@injectable()
export class HttpEnvironmentFromProcessEnvironmentBuilder implements Builder<
  HttpEnvironment,
  [HttpProcessEnvironment]
> {
  public build(processEnvironment: HttpProcessEnvironment): HttpEnvironment {
    return {
      allowedOrigins: this.#buildAllowedOrigins(
        processEnvironment.PIMIENTO_HTTP_ALLOWED_ORIGINS ?? '',
      ),
      forwardingSecrets: this.#buildForwardingSecrets(
        processEnvironment.PIMIENTO_HTTP_FORWARDING_SECRETS ?? '',
      ),
      host: this.#buildHost(processEnvironment.PIMIENTO_HTTP_HOST ?? ''),
      port: this.#buildIntegerInRange(
        PORT_VARIABLE,
        processEnvironment.PIMIENTO_HTTP_PORT,
        MIN_PORT,
        MAX_PORT,
      ),
      trustProxyHops:
        processEnvironment.PIMIENTO_HTTP_TRUST_PROXY_HOPS === undefined ||
        processEnvironment.PIMIENTO_HTTP_TRUST_PROXY_HOPS.trim() === ''
          ? DEFAULT_TRUST_PROXY_HOPS
          : this.#buildIntegerInRange(
              TRUST_PROXY_HOPS_VARIABLE,
              processEnvironment.PIMIENTO_HTTP_TRUST_PROXY_HOPS,
              MIN_TRUST_PROXY_HOPS,
              MAX_TRUST_PROXY_HOPS,
            ),
    };
  }

  #buildAllowedOrigins(value: string): string[] {
    return value
      .split(LIST_SEPARATOR)
      .map((entry: string): string => entry.trim())
      .filter((entry: string): boolean => entry !== '')
      .map((entry: string, index: number): string =>
        this.#buildAllowedOrigin(entry, index + 1),
      );
  }

  #buildAllowedOrigin(entry: string, position: number): string {
    if (!URL.canParse(entry)) {
      throw this.#buildAllowedOriginError(position, 'it is not a URL');
    }

    const url: URL = new URL(entry);

    if (!this.#isAllowedOriginProtocol(url)) {
      throw this.#buildAllowedOriginError(
        position,
        'it is not https, or http on localhost or 127.0.0.1',
      );
    }

    if (url.origin !== entry) {
      throw this.#buildAllowedOriginError(
        position,
        'it is not a bare origin without path, query, fragment, user, or password',
      );
    }

    return url.origin;
  }

  #buildAllowedOriginError(
    position: number,
    reason: string,
  ): HttpEnvironmentInvalidError {
    return new HttpEnvironmentInvalidError(
      `${ALLOWED_ORIGINS_VARIABLE} entry ${position.toString()} is invalid: ${reason}`,
    );
  }

  #buildForwardingSecrets(value: string): string[] {
    const forwardingSecrets: string[] = value
      .split(LIST_SEPARATOR)
      .map((entry: string): string => entry.trim())
      .filter((entry: string): boolean => entry !== '');

    if (forwardingSecrets.length > MAX_FORWARDING_SECRETS) {
      throw new HttpEnvironmentInvalidError(
        `${FORWARDING_SECRETS_VARIABLE} is invalid: expected at most ${MAX_FORWARDING_SECRETS.toString()} secrets`,
      );
    }

    forwardingSecrets.forEach((entry: string, index: number): void => {
      if (!FORWARDING_SECRET_PATTERN.test(entry)) {
        throw new HttpEnvironmentInvalidError(
          `${FORWARDING_SECRETS_VARIABLE} entry ${(index + 1).toString()} is invalid: expected at least 32 visible ASCII characters other than a comma`,
        );
      }
    });

    return forwardingSecrets;
  }

  #buildHost(value: string): string {
    const host: string = value.trim();

    if (host === '') {
      throw new HttpEnvironmentInvalidError(`${HOST_VARIABLE} is required`);
    }

    return host;
  }

  #buildIntegerInRange(
    variable: string,
    value: string | undefined,
    min: number,
    max: number,
  ): number {
    const trimmedValue: string = value?.trim() ?? '';
    const integer: number = Number(trimmedValue);

    if (
      !DECIMAL_INTEGER_PATTERN.test(trimmedValue) ||
      integer < min ||
      integer > max
    ) {
      throw new HttpEnvironmentInvalidError(
        `${variable} is invalid: expected an integer from ${min.toString()} through ${max.toString()}`,
      );
    }

    return integer;
  }

  #isAllowedOriginProtocol(url: URL): boolean {
    return (
      url.protocol === HTTPS_PROTOCOL ||
      (url.protocol === HTTP_PROTOCOL && LOCAL_HTTP_HOSTNAMES.has(url.hostname))
    );
  }
}
