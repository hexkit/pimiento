import { UserRole } from '../models/UserRole.js';

const EMAIL_PATTERN: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LONE_SURROGATE_PATTERN: RegExp = /\p{Cs}/u;
const MAXIMUM_EMAIL_CODE_POINTS: number = 254;
const MAXIMUM_PASSWORD_CODE_POINTS: number = 128;
const MINIMUM_PASSWORD_CODE_POINTS: number = 8;
const NULL_CHARACTER: string = '\u0000';
const UUID_PATTERN: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  public isValidId(id: string): boolean {
    return UUID_PATTERN.test(id);
  }

  public isValidPassword(normalizedPassword: string): boolean {
    const codePoints: number = this.#countCodePoints(normalizedPassword);

    return (
      this.isWellFormedPassword(normalizedPassword) &&
      codePoints >= MINIMUM_PASSWORD_CODE_POINTS &&
      codePoints <= MAXIMUM_PASSWORD_CODE_POINTS
    );
  }

  public isValidRoles(roles: readonly string[]): roles is readonly UserRole[] {
    const rolesWithHolesAsUndefined: (string | undefined)[] = Array.from(roles);

    return (
      rolesWithHolesAsUndefined.length > 0 &&
      rolesWithHolesAsUndefined.every(
        (role: string | undefined): boolean =>
          role !== undefined && this.#roles.has(role),
      ) &&
      new Set(rolesWithHolesAsUndefined).size ===
        rolesWithHolesAsUndefined.length
    );
  }

  public isWellFormedPassword(password: string): boolean {
    return !LONE_SURROGATE_PATTERN.test(password);
  }

  public normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  public normalizeId(id: string): string {
    return id.toLowerCase();
  }

  public normalizePassword(password: string): string {
    return password.normalize('NFKC');
  }

  #countCodePoints(value: string): number {
    return Array.from(value).length;
  }
}
