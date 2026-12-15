import { beforeAll, describe, expect, it } from 'vitest';

import { SelfServiceAttemptAction } from '../models/SelfServiceAttemptAction.js';
import { type SelfServiceAttemptLimit } from '../models/SelfServiceAttemptLimit.js';
import { SelfServiceAttemptService } from './SelfServiceAttemptService.js';

describe(SelfServiceAttemptService, () => {
  let selfServiceAttemptService: SelfServiceAttemptService;

  beforeAll(() => {
    selfServiceAttemptService = new SelfServiceAttemptService();
  });

  describe('.countedValue', () => {
    describe('having an email for emailVerificationRequestByEmail', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.emailVerificationRequestByEmail,
            ' JSmith@Example.com ',
          );
        });

        it('should return jsmith@example.com', () => {
          expect(result).toBe('jsmith@example.com');
        });
      });
    });

    describe('having an email for passwordResetRequestByEmail', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.passwordResetRequestByEmail,
            ' JSmith@Example.com ',
          );
        });

        it('should return jsmith@example.com', () => {
          expect(result).toBe('jsmith@example.com');
        });
      });
    });

    describe('having an IPv4-mapped address for emailVerificationByClientAddress', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.emailVerificationByClientAddress,
            '::ffff:203.0.113.7',
          );
        });

        it('should return the IPv4 address', () => {
          expect(result).toBe('203.0.113.7');
        });
      });
    });

    describe('having an email in mixed case with surrounding spaces', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.passwordSignInByEmail,
            ' JSmith@Example.com ',
          );
        });

        it('should return jsmith@example.com', () => {
          expect(result).toBe('jsmith@example.com');
        });
      });
    });

    describe('having an IPv4 address', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.signInByClientAddress,
            '203.0.113.7',
          );
        });

        it('should return 203.0.113.7', () => {
          expect(result).toBe('203.0.113.7');
        });
      });
    });

    describe('having an IPv4-mapped IPv6 address', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.signInByClientAddress,
            '::ffff:203.0.113.7',
          );
        });

        it('should return 203.0.113.7', () => {
          expect(result).toBe('203.0.113.7');
        });
      });
    });

    describe('having an IPv4-mapped IPv6 address in hexadecimal groups', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.signUpByClientAddress,
            '::FFFF:cb00:7107',
          );
        });

        it('should return 203.0.113.7', () => {
          expect(result).toBe('203.0.113.7');
        });
      });
    });

    describe('having a compressed IPv6 address', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.signInByClientAddress,
            '2001:db8::1',
          );
        });

        it('should return 2001:db8:0:0', () => {
          expect(result).toBe('2001:db8:0:0');
        });
      });
    });

    describe('having another IPv6 address of the same /64', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.signInByClientAddress,
            '2001:0db8:0000:0000:ffff:0000:0000:0002',
          );
        });

        it('should return 2001:db8:0:0', () => {
          expect(result).toBe('2001:db8:0:0');
        });
      });
    });

    describe('having an IPv6 address with a zone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.signUpByClientAddress,
            'fe80::1%eth0',
          );
        });

        it('should return fe80:0:0:0', () => {
          expect(result).toBe('fe80:0:0:0');
        });
      });
    });

    describe('having a value that is not an address', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.countedValue(
            SelfServiceAttemptAction.signUpByClientAddress,
            'unknown',
          );
        });

        it('should return unknown', () => {
          expect(result).toBe('unknown');
        });
      });
    });
  });

  describe('.limitOf', () => {
    describe.each<[SelfServiceAttemptAction, SelfServiceAttemptLimit]>([
      [
        SelfServiceAttemptAction.emailVerificationByClientAddress,
        { limit: 30, windowMs: 3_600_000 },
      ],
      [
        SelfServiceAttemptAction.emailVerificationRequestByClientAddress,
        { limit: 10, windowMs: 3_600_000 },
      ],
      [
        SelfServiceAttemptAction.emailVerificationRequestByEmail,
        { limit: 3, windowMs: 3_600_000 },
      ],
      [
        SelfServiceAttemptAction.passwordResetByClientAddress,
        { limit: 30, windowMs: 3_600_000 },
      ],
      [
        SelfServiceAttemptAction.passwordResetRequestByClientAddress,
        { limit: 10, windowMs: 3_600_000 },
      ],
      [
        SelfServiceAttemptAction.passwordResetRequestByEmail,
        { limit: 3, windowMs: 3_600_000 },
      ],
    ])(
      'having SelfServiceAttemptAction.%s',
      (
        actionFixture: SelfServiceAttemptAction,
        expected: SelfServiceAttemptLimit,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = selfServiceAttemptService.limitOf(actionFixture);
          });

          it('should return its limit per hour', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('having SelfServiceAttemptAction.passwordSignInByEmail', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.limitOf(
            SelfServiceAttemptAction.passwordSignInByEmail,
          );
        });

        it('should return 10 per 15 minutes', () => {
          const expected: SelfServiceAttemptLimit = {
            limit: 10,
            windowMs: 900_000,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having SelfServiceAttemptAction.signInByClientAddress', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.limitOf(
            SelfServiceAttemptAction.signInByClientAddress,
          );
        });

        it('should return 50 per 15 minutes', () => {
          const expected: SelfServiceAttemptLimit = {
            limit: 50,
            windowMs: 900_000,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having SelfServiceAttemptAction.signUpByClientAddress', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = selfServiceAttemptService.limitOf(
            SelfServiceAttemptAction.signUpByClientAddress,
          );
        });

        it('should return 10 per hour', () => {
          const expected: SelfServiceAttemptLimit = {
            limit: 10,
            windowMs: 3_600_000,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });
  });
});
