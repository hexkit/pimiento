const AUTHORIZATION_SERVER_METADATA_PATH: string =
  '/.well-known/oauth-authorization-server';
const OPENID_CONFIGURATION_PATH: string = '/.well-known/openid-configuration';
const MAXIMUM_SUBJECT_LENGTH: number = 255;
const MAXIMUM_SUBJECT_CODE_POINT: number = 0x7f;

export class OAuthIssuerService {
  public authorizationServerMetadataUrl(issuer: string): string {
    const url: URL = new URL(issuer);
    const path: string = this.#removeTrailingSlash(url.pathname);

    return `${url.origin}${AUTHORIZATION_SERVER_METADATA_PATH}${path}`;
  }

  public isValidIssuer(issuer: string): boolean {
    if (issuer.includes('?') || issuer.includes('#')) {
      return false;
    }

    let url: URL;

    try {
      url = new URL(issuer);
    } catch {
      return false;
    }

    return (
      url.protocol === 'https:' &&
      url.hostname !== '' &&
      url.username === '' &&
      url.password === '' &&
      url.search === '' &&
      url.hash === ''
    );
  }

  public isValidSubject(subject: string): boolean {
    if (subject.length < 1 || subject.length > MAXIMUM_SUBJECT_LENGTH) {
      return false;
    }

    // ASCII without U+0000, which PostgreSQL text cannot store.
    for (let index: number = 0; index < subject.length; index += 1) {
      const codePoint: number = subject.charCodeAt(index);

      if (codePoint === 0 || codePoint > MAXIMUM_SUBJECT_CODE_POINT) {
        return false;
      }
    }

    return true;
  }

  public openIdConfigurationUrl(issuer: string): string {
    return `${this.#removeTrailingSlash(issuer)}${OPENID_CONFIGURATION_PATH}`;
  }

  #removeTrailingSlash(value: string): string {
    return value.endsWith('/') ? value.slice(0, -1) : value;
  }
}
