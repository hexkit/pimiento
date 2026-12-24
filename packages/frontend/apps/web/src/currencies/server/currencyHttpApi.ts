import 'server-only';

import {
  type Currency,
  type CurrencyCreation,
  type CurrencyList,
  type CurrencyUpdate,
} from '@pimiento/backend-http';

import { type WebEnvironment } from '../../environment/models/WebEnvironment.ts';
import { readWebEnvironment } from '../../environment/server/readWebEnvironment.ts';
import { deleteFromHttpApi } from '../../http/api/deleteFromHttpApi.ts';
import { getFromHttpApi } from '../../http/api/getFromHttpApi.ts';
import { patchToHttpApi } from '../../http/api/patchToHttpApi.ts';
import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildHttpApiBearerHeaders } from '../../http/server/buildHttpApiBearerHeaders.ts';

const CURRENCIES_API_PATH: string = '/v1/currencies';

export async function createCurrency(
  accessToken: string,
  currencyCreation: CurrencyCreation,
): Promise<HttpApiResult<Currency>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return postToHttpApi<Currency>(
    httpApiUrl,
    CURRENCIES_API_PATH,
    currencyCreation,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function deleteCurrency(
  accessToken: string,
  currencyCode: string,
): Promise<HttpApiResult<undefined>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return deleteFromHttpApi(
    httpApiUrl,
    `${CURRENCIES_API_PATH}/${encodeURIComponent(currencyCode)}`,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function listCurrencies(
  accessToken: string,
): Promise<HttpApiResult<CurrencyList>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return getFromHttpApi<CurrencyList>(
    httpApiUrl,
    CURRENCIES_API_PATH,
    buildHttpApiBearerHeaders(accessToken),
  );
}

export async function updateCurrency(
  accessToken: string,
  currencyCode: string,
  currencyUpdate: CurrencyUpdate,
): Promise<HttpApiResult<Currency>> {
  const { httpApiUrl }: WebEnvironment = await readWebEnvironment();

  return patchToHttpApi<Currency>(
    httpApiUrl,
    `${CURRENCIES_API_PATH}/${encodeURIComponent(currencyCode)}`,
    currencyUpdate,
    buildHttpApiBearerHeaders(accessToken),
  );
}
