import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { buildDeadline } from './buildDeadline.js';

describe(buildDeadline, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

      result = buildDeadline();
    });

    afterAll(() => {
      vitest.useRealTimers();
    });

    it('should return the time 4 seconds later', () => {
      expect(result).toStrictEqual(new Date('2026-12-31T10:00:04.000Z'));
    });
  });
});
