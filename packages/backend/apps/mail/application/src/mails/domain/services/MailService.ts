import { isIPv4, isIPv6 } from 'node:net';
import { domainToASCII, domainToUnicode } from 'node:url';

const ADDRESS_MAXIMUM_OCTETS: number = 254;
const LOCAL_PART_MAXIMUM_OCTETS: number = 64;
const DOMAIN_MAXIMUM_OCTETS: number = 255;
const DOMAIN_LABEL_MAXIMUM_OCTETS: number = 63;
const HEADER_TEXT_MAXIMUM_CODE_POINTS: number = 255;

const NON_ASCII_WITHOUT_CONTROL_CHARACTERS: string = '\\u{A0}-\\u{10FFFF}';
const ATEXT: string = `[A-Za-z0-9!#$%&'*+\\-/=?^_\`{|}~${NON_ASCII_WITHOUT_CONTROL_CHARACTERS}]`;
const QTEXT_SMTP: string = `[\\x20\\x21\\x23-\\x5B\\x5D-\\x7E${NON_ASCII_WITHOUT_CONTROL_CHARACTERS}]`;
const QUOTED_PAIR_SMTP: string = '\\\\[\\x20-\\x7E]';
const DOT_STRING: string = `${ATEXT}+(?:\\.${ATEXT}+)*`;
const QUOTED_STRING: string = `"(?:${QTEXT_SMTP}|${QUOTED_PAIR_SMTP})*"`;

const MAILBOX_PATTERN: RegExp = new RegExp(
  `^(?<localPart>${DOT_STRING}|${QUOTED_STRING})@(?<domain>[^@]+)$`,
  'u',
);
const ASCII_DOMAIN_LABEL_PATTERN: RegExp =
  /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;
const NON_ASCII_PATTERN: RegExp = /\P{ASCII}/u;
const IPV4_ADDRESS_LITERAL_PATTERN: RegExp = /^\[(?<address>[0-9.]+)\]$/;
const IPV6_ADDRESS_LITERAL_PATTERN: RegExp =
  /^\[IPv6:(?<address>[0-9A-Fa-f:.]+)\]$/;
const ADDRESS_LITERAL_PATTERN: RegExp = /^\[.*\]$/u;
const ANGLE_BRACKET_PATTERN: RegExp = /[<>]/;
const CONTROL_CHARACTER_PATTERN: RegExp = /\p{Cc}/u;
const LONE_SURROGATE_PATTERN: RegExp = /\p{Cs}/u;
const UUID_PATTERN: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DOMAIN_LABEL_SEPARATOR: string = '.';
const ADDRESS_SEPARATOR: string = '@';

interface Mailbox {
  domain: string;
  localPart: string;
}

export class MailService {
  public asciiDomainOf(address: string): string {
    const domain: string = this.#domainOf(address);

    if (ADDRESS_LITERAL_PATTERN.test(domain)) {
      return domain;
    }

    return this.#toAsciiDomain(domain);
  }

  public isCarriableAddress(address: string): boolean {
    return (
      !ANGLE_BRACKET_PATTERN.test(address) &&
      !this.#isReadAsAnotherIpv4Address(this.#domainOf(address))
    );
  }

  public isValidAddress(address: string): boolean {
    if (
      LONE_SURROGATE_PATTERN.test(address) ||
      this.#countOctets(address) > ADDRESS_MAXIMUM_OCTETS
    ) {
      return false;
    }

    const mailbox: Mailbox | undefined = this.#parseMailbox(address);

    return (
      mailbox !== undefined &&
      this.#countOctets(mailbox.localPart) <= LOCAL_PART_MAXIMUM_OCTETS &&
      (this.#isValidAddressLiteral(mailbox.domain) ||
        this.#isValidDomainName(mailbox.domain))
    );
  }

  public isValidBody(body: string): boolean {
    return body.length > 0 && !LONE_SURROGATE_PATTERN.test(body);
  }

  public isValidId(id: string): boolean {
    return UUID_PATTERN.test(id);
  }

  public isValidSenderName(name: string): boolean {
    return this.#isValidHeaderText(name);
  }

  public isValidSubject(subject: string): boolean {
    return this.#isValidHeaderText(subject);
  }

  #countCodePoints(value: string): number {
    return Array.from(value).length;
  }

  #countOctets(value: string): number {
    return Buffer.byteLength(value, 'utf8');
  }

  #domainOf(address: string): string {
    return address.slice(address.lastIndexOf(ADDRESS_SEPARATOR) + 1);
  }

  #isReadAsAnotherIpv4Address(domain: string): boolean {
    const whatwgAsciiDomain: string = domainToASCII(domain);

    return (
      isIPv4(whatwgAsciiDomain) &&
      whatwgAsciiDomain !== this.#toAsciiDomain(domain)
    );
  }

  #isValidAddressLiteral(domain: string): boolean {
    const ipv4Address: string | undefined =
      IPV4_ADDRESS_LITERAL_PATTERN.exec(domain)?.groups?.['address'];

    if (ipv4Address !== undefined) {
      return isIPv4(ipv4Address);
    }

    const ipv6Address: string | undefined =
      IPV6_ADDRESS_LITERAL_PATTERN.exec(domain)?.groups?.['address'];

    return ipv6Address !== undefined && isIPv6(ipv6Address);
  }

  #isValidAsciiDomainLabel(label: string): boolean {
    return (
      label.length <= DOMAIN_LABEL_MAXIMUM_OCTETS &&
      ASCII_DOMAIN_LABEL_PATTERN.test(label)
    );
  }

  #isValidDomainLabel(label: string): boolean {
    if (!NON_ASCII_PATTERN.test(label)) {
      return this.#isValidAsciiDomainLabel(label);
    }

    return this.#isValidInternationalizedDomainLabel(label);
  }

  #isValidDomainName(domain: string): boolean {
    const labels: string[] = domain.split(DOMAIN_LABEL_SEPARATOR);

    return (
      labels.every((label: string): boolean =>
        this.#isValidDomainLabel(label),
      ) && this.#toAsciiDomain(domain).length <= DOMAIN_MAXIMUM_OCTETS
    );
  }

  #isValidHeaderText(text: string): boolean {
    const codePoints: number = this.#countCodePoints(text);

    return (
      codePoints >= 1 &&
      codePoints <= HEADER_TEXT_MAXIMUM_CODE_POINTS &&
      !CONTROL_CHARACTER_PATTERN.test(text) &&
      !LONE_SURROGATE_PATTERN.test(text)
    );
  }

  #isValidInternationalizedDomainLabel(label: string): boolean {
    const asciiLabel: string = domainToASCII(label);

    return (
      asciiLabel !== '' &&
      domainToUnicode(asciiLabel) === label.toLowerCase() &&
      this.#isValidAsciiDomainLabel(asciiLabel)
    );
  }

  #toAsciiDomain(domain: string): string {
    return domain
      .split(DOMAIN_LABEL_SEPARATOR)
      .map((label: string): string => this.#toAsciiLabel(label))
      .join(DOMAIN_LABEL_SEPARATOR);
  }

  #toAsciiLabel(label: string): string {
    if (NON_ASCII_PATTERN.test(label)) {
      return domainToASCII(label);
    }

    return label.toLowerCase();
  }

  #parseMailbox(address: string): Mailbox | undefined {
    const groups: Record<string, string> | undefined =
      MAILBOX_PATTERN.exec(address)?.groups;

    const localPart: string | undefined = groups?.['localPart'];
    const domain: string | undefined = groups?.['domain'];

    if (localPart === undefined || domain === undefined) {
      return undefined;
    }

    return {
      domain,
      localPart,
    };
  }
}
