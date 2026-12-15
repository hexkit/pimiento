import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/server'), () => ({ connection: vitest.fn() }));
vitest.mock(import('../calculations/buildWebEnvironment.ts'), () => ({
  buildWebEnvironment: vitest.fn(),
}));

import { connection } from 'next/server';

import { buildWebEnvironment } from '../calculations/buildWebEnvironment.ts';
import { WebEnvironmentFixtures } from '../fixtures/WebEnvironmentFixtures.ts';
import { type WebEnvironment } from '../models/WebEnvironment.ts';
import { readWebEnvironment } from './readWebEnvironment.ts';

describe(readWebEnvironment, () => {
  describe('when called', () => {
    let webEnvironmentFixture: WebEnvironment;

    let result: unknown;

    beforeAll(async () => {
      webEnvironmentFixture = WebEnvironmentFixtures.any;

      (connection as Mock<typeof connection>).mockResolvedValueOnce(undefined);
      (
        buildWebEnvironment as Mock<typeof buildWebEnvironment>
      ).mockReturnValueOnce(webEnvironmentFixture);

      result = await readWebEnvironment();
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call connection()', () => {
      expect(connection).toHaveBeenCalledExactlyOnceWith();
    });

    it('should call buildWebEnvironment()', () => {
      expect(buildWebEnvironment).toHaveBeenCalledExactlyOnceWith(process.env);
    });

    it('should return a WebEnvironment', () => {
      expect(result).toBe(webEnvironmentFixture);
    });
  });
});
