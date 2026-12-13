import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { PasswordHasherNodeAdapter } from './PasswordHasherNodeAdapter.js';

const HASH_PATTERN: RegExp =
  /^scrypt\$16384\$8\$1\$[A-Za-z0-9_-]{22}\$[A-Za-z0-9_-]{86}$/;
const OTHER_PASSWORD: string = 'wrong horse battery staple';

const scryptState: { error: Error | undefined } = vitest.hoisted(() => ({
  error: undefined as Error | undefined,
}));

vitest.mock(import('node:crypto'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();

  function scrypt(...args: Parameters<(typeof actual)['scrypt']>): void {
    const error: Error | undefined = scryptState.error;

    if (error === undefined) {
      actual.scrypt(...args);

      return;
    }

    const callback: (error: Error | null, derivedKey: Buffer) => void = args[
      args.length - 1
    ] as (error: Error | null, derivedKey: Buffer) => void;

    callback(error, Buffer.alloc(0));
  }

  return {
    ...actual,
    scrypt: scrypt as (typeof actual)['scrypt'],
  };
});

describe(PasswordHasherNodeAdapter, () => {
  let passwordHasherNodeAdapter: PasswordHasherNodeAdapter;

  beforeAll(() => {
    passwordHasherNodeAdapter = new PasswordHasherNodeAdapter();
  });

  describe('.dummyHash', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = passwordHasherNodeAdapter.dummyHash();
      });

      it('should return a hash with the scrypt parameters', () => {
        expect(result).toMatch(HASH_PATTERN);
      });
    });
  });

  describe('.hash', () => {
    describe('having a password', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = UserFixtures.anyPassword;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await passwordHasherNodeAdapter.hash(passwordFixture);
        });

        it('should return a hash different from the password', () => {
          expect(result).not.toBe(passwordFixture);
        });

        it('should return a hash with the scrypt parameters', () => {
          expect(result).toMatch(HASH_PATTERN);
        });
      });

      describe('when called twice', () => {
        let firstResult: unknown;
        let secondResult: unknown;

        beforeAll(async () => {
          firstResult = await passwordHasherNodeAdapter.hash(passwordFixture);
          secondResult = await passwordHasherNodeAdapter.hash(passwordFixture);
        });

        it('should return different hashes', () => {
          expect(secondResult).not.toBe(firstResult);
        });
      });

      describe('when called, and scrypt fails', () => {
        let errorFixture: Error;

        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('scrypt failed');

          scryptState.error = errorFixture;

          try {
            await passwordHasherNodeAdapter.hash(passwordFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          scryptState.error = undefined;
        });

        it('should throw the scrypt error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });

  describe('.verify', () => {
    let passwordHashFixture: string;

    beforeAll(async () => {
      passwordHashFixture = await passwordHasherNodeAdapter.hash(
        UserFixtures.anyPassword,
      );
    });

    describe('having the hashed password and its hash', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = UserFixtures.anyPassword;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await passwordHasherNodeAdapter.verify(
            passwordFixture,
            passwordHashFixture,
          );
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having another password and the hash', () => {
      let passwordFixture: string;

      beforeAll(() => {
        passwordFixture = OTHER_PASSWORD;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await passwordHasherNodeAdapter.verify(
            passwordFixture,
            passwordHashFixture,
          );
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a malformed hash', () => {
      let malformedHashFixture: string;

      beforeAll(() => {
        malformedHashFixture = 'not-a-hash';
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await passwordHasherNodeAdapter.verify(
            UserFixtures.anyPassword,
            malformedHashFixture,
          );
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a hash with other scrypt parameters', () => {
      let otherParametersHashFixture: string;

      beforeAll(() => {
        otherParametersHashFixture = passwordHashFixture.replace(
          'scrypt$16384$',
          'scrypt$8192$',
        );
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await passwordHasherNodeAdapter.verify(
            UserFixtures.anyPassword,
            otherParametersHashFixture,
          );
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a hash with a key of the wrong length', () => {
      let shortKeyHashFixture: string;

      beforeAll(() => {
        const salt: string = Buffer.alloc(16).toString('base64url');
        const shortKey: string = Buffer.alloc(4).toString('base64url');

        shortKeyHashFixture = `scrypt$16384$8$1$${salt}$${shortKey}`;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await passwordHasherNodeAdapter.verify(
            UserFixtures.anyPassword,
            shortKeyHashFixture,
          );
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having another password and the dummy hash', () => {
      let dummyHashFixture: string;

      beforeAll(() => {
        dummyHashFixture = passwordHasherNodeAdapter.dummyHash();
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await passwordHasherNodeAdapter.verify(
            OTHER_PASSWORD,
            dummyHashFixture,
          );
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having the dummy hash', () => {
      let dummyHashFixture: string;

      beforeAll(() => {
        dummyHashFixture = passwordHasherNodeAdapter.dummyHash();
      });

      describe('when called, and scrypt fails', () => {
        let errorFixture: Error;

        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('scrypt failed');

          scryptState.error = errorFixture;

          try {
            await passwordHasherNodeAdapter.verify(
              UserFixtures.anyPassword,
              dummyHashFixture,
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          scryptState.error = undefined;
        });

        it('should throw the scrypt error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
});
