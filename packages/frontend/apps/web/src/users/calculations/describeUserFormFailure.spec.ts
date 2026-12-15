import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(
  import('../../http/calculations/describeHttpApiFailure.ts'),
  () => ({
    describeHttpApiFailure: vitest.fn(),
  }),
);

import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { describeUserFormFailure } from './describeUserFormFailure.ts';

describe(describeUserFormFailure, () => {
  describe('having code "password-mismatch"', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeUserFormFailure('password-mismatch');
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call describeHttpApiFailure()', () => {
        expect(describeHttpApiFailure).not.toHaveBeenCalled();
      });

      it('should return a message', () => {
        expect(result).toBe('The two passwords do not match.');
      });
    });
  });

  describe('having an HTTP API failure code', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        (
          describeHttpApiFailure as Mock<typeof describeHttpApiFailure>
        ).mockReturnValueOnce('message');

        result = describeUserFormFailure('too-many-attempts');
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call describeHttpApiFailure()', () => {
        expect(describeHttpApiFailure).toHaveBeenCalledExactlyOnceWith(
          'too-many-attempts',
        );
      });

      it('should return a message', () => {
        expect(result).toBe('message');
      });
    });
  });
});
