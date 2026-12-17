import { beforeAll, describe, expect, it } from 'vitest';

import { SelfServiceAttemptAction } from '../models/SelfServiceAttemptAction.js';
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

  describe('.windowMsOf', () => {
    describe.each<[SelfServiceAttemptAction, number]>([
      [SelfServiceAttemptAction.emailVerificationByClientAddress, 3_600_000],
      [
        SelfServiceAttemptAction.emailVerificationRequestByClientAddress,
        3_600_000,
      ],
      [SelfServiceAttemptAction.emailVerificationRequestByEmail, 3_600_000],
      [SelfServiceAttemptAction.passwordResetByClientAddress, 3_600_000],
      [SelfServiceAttemptAction.passwordResetRequestByClientAddress, 3_600_000],
      [SelfServiceAttemptAction.passwordResetRequestByEmail, 3_600_000],
      [SelfServiceAttemptAction.passwordSignInByEmail, 900_000],
      [SelfServiceAttemptAction.signInByClientAddress, 900_000],
      [SelfServiceAttemptAction.signUpByClientAddress, 3_600_000],
    ])(
      'having SelfServiceAttemptAction.%s',
      (actionFixture: SelfServiceAttemptAction, expected: number) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = selfServiceAttemptService.windowMsOf(actionFixture);
          });

          it('should return its window in milliseconds', () => {
            expect(result).toBe(expected);
          });
        });
      },
    );
  });
});
