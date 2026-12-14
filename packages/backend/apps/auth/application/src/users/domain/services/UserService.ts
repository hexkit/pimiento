import { EmailAddressService } from '@pimiento/backend-email-address';

import { UserRole } from '../models/UserRole.js';

const ADDRESS_LITERAL_START: string = '[';
const ADDRESS_SEPARATOR: string = '@';
const DOMAIN_LABEL_SEPARATOR: string = '.';
const LONE_SURROGATE_PATTERN: RegExp = /\p{Cs}/u;
const MAXIMUM_PASSWORD_CODE_POINTS: number = 128;
const MINIMUM_PASSWORD_CODE_POINTS: number = 8;
const UUID_PATTERN: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class UserService {
  readonly #emailAddressService: EmailAddressService =
    new EmailAddressService();
  readonly #roles: ReadonlySet<string> = new Set<string>(
    Object.values(UserRole),
  );

  public isValidEmail(normalizedEmail: string): boolean {
    return (
      this.#emailAddressService.isValidAddress(normalizedEmail) &&
      this.#emailAddressService.isCarriableAddress(normalizedEmail) &&
      this.#isDomainNameWithDot(this.#domainOf(normalizedEmail))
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

  #domainOf(email: string): string {
    return email.slice(email.lastIndexOf(ADDRESS_SEPARATOR) + 1);
  }

  #isDomainNameWithDot(domain: string): boolean {
    return (
      !domain.startsWith(ADDRESS_LITERAL_START) &&
      domain.includes(DOMAIN_LABEL_SEPARATOR)
    );
  }
}
