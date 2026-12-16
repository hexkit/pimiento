import { beforeAll, describe, expect, it } from 'vitest';

import { isIPv4 } from 'node:net';

import { buildScenarioClientAddress } from './buildScenarioClientAddress.js';

describe(buildScenarioClientAddress, () => {
  describe('when called', () => {
    let result: string;

    beforeAll(() => {
      result = buildScenarioClientAddress();
    });

    it('should return an IPv4 address', () => {
      expect(isIPv4(result)).toBe(true);
    });

    it('should return an address of the 198.18.0.0/15 benchmark network', () => {
      expect(result).toMatch(/^198\.1[89]\.\d{1,3}\.\d{1,3}$/);
    });
  });
});
