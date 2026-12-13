const AUTHORIZATION_SERVER_METADATA_PATH: string =
  '/.well-known/oauth-authorization-server';
const OPENID_CONFIGURATION_PATH: string = '/.well-known/openid-configuration';
const MAXIMUM_SUBJECT_LENGTH: number = 255;
const MINIMUM_NON_NULL_ASCII_CODE_POINT: number = 0x01;
const MAXIMUM_ASCII_CODE_POINT: number = 0x7f;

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
    return (
      subject.length >= 1 &&
      subject.length <= MAXIMUM_SUBJECT_LENGTH &&
      Array.from(subject).every((character: string): boolean =>
        this.#isNonNullAscii(character),
      )
    );
  }

  public openIdConfigurationUrl(issuer: string): string {
    return `${this.#removeTrailingSlash(issuer)}${OPENID_CONFIGURATION_PATH}`;
  }

  #isNonNullAscii(character: string): boolean {
    const codePoint: number = character.codePointAt(0) ?? 0;

    return (
      codePoint >= MINIMUM_NON_NULL_ASCII_CODE_POINT &&
      codePoint <= MAXIMUM_ASCII_CODE_POINT
    );
  }

  #removeTrailingSlash(value: string): string {
    return value.endsWith('/') ? value.slice(0, -1) : value;
  }
}
