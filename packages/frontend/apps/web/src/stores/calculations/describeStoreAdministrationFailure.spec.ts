import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeStoreAdministrationFailure } from './describeStoreAdministrationFailure.ts';

describe(describeStoreAdministrationFailure, () => {
  describe.each<[HttpApiFailureCode, string]>([
    ['forbidden', 'Only admins can manage stores.'],
    ['invalid-request', 'Type at least 3 characters of the email.'],
    ['user-not-found', 'That user no longer exists.'],
    ['store-name-already-used', 'A store with that name already exists.'],
  ])(
    'having code "%s"',
    (codeFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeStoreAdministrationFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
