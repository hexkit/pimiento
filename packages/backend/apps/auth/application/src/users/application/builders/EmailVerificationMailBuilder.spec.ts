import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import { EnvironmentFixtures } from '../../../env/application/fixtures/EnvironmentFixtures.js';
import { type EnvironmentService } from '../../../env/application/services/EnvironmentService.js';
import { UserFixtures } from '../fixtures/UserFixtures.js';
import { type EmailVerificationMailContent } from '../models/EmailVerificationMailContent.js';
import { EmailVerificationMailBuilder } from './EmailVerificationMailBuilder.js';

describe(EmailVerificationMailBuilder, () => {
  describe('.build', () => {
    describe('having a verification page URL with a path', () => {
      let emailVerificationMailBuilder: EmailVerificationMailBuilder;
      let environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>;

      beforeAll(() => {
        environmentServiceMock = {
          get: vitest.fn().mockReturnValue({
            ...EnvironmentFixtures.any,
            emailVerificationUrl: 'https://app.pimiento.example/verify-email',
          }),
        };
        emailVerificationMailBuilder = new EmailVerificationMailBuilder(
          environmentServiceMock as unknown as EnvironmentService,
        );
      });

      describe('when called', () => {
        let expectedLink: string;
        let result: EmailVerificationMailContent;

        beforeAll(() => {
          expectedLink = `https://app.pimiento.example/verify-email?token=${UserFixtures.anyEmailVerificationToken}`;
          result = emailVerificationMailBuilder.build(
            UserFixtures.anyEmailVerificationToken,
          );
        });

        it('should return the subject "Verify your email address"', () => {
          expect(result.subject).toBe('Verify your email address');
        });

        it('should return a text body with the link and the 24-hour notice', () => {
          expect(result.text)
            .toBe(`Open the link below to verify your email address.

${expectedLink}

The link expires in 24 hours. If you did not sign up, ignore this email.
`);
        });

        it('should return an HTML body with the link in an anchor and the 24-hour notice', () => {
          expect(result.html)
            .toBe(`<p>Open the link below to verify your email address.</p>
<p><a href="${expectedLink}">${expectedLink}</a></p>
<p>The link expires in 24 hours. If you did not sign up, ignore this email.</p>
`);
        });
      });
    });

    describe('having a verification page URL whose path contains "&"', () => {
      let emailVerificationMailBuilder: EmailVerificationMailBuilder;

      beforeAll(() => {
        emailVerificationMailBuilder = new EmailVerificationMailBuilder({
          get: vitest.fn().mockReturnValue({
            ...EnvironmentFixtures.any,
            emailVerificationUrl: 'https://app.pimiento.example/a&b/verify',
          }),
        } as unknown as EnvironmentService);
      });

      describe('when called', () => {
        let result: EmailVerificationMailContent;

        beforeAll(() => {
          result = emailVerificationMailBuilder.build(
            UserFixtures.anyEmailVerificationToken,
          );
        });

        it('should keep "&" in the text body', () => {
          expect(result.text).toContain(
            `https://app.pimiento.example/a&b/verify?token=${UserFixtures.anyEmailVerificationToken}`,
          );
        });

        it('should escape "&" in the HTML body', () => {
          expect(result.html).toContain(
            `<a href="https://app.pimiento.example/a&amp;b/verify?token=${UserFixtures.anyEmailVerificationToken}">`,
          );
        });
      });
    });
  });
});
