import { UserRole } from '../models/UserRole.js';

const EMAIL_PATTERN: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAXIMUM_EMAIL_CODE_POINTS: number = 254;
const MAXIMUM_PASSWORD_CODE_POINTS: number = 128;
const MINIMUM_PASSWORD_CODE_POINTS: number = 8;
const NULL_CHARACTER: string = '\u0000';

export class UserService {
  readonly #roles: ReadonlySet<string> = new Set<string>(
    Object.values(UserRole),
  );

  public isValidEmail(normalizedEmail: string): boolean {
    const codePoints: number = this.#countCodePoints(normalizedEmail);

    return (
      codePoints >= 1 &&
      codePoints <= MAXIMUM_EMAIL_CODE_POINTS &&
      !normalizedEmail.includes(NULL_CHARACTER) &&
      EMAIL_PATTERN.test(normalizedEmail)
    );
  }

  public isValidPassword(normalizedPassword: string): boolean {
    const codePoints: number = this.#countCodePoints(normalizedPassword);

    return (
      codePoints >= MINIMUM_PASSWORD_CODE_POINTS &&
      codePoints <= MAXIMUM_PASSWORD_CODE_POINTS
    );
  }

  public isValidRoles(roles: readonly string[]): roles is readonly UserRole[] {
    return (
      roles.length > 0 &&
      roles.every((role: string): boolean => this.#roles.has(role)) &&
      new Set(roles).size === roles.length
    );
  }

  public normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  public normalizePassword(password: string): string {
    return password.normalize('NFKC');
  }

  #countCodePoints(value: string): number {
    let codePoints: number = 0;

    // A string iterates by code point, so a surrogate pair counts once.
    for (const _codePoint of value) {
      codePoints += 1;
    }

    return codePoints;
  }
}
