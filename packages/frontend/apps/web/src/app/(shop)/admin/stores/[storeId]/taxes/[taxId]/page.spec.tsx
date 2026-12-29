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
  import('../../../../../../../taxes/components/TaxOverview.tsx'),
  () => ({ TaxOverview: vitest.fn<() => React.JSX.Element>() }),
);
vitest.mock(
  import('../../../../../../../taxes/server/getTaxAdministration.ts'),
  () => ({ getTaxAdministration: vitest.fn() }),
);

import { SessionFixtures } from '../../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../../stores/fixtures/StoreFixtures.ts';
import { TaxOverview } from '../../../../../../../taxes/components/TaxOverview.tsx';
import { TaxAdministrationFixtures } from '../../../../../../../taxes/fixtures/TaxAdministrationFixtures.ts';
import { getTaxAdministration } from '../../../../../../../taxes/server/getTaxAdministration.ts';
import { readTaxAdministrationResult } from '../../../../../../../taxes/server/readTaxAdministrationResult.ts';
import AdminTaxPage from './page.tsx';

describe(AdminTaxPage, () => {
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
      (getTaxAdministration as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: TaxAdministrationFixtures.any,
      });

      result = await AdminTaxPage({
        params: Promise.resolve({
          storeId: StoreFixtures.any.id,
          taxId: TaxAdministrationFixtures.any.tax.id,
        }),
        searchParams: Promise.resolve({}),
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should read with the session token', () => {
      expect(getTaxAdministration).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        TaxAdministrationFixtures.any.tax.id,
      );
    });

    it('should render TaxOverview', () => {
      expect(result).toStrictEqual(
        <TaxOverview taxAdministration={TaxAdministrationFixtures.any} />,
      );
    });
  });
});
