import { beforeAll, describe, expect, it } from 'vitest';

import { redactScenarioSecrets } from './redactScenarioSecrets.js';

describe(redactScenarioSecrets, () => {
  describe.each<[string, unknown]>([
    ['a string', 'Alice'],
    ['a number', 200],
    ['null', null],
    ['undefined', undefined],
  ])('having %s', (_: string, valueFixture: unknown) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = redactScenarioSecrets(valueFixture);
      });

      it('should return the value', () => {
        expect(result).toBe(valueFixture);
      });
    });
  });

  describe('having nested access tokens and link tokens', () => {
    let valueFixture: unknown;

    beforeAll(() => {
      valueFixture = {
        resources: {
          'authentication:Ada': {
            accessToken: 'secret-access-token',
            userId: '6a920dea-cce7-4360-ab93-1dfe2b7477a2',
          },
          'emailVerificationMail:Ada': { id: 'mail-1', token: 'link-token' },
        },
        responses: {
          'POST /v1/authentications/password Ada': {
            body: {
              accessToken: 'secret-access-token',
              user: { roles: ['admin', 'member'] },
            },
            status: 200,
          },
        },
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = redactScenarioSecrets(valueFixture);
      });

      it('should replace every token and keep everything else', () => {
        expect(result).toStrictEqual({
          resources: {
            'authentication:Ada': {
              accessToken: '[redacted]',
              userId: '6a920dea-cce7-4360-ab93-1dfe2b7477a2',
            },
            'emailVerificationMail:Ada': { id: 'mail-1', token: '[redacted]' },
          },
          responses: {
            'POST /v1/authentications/password Ada': {
              body: {
                accessToken: '[redacted]',
                user: { roles: ['admin', 'member'] },
              },
              status: 200,
            },
          },
        });
      });
    });
  });

  describe('having an array of objects with tokens', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = redactScenarioSecrets([{ token: 'link-token' }, 'Alice']);
      });

      it('should redact the tokens in every item', () => {
        expect(result).toStrictEqual([{ token: '[redacted]' }, 'Alice']);
      });
    });
  });
});
