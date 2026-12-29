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
  import('../../../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({ runWithSessionToken: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../../../taxes/server/readTaxAdministrationResult.ts'),
  () => ({ readTaxAdministrationResult: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../../../taxes/components/TaxRequirementOverview.tsx'),
  () => ({ TaxRequirementOverview: vitest.fn<() => React.JSX.Element>() }),
);
vitest.mock(
  import('../../../../../../../../taxes/server/findTaxItem.ts'),
  () => ({ findTaxItem: vitest.fn() }),
);

import { SessionFixtures } from '../../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../../../stores/fixtures/StoreFixtures.ts';
import { TaxRequirementOverview } from '../../../../../../../../taxes/components/TaxRequirementOverview.tsx';
import { TaxRequirementFixtures } from '../../../../../../../../taxes/fixtures/TaxRequirementFixtures.ts';
import { findTaxItem } from '../../../../../../../../taxes/server/findTaxItem.ts';
import { readTaxAdministrationResult } from '../../../../../../../../taxes/server/readTaxAdministrationResult.ts';
import AdminTaxRequirementPage from './page.tsx';

describe(AdminTaxRequirementPage, () => {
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
      (findTaxItem as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: TaxRequirementFixtures.any,
      });

      result = await AdminTaxRequirementPage({
        params: Promise.resolve({
          storeId: StoreFixtures.any.id,
          taxRequirementId: TaxRequirementFixtures.any.id,
        }),
        searchParams: Promise.resolve({}),
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should read with the session token', () => {
      expect(findTaxItem).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxRequirement',
        TaxRequirementFixtures.any.id,
      );
    });

    it('should render TaxRequirementOverview', () => {
      expect(result).toStrictEqual(
        <TaxRequirementOverview taxRequirement={TaxRequirementFixtures.any} />,
      );
    });
  });
});
