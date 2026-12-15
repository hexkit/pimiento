import { beforeAll, describe, expect, it } from 'vitest';

import { type PasswordCredentials } from '@pimiento/backend-http';

import { UserFixtures } from '../fixtures/UserFixtures.ts';
import { readPasswordCredentials } from './readPasswordCredentials.ts';

describe(readPasswordCredentials, () => {
  describe('when called', () => {
    let credentialsFixture: PasswordCredentials;

    let result: unknown;

    beforeAll(() => {
      credentialsFixture = UserFixtures.anyPasswordCredentials;

      const formData: FormData = new FormData();
      formData.set('email', credentialsFixture.email);
      formData.set('password', credentialsFixture.password);

      result = readPasswordCredentials(formData);
    });

    it('should return PasswordCredentials', () => {
      expect(result).toStrictEqual(credentialsFixture);
    });
  });
});
