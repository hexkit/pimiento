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
  import('../../../../../../sessions/server/runWithSessionToken.ts'),
  () => ({ runWithSessionToken: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../taxes/server/readTaxAdministrationResult.ts'),
  () => ({ readTaxAdministrationResult: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../taxes/components/TaxDirectory.tsx'),
  () => ({ TaxDirectory: vitest.fn<() => React.JSX.Element>() }),
);
vitest.mock(import('../../../../../../taxes/server/listTaxItems.ts'), () => ({
  listTaxItems: vitest.fn(),
}));
vitest.mock(import('../../../../../../taxes/server/taxItemHttpApi.ts'), () => ({
  searchTaxItems: vitest.fn(),
}));

import { SessionFixtures } from '../../../../../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../../../../../stores/fixtures/StoreFixtures.ts';
import { TaxDirectory } from '../../../../../../taxes/components/TaxDirectory.tsx';
import { TaxFixtures } from '../../../../../../taxes/fixtures/TaxFixtures.ts';
import { TaxZoneFixtures } from '../../../../../../taxes/fixtures/TaxZoneFixtures.ts';
import { listTaxItems } from '../../../../../../taxes/server/listTaxItems.ts';
import { readTaxAdministrationResult } from '../../../../../../taxes/server/readTaxAdministrationResult.ts';
import { searchTaxItems } from '../../../../../../taxes/server/taxItemHttpApi.ts';
import AdminStoreTaxesPage from './page.tsx';

describe(AdminStoreTaxesPage, () => {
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
        value: TaxFixtures.anyPage,
      });
      (listTaxItems as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: [TaxZoneFixtures.any],
      });

      result = await AdminStoreTaxesPage({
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
        'tax',
        { page: 2, pageSize: 20 },
      );
      expect(listTaxItems).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
      );
    });

    it('should render TaxDirectory', () => {
      expect(result).toStrictEqual(
        <TaxDirectory
          storeId={StoreFixtures.any.id}
          taxPage={TaxFixtures.anyPage}
          taxZones={[TaxZoneFixtures.any]}
        />,
      );
    });
  });
});
