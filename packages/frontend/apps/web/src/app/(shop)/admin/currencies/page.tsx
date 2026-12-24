import { type CurrencyList } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { CurrencyDirectory } from '../../../../currencies/components/CurrencyDirectory.tsx';
import { listCurrencies } from '../../../../currencies/server/currencyHttpApi.ts';
import { type HttpApiResult } from '../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../sessions/server/runWithSessionToken.ts';
import { readStoreAdministrationResult } from '../../../../stores/server/readStoreAdministrationResult.ts';
import { requireAdminUser } from '../../../../users/server/requireAdminUser.ts';

export const metadata: Metadata = {
  title: 'Currencies',
};

export default async function AdminCurrenciesPage(): Promise<React.JSX.Element> {
  await requireAdminUser();

  const result: HttpApiResult<CurrencyList> =
    await runWithSessionToken(listCurrencies);

  return (
    <CurrencyDirectory
      currencies={readStoreAdministrationResult(result).currencies}
    />
  );
}
