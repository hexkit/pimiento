import { isIPv4, isIPv6 } from 'node:net';

import { SelfServiceAttemptAction } from '../models/SelfServiceAttemptAction.js';
import { type SelfServiceAttemptLimit } from '../models/SelfServiceAttemptLimit.js';
import { UserService } from './UserService.js';

const FIFTEEN_MINUTES_MS: number = 900_000;
const ONE_HOUR_MS: number = 3_600_000;

const LIMITS: Readonly<
  Record<SelfServiceAttemptAction, SelfServiceAttemptLimit>
> = {
  [SelfServiceAttemptAction.emailVerificationByClientAddress]: {
    limit: 30,
    windowMs: ONE_HOUR_MS,
  },
  [SelfServiceAttemptAction.emailVerificationRequestByClientAddress]: {
    limit: 10,
    windowMs: ONE_HOUR_MS,
  },
  [SelfServiceAttemptAction.emailVerificationRequestByEmail]: {
    limit: 3,
    windowMs: ONE_HOUR_MS,
  },
  [SelfServiceAttemptAction.passwordResetByClientAddress]: {
    limit: 30,
    windowMs: ONE_HOUR_MS,
  },
  [SelfServiceAttemptAction.passwordResetRequestByClientAddress]: {
    limit: 10,
    windowMs: ONE_HOUR_MS,
  },
  [SelfServiceAttemptAction.passwordResetRequestByEmail]: {
    limit: 3,
    windowMs: ONE_HOUR_MS,
  },
  [SelfServiceAttemptAction.passwordSignInByEmail]: {
    limit: 10,
    windowMs: FIFTEEN_MINUTES_MS,
  },
  [SelfServiceAttemptAction.signInByClientAddress]: {
    limit: 50,
    windowMs: FIFTEEN_MINUTES_MS,
  },
  [SelfServiceAttemptAction.signUpByClientAddress]: {
    limit: 10,
    windowMs: ONE_HOUR_MS,
  },
};

const EMAIL_ACTIONS: ReadonlySet<SelfServiceAttemptAction> = new Set([
  SelfServiceAttemptAction.emailVerificationRequestByEmail,
  SelfServiceAttemptAction.passwordResetRequestByEmail,
  SelfServiceAttemptAction.passwordSignInByEmail,
]);

const IPV4_MAPPED_MARKER_GROUP: number = 0xffff;
const IPV4_MAPPED_PREFIX_GROUPS: readonly number[] = [
  0,
  0,
  0,
  0,
  0,
  IPV4_MAPPED_MARKER_GROUP,
];
const IPV4_HIGH_GROUP_INDEX: number = 6;
const IPV4_LOW_GROUP_INDEX: number = 7;
const IPV6_GROUPS: number = 8;
const IPV6_NETWORK_GROUPS: number = 4;
const IPV6_ZONE_SEPARATOR: string = '%';
const BYTE_BITS: number = 8;
const BYTE_MASK: number = 0xff;
const GROUP_RADIX: number = 16;

export class SelfServiceAttemptService {
  readonly #userService: UserService = new UserService();

  public countedValue(action: SelfServiceAttemptAction, value: string): string {
    return EMAIL_ACTIONS.has(action)
      ? this.#userService.normalizeEmail(value)
      : this.#countedAddress(value);
  }

  public limitOf(action: SelfServiceAttemptAction): SelfServiceAttemptLimit {
    return LIMITS[action];
  }

  #countedAddress(address: string): string {
    const addressWithoutZone: string =
      address.split(IPV6_ZONE_SEPARATOR)[0] ?? '';

    if (!isIPv6(addressWithoutZone)) {
      return address;
    }

    const groups: number[] = this.#expandIpv6(addressWithoutZone);

    if (this.#isIpv4Mapped(groups)) {
      return this.#toIpv4(groups);
    }

    return groups
      .slice(0, IPV6_NETWORK_GROUPS)
      .map((group: number): string => group.toString(GROUP_RADIX))
      .join(':');
  }

  #expandIpv6(address: string): number[] {
    const [head = '', tail]: string[] = address.toLowerCase().split('::');
    const headGroups: number[] = this.#parseIpv6Groups(head);
    const tailGroups: number[] =
      tail === undefined ? [] : this.#parseIpv6Groups(tail);
    const missingGroups: number =
      IPV6_GROUPS - headGroups.length - tailGroups.length;

    return [
      ...headGroups,
      ...new Array<number>(missingGroups).fill(0),
      ...tailGroups,
    ];
  }

  #isIpv4Mapped(groups: readonly number[]): boolean {
    return IPV4_MAPPED_PREFIX_GROUPS.every(
      (group: number, index: number): boolean => groups[index] === group,
    );
  }

  #parseIpv6Groups(groupList: string): number[] {
    if (groupList === '') {
      return [];
    }

    return groupList.split(':').flatMap((group: string): number[] => {
      if (isIPv4(group)) {
        const [first = 0, second = 0, third = 0, fourth = 0]: number[] = group
          .split('.')
          .map(Number);

        return [(first << BYTE_BITS) | second, (third << BYTE_BITS) | fourth];
      }

      return [Number.parseInt(group, GROUP_RADIX)];
    });
  }

  #toIpv4(groups: readonly number[]): string {
    const high: number = groups[IPV4_HIGH_GROUP_INDEX] ?? 0;
    const low: number = groups[IPV4_LOW_GROUP_INDEX] ?? 0;

    return [
      high >> BYTE_BITS,
      high & BYTE_MASK,
      low >> BYTE_BITS,
      low & BYTE_MASK,
    ].join('.');
  }
}
