import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runSearch } from './runSearch.ts';

describe(runSearch, () => {
  describe('when called, and the search resolves', () => {
    let resultFixture: HttpApiResult<string[]>;
    let result: unknown;

    beforeAll(async () => {
      resultFixture = { isSuccess: true, value: ['abc'] };

      result = await runSearch(async () => resultFixture);
    });

    it('should return the result', () => {
      expect(result).toBe(resultFixture);
    });
  });

  describe('when called, and the search rejects', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await runSearch(async () => {
        throw new TypeError('Failed to fetch');
      });
    });

    it('should return an "unreachable" failure', () => {
      expect(result).toStrictEqual({ code: 'unreachable', isSuccess: false });
    });
  });
});
