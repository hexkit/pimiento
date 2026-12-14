import { beforeAll, describe, expect, it } from 'vitest';

import { MailService } from './MailService.js';

const UNPAIRED_SURROGATE: string = '\uD800';
const LINE_FEED: string = '\n';
const UUID: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

describe(MailService, () => {
  let mailService: MailService;

  beforeAll(() => {
    mailService = new MailService();
  });

  describe('.isValidId', () => {
    describe.each<[string, string, boolean]>([
      ['a lowercase UUID', UUID, true],
      ['an uppercase UUID', UUID.toUpperCase(), true],
      ['an empty id', '', false],
      ['a word', 'welcome-ana', false],
      ['a UUID without hyphens', UUID.replaceAll('-', ''), false],
      ['a UUID followed by a line feed', `${UUID}${LINE_FEED}`, false],
    ])('having %s', (_: string, idFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = mailService.isValidId(idFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe.each<[string, (mailService: MailService, text: string) => boolean]>([
    [
      '.isValidSubject',
      (service: MailService, text: string): boolean =>
        service.isValidSubject(text),
    ],
    [
      '.isValidSenderName',
      (service: MailService, text: string): boolean =>
        service.isValidSenderName(text),
    ],
  ])(
    '%s',
    (_: string, validate: (service: MailService, text: string) => boolean) => {
      describe.each<[string, string, boolean]>([
        ['one code point', 'A', true],
        ['text outside ASCII', 'Confirma tu dirección de correo', true],
        ['255 code points', 'ñ'.repeat(255), true],
        ['an empty text', '', false],
        ['256 code points', 'ñ'.repeat(256), false],
        ['a line feed', `Welcome${LINE_FEED}Bcc: bob@example.com`, false],
        ['a carriage return', 'Welcome\rBcc: bob@example.com', false],
        ['a tab', 'Wel\tcome', false],
        ['a next-line control', 'Wel\u0085come', false],
        ['an unpaired surrogate', `Welcome${UNPAIRED_SURROGATE}`, false],
      ])('having %s', (__: string, textFixture: string, expected: boolean) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = validate(mailService, textFixture);
          });

          it(`should return ${String(expected)}`, () => {
            expect(result).toBe(expected);
          });
        });
      });
    },
  );

  describe('.isValidBody', () => {
    describe.each<[string, string, boolean]>([
      ['text outside ASCII', 'Hola, Begoña', true],
      ['text with line breaks', 'Hola,\r\n\r\nBegoña', true],
      ['an empty body', '', false],
      ['an unpaired surrogate', `Hola${UNPAIRED_SURROGATE}`, false],
    ])('having %s', (_: string, bodyFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = mailService.isValidBody(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
