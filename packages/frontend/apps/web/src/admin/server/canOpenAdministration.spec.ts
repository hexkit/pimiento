import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./findAdministrationRole.ts'), () => ({
  findAdministrationRole: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { type AdministrationRole } from '../models/AdministrationRole.ts';
import { canOpenAdministration } from './canOpenAdministration.ts';
import { findAdministrationRole } from './findAdministrationRole.ts';

describe(canOpenAdministration, () => {
  describe.each<
    [string, HttpApiResult<AdministrationRole | undefined>, boolean]
  >([
    ['a role', { isSuccess: true, value: 'store-manager' }, true],
    ['no role', { isSuccess: true, value: undefined }, false],
    ['a failure', HttpApiResultFixtures.anyFailure, false],
  ])(
    'when called, and findAdministrationRole() resolves %s',
    (
      _: string,
      roleResultFixture: HttpApiResult<AdministrationRole | undefined>,
      expected: boolean,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          findAdministrationRole as Mock<typeof findAdministrationRole>
        ).mockResolvedValueOnce(roleResultFixture);

        result = await canOpenAdministration(UserFixtures.any);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call findAdministrationRole() with the user', () => {
        expect(findAdministrationRole).toHaveBeenCalledExactlyOnceWith(
          UserFixtures.any,
        );
      });

      it('should return the expected result', () => {
        expect(result).toBe(expected);
      });
    },
  );
});
