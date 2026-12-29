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
  import('../../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({ runWithSessionToken: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../../taxes/server/readTaxAdministrationResult.ts'),
  () => ({ readTaxAdministrationResult: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../../taxes/components/TaxRequirementDirectory.tsx'),
  () => ({ TaxRequirementDirectory: vitest.fn<() => React.JSX.Element>() }),
);
vitest.mock(
  import('../../../../../../../taxes/server/taxItemHttpApi.ts'),
  () => ({ searchTaxItems: vitest.fn() }),
);

import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../../stores/fixtures/StoreFixtures.ts';
import { TaxRequirementDirectory } from '../../../../../../../taxes/components/TaxRequirementDirectory.tsx';
import { TaxRequirementFixtures } from '../../../../../../../taxes/fixtures/TaxRequirementFixtures.ts';
import { readTaxAdministrationResult } from '../../../../../../../taxes/server/readTaxAdministrationResult.ts';
import { searchTaxItems } from '../../../../../../../taxes/server/taxItemHttpApi.ts';
import AdminStoreTaxRequirementsPage from './page.tsx';

describe(AdminStoreTaxRequirementsPage, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (readTaxAdministrationResult as Mock).mockImplementationOnce(
        ({ value }: { value: unknown }): unknown => value,
      );
      (searchTaxItems as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: TaxRequirementFixtures.anyPage,
      });

      result = await AdminStoreTaxRequirementsPage({
        params: Promise.resolve({ storeId: StoreFixtures.any.id }),
        searchParams: Promise.resolve({ page: '2' }),
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should read with the session token', () => {
      expect(searchTaxItems).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxRequirement',
        { page: 2, pageSize: 20 },
      );
    });

    it('should render TaxRequirementDirectory', () => {
      expect(result).toStrictEqual(
        <TaxRequirementDirectory
          storeId={StoreFixtures.any.id}
          taxRequirementPage={TaxRequirementFixtures.anyPage}
        />,
      );
    });
  });
});
