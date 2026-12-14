import { beforeAll, describe, expect, it } from 'vitest';

import { MailService } from './MailService.js';

const UNPAIRED_SURROGATE: string = '\uD800';
const LINE_FEED: string = '\n';
const UUID: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

function buildAddress(localPart: string, totalOctets: number): string {
  const domainSuffix: string = '.com';
  const labelOctets: number = 63;
  const domainOctets: number =
    totalOctets - Buffer.byteLength(localPart) - '@'.length;
  const fullLabelCount: number = Math.floor(
    (domainOctets - domainSuffix.length) / (labelOctets + '.'.length),
  );
  const fullLabels: string[] = Array.from(
    { length: fullLabelCount },
    (): string => 'a'.repeat(labelOctets),
  );
  const lastLabelOctets: number =
    domainOctets -
    domainSuffix.length -
    fullLabelCount * (labelOctets + '.'.length);

  return `${localPart}@${[...fullLabels, 'b'.repeat(lastLabelOctets)].join('.')}${domainSuffix}`;
}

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

  describe('.isValidAddress', () => {
    describe.each<[string, string, boolean]>([
      ['a plain address', 'ana@example.com', true],
      ['an address with uppercase letters', 'Ana@Example.com', true],
      [
        'a dotted and tagged local part',
        'ana.maria+verify@mail.example.com',
        true,
      ],
      [
        'every atom special character',
        "o'brien!#$%&*/=?^_`{|}~-@example.com",
        true,
      ],
      ['a quoted local part with a space', '"ana maria"@example.com', true],
      [
        'a quoted local part with a comma and an at sign',
        '"ana,bob@home"@example.com',
        true,
      ],
      ['a quoted pair', '"ana\\"bob"@example.com', true],
      ['an empty quoted local part', '""@example.com', true],
      ['a local part outside ASCII', 'añá@example.com', true],
      ['a single-label domain', 'ana@localhost', true],
      ['an internationalized domain', 'ana@jõgeva.ee', true],
      [
        'an internationalized domain with uppercase letters',
        'ana@JÕGEVA.ee',
        true,
      ],
      ['an A-label domain', 'ana@xn--jgeva-dua.ee', true],
      ['an IPv4 address literal', 'ana@[192.0.2.1]', true],
      ['an IPv6 address literal', 'ana@[IPv6:2001:db8::1]', true],
      [
        'an address of 254 octets with a local part of 64 octets',
        buildAddress('a'.repeat(64), 254),
        true,
      ],
      ['a label of 63 letters', `ana@${'a'.repeat(63)}.com`, true],
      ['an empty address', '', false],
      ['an address without an at sign', 'ana.example.com', false],
      ['an address without a domain', 'ana@', false],
      ['an address without a local part', '@example.com', false],
      ['two addresses', 'ana@example.com,bob@example.com', false],
      ['an unquoted comma', 'ana,bob@example.com', false],
      ['an unquoted space', 'ana maria@example.com', false],
      ['a display name', 'Ana <ana@example.com>', false],
      ['a comment', 'ana(work)@example.com', false],
      ['a leading space', ' ana@example.com', false],
      ['a trailing space', 'ana@example.com ', false],
      ['a dot at the start of the local part', '.ana@example.com', false],
      ['a dot at the end of the local part', 'ana.@example.com', false],
      ['two dots in a row', 'ana..maria@example.com', false],
      ['an unclosed quote', '"ana@example.com', false],
      [
        'a control character outside ASCII in the local part',
        'ana\u0085@example.com',
        false,
      ],
      [
        'a control character outside ASCII in a quoted local part',
        '"ana\u0085"@example.com',
        false,
      ],
      [
        'a quoted local part with a line feed',
        `"ana${LINE_FEED}bob"@example.com`,
        false,
      ],
      [
        'a quoted local part ending in a bare backslash',
        '"ana\\"@example.com',
        false,
      ],
      [
        'a local part with an unpaired surrogate',
        `ana${UNPAIRED_SURROGATE}@example.com`,
        false,
      ],
      ['a label that starts with a hyphen', 'ana@-example.com', false],
      ['a label that ends with a hyphen', 'ana@example-.com', false],
      ['an empty label', 'ana@example..com', false],
      ['a trailing dot', 'ana@example.com.', false],
      ['an underscore in a label', 'ana@my_host.example.com', false],
      ['a full-width letter in a label', 'ana@ｅxample.com', false],
      ['a label of 64 letters', `ana@${'a'.repeat(64)}.com`, false],
      [
        'a domain of 33 ñ labels, which is 263 octets in ASCII form',
        `a@${Array.from({ length: 33 }, (): string => 'ñ').join('.')}`,
        false,
      ],
      [
        'a domain of 32 ñ labels, which is 255 octets in ASCII form',
        `a@${Array.from({ length: 32 }, (): string => 'ñ').join('.')}`,
        true,
      ],
      [
        'a domain of 32 ñ labels and a numeric label, which is 259 octets in ASCII form',
        `a@${Array.from({ length: 32 }, (): string => 'ñ').join('.')}.123`,
        false,
      ],
      ['a single numeric label', 'ana@123', true],
      ['an invalid IPv4 literal', 'ana@[192.0.2.256]', false],
      ['an IPv6 literal without its tag', 'ana@[2001:db8::1]', false],
      ['an IPv6 literal with a zone', 'ana@[IPv6:fe80::1%eth0]', false],
      ['an address literal with an unknown tag', 'ana@[x-tag:content]', false],
      ['a local part of 65 octets', buildAddress('a'.repeat(65), 100), false],
      [
        'a local part of 33 ñ, which are 66 octets',
        `${'ñ'.repeat(33)}@example.com`,
        false,
      ],
      ['an address of 255 octets', buildAddress('ana', 255), false],
    ])('having %s', (_: string, addressFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = mailService.isValidAddress(addressFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('.isCarriableAddress', () => {
    describe.each<[string, string, boolean]>([
      ['a plain address', 'ana@example.com', true],
      ['a quoted local part with a space', '"ana maria"@example.com', true],
      [
        'a quoted local part with angle brackets',
        '"ana<bob>"@example.com',
        false,
      ],
      [
        'a quoted local part with a greater-than sign',
        '"ana>"@example.com',
        false,
      ],
      ['a numeric label inside the domain', 'ana@mail.123.example', true],
      ['a numeric top-level label', 'ana@example.123', true],
      ['a domain that is a dotted IPv4 address', 'ana@192.0.2.1', true],
      ['an address literal', 'ana@[192.0.2.1]', true],
      ['an internationalized domain', 'ana@jõgeva.ee', true],
      ['a single numeric label', 'ana@123', false],
      ['a single hexadecimal label', 'ana@0x10', false],
      ['a shortened IPv4 address', 'ana@192.0.2', false],
      ['an IPv4 address with a leading zero', 'ana@192.0.2.01', false],
    ])('having %s', (_: string, addressFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = mailService.isCarriableAddress(addressFixture);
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

  describe('.asciiDomainOf', () => {
    describe.each<[string, string, string]>([
      ['an ASCII domain', 'no-reply@pimiento.test', 'pimiento.test'],
      ['an internationalized domain', 'no-reply@jõgeva.ee', 'xn--jgeva-dua.ee'],
      [
        'an internationalized domain with uppercase letters',
        'no-reply@JÕGEVA.ee',
        'xn--jgeva-dua.ee',
      ],
      ['an address literal', 'no-reply@[192.0.2.1]', '[192.0.2.1]'],
      ['a numeric top-level label', 'no-reply@example.123', 'example.123'],
      ['a single numeric label', 'no-reply@123', '123'],
      [
        'an ASCII domain with uppercase letters',
        'no-reply@Pimiento.TEST',
        'pimiento.test',
      ],
    ])('having %s', (_: string, addressFixture: string, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = mailService.asciiDomainOf(addressFixture);
        });

        it(`should return ${expected}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
