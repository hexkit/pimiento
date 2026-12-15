import { beforeAll, describe, expect, it, vitest } from 'vitest';

import { EnvironmentFixtures } from '../../../env/application/fixtures/EnvironmentFixtures.js';
import { type EnvironmentService } from '../../../env/application/services/EnvironmentService.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { type AccountMailContent } from '../models/AccountMailContent.js';
import { PasswordResetMailBuilder } from './PasswordResetMailBuilder.js';

describe(PasswordResetMailBuilder, () => {
  describe('.build', () => {
    describe('having a reset page URL with a path', () => {
      let passwordResetMailBuilder: PasswordResetMailBuilder;

      beforeAll(() => {
        passwordResetMailBuilder = new PasswordResetMailBuilder({
          get: vitest.fn().mockReturnValue({
            ...EnvironmentFixtures.any,
            passwordResetUrl: 'https://app.pimiento.example/reset-password',
          }),
        } as unknown as EnvironmentService);
      });

      describe('when called', () => {
        let expectedLink: string;
        let result: AccountMailContent;

        beforeAll(() => {
          expectedLink = `https://app.pimiento.example/reset-password?token=${UserFixtures.anyPasswordResetToken}`;
          result = passwordResetMailBuilder.build(
            UserFixtures.anyPasswordResetToken,
          );
        });

        it('should return the subject "Reset your password"', () => {
          expect(result.subject).toBe('Reset your password');
        });

        it('should return a text body with the link, the 1-hour notice, and the unchanged password notice', () => {
          expect(result.text)
            .toBe(`Open the link below to choose a new password.

${expectedLink}

The link expires in 1 hour. If you did not ask to reset your password, ignore this email and your password stays unchanged.
`);
        });

        it('should return an HTML body with the link in an anchor, the 1-hour notice, and the unchanged password notice', () => {
          expect(result.html)
            .toBe(`<p>Open the link below to choose a new password.</p>
<p><a href="${expectedLink}">${expectedLink}</a></p>
<p>The link expires in 1 hour. If you did not ask to reset your password, ignore this email and your password stays unchanged.</p>
`);
        });
      });
    });

    describe('having a reset page URL whose path contains "&"', () => {
      let passwordResetMailBuilder: PasswordResetMailBuilder;

      beforeAll(() => {
        passwordResetMailBuilder = new PasswordResetMailBuilder({
          get: vitest.fn().mockReturnValue({
            ...EnvironmentFixtures.any,
            passwordResetUrl: 'https://app.pimiento.example/a&b/reset',
          }),
        } as unknown as EnvironmentService);
      });

      describe('when called', () => {
        let result: AccountMailContent;

        beforeAll(() => {
          result = passwordResetMailBuilder.build(
            UserFixtures.anyPasswordResetToken,
          );
        });

        it('should keep "&" in the text body', () => {
          expect(result.text).toContain(
            `https://app.pimiento.example/a&b/reset?token=${UserFixtures.anyPasswordResetToken}`,
          );
        });

        it('should escape "&" in the HTML body', () => {
          expect(result.html).toContain(
            `<a href="https://app.pimiento.example/a&amp;b/reset?token=${UserFixtures.anyPasswordResetToken}">`,
          );
        });
      });
    });
  });
});
