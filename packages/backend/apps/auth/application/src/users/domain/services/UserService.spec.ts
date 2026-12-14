import { beforeAll, describe, expect, it } from 'vitest';

import { UserRole } from '../models/UserRole.js';
import { UserService } from './UserService.js';

describe(UserService, () => {
  let userService: UserService;

  beforeAll(() => {
    userService = new UserService();
  });

  describe('.normalizeId', () => {
    describe('having an uppercase id', () => {
      let idFixture: string;

      beforeAll(() => {
        idFixture = 'A0EEBC99-9C0B-4EF8-BB6D-6BB9BD380A11';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.normalizeId(idFixture);
        });

        it('should return the lowercase id', () => {
          expect(result).toBe('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
        });
      });
    });
  });

  describe('.normalizeEmail', () => {
    describe('having an email with uppercase letters', () => {
      let emailFixture: string;

      beforeAll(() => {
        emailFixture = 'JSmith@Example.com';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.normalizeEmail(emailFixture);
        });

        it('should return the lowercase email', () => {
          expect(result).toBe('jsmith@example.com');
        });
      });
    });

    describe('having an email with surrounding spaces', () => {
      let emailFixture: string;

      beforeAll(() => {
        emailFixture = '  JSmith@Example.com \t';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.normalizeEmail(emailFixture);
        });

        it('should return the trimmed lowercase email', () => {
          expect(result).toBe('jsmith@example.com');
        });
      });
    });
  });

  describe('.isValidEmail', () => {
    describe.each<[string, string, boolean]>([
      ['a plain email', 'jsmith@example.com', true],
      ['a quoted local part with a space', '"j smith"@example.com', true],
      ['an internationalized email', 'añá@jõgeva.ee', true],
      [
        'an email of 254 octets',
        `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(57)}.com`,
        true,
      ],
      ['an empty email', '', false],
      ['an email with no "@"', 'jsmith.example.com', false],
      ['an email with two "@"', 'jsmith@foo@example.com', false],
      ['two dots in a row', 'j..smith@example.com', false],
      ['a domain with no dot', 'jsmith@localhost', false],
      ['an IPv4 address literal', 'jsmith@[192.0.2.1]', false],
      ['an IPv6 address literal', 'jsmith@[IPv6:2001:db8::1]', false],
      [
        'a quoted local part the mail cannot carry',
        '"j<smith>"@example.com',
        false,
      ],
      ['an email with U+0000', 'jsmith\u0000@example.com', false],
      [
        'an email of 255 code points',
        `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(58)}.com`,
        false,
      ],
    ])('having %s', (_: string, emailFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidEmail(emailFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('.normalizePassword', () => {
    describe('having a password with "e" followed by U+0301', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = 'café';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.normalizePassword(passwordFixture);
        });

        it('should return the password with U+00E9', () => {
          expect(result).toBe('café');
        });
      });
    });

    describe('having a password with the "ﬁ" ligature', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = 'ﬁne-password';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.normalizePassword(passwordFixture);
        });

        it('should return the password with "fi"', () => {
          expect(result).toBe('fine-password');
        });
      });
    });

    describe('having a password with leading and trailing spaces', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = '  password  ';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.normalizePassword(passwordFixture);
        });

        it('should keep the spaces', () => {
          expect(result).toBe('  password  ');
        });
      });
    });
  });

  describe('.isValidPassword', () => {
    describe('having a password of 8 code points', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = 'a'.repeat(8);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidPassword(passwordFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a password of 128 code points', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = 'a'.repeat(128);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidPassword(passwordFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a password of 100 astral code points', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = '😀'.repeat(100);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidPassword(passwordFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a password of 7 code points', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = 'a'.repeat(7);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidPassword(passwordFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a password of 0 code points', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = '';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidPassword(passwordFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a password of 129 code points', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = 'a'.repeat(129);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidPassword(passwordFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a password of 8 code points with an unpaired surrogate', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = 'abcdefg\uD800';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidPassword(passwordFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('.isWellFormedPassword', () => {
    describe('having a password of surrogate pairs', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = '😀'.repeat(4);
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isWellFormedPassword(passwordFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a password ending in an unpaired high surrogate', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = 'abcdefg\uD800';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isWellFormedPassword(passwordFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a password starting with an unpaired low surrogate', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = '\uDC00abcdefgh';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isWellFormedPassword(passwordFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('.isValidId', () => {
    describe('having a v4 UUID', () => {
      let idFixture: string;

      beforeAll(() => {
        idFixture = '20000000-0000-4000-8000-000000000001';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidId(idFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having an uppercase UUID', () => {
      let idFixture: string;

      beforeAll(() => {
        idFixture = '6A920DEA-CCE7-4360-AB93-1DFE2B7477A2';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidId(idFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having an empty id', () => {
      let idFixture: string;

      beforeAll(() => {
        idFixture = '';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidId(idFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an id that is not a UUID', () => {
      let idFixture: string;

      beforeAll(() => {
        idFixture = 'not-a-uuid';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidId(idFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a UUID without hyphens', () => {
      let idFixture: string;

      beforeAll(() => {
        idFixture = '6a920deacce74360ab931dfe2b7477a2';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidId(idFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('.isValidRoles', () => {
    describe('having roles with "member"', () => {
      let rolesFixture: string[];

      beforeAll(() => {
        rolesFixture = [UserRole.member];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidRoles(rolesFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having roles with "admin" and "member"', () => {
      let rolesFixture: string[];

      beforeAll(() => {
        rolesFixture = [UserRole.admin, UserRole.member];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidRoles(rolesFixture);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having no roles', () => {
      let rolesFixture: string[];

      beforeAll(() => {
        rolesFixture = [];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidRoles(rolesFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having roles with "owner"', () => {
      let rolesFixture: string[];

      beforeAll(() => {
        rolesFixture = ['owner'];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidRoles(rolesFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having roles with "member" twice', () => {
      let rolesFixture: string[];

      beforeAll(() => {
        rolesFixture = [UserRole.member, UserRole.member];
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidRoles(rolesFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a sparse array with a hole and "member"', () => {
      let rolesFixture: string[];

      beforeAll(() => {
        rolesFixture = new Array<string>(2);
        rolesFixture[1] = UserRole.member;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userService.isValidRoles(rolesFixture);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });
});
