import 'server-only';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { buildTaxFormState } from '../calculations/buildTaxFormState.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { revalidateTaxPages } from './revalidateTaxPages.ts';

export async function saveTaxForm<TInput extends object>(
  previousState: TaxFormState,
  input: TInput | undefined,
  save: (accessToken: string, input: TInput) => Promise<HttpApiResult<TaxItem>>,
): Promise<TaxFormState> {
  const result: HttpApiResult<TaxItem> =
    input === undefined
      ? { code: 'invalid-request', isSuccess: false }
      : await runWithSessionToken(
          async (accessToken: string): Promise<HttpApiResult<TaxItem>> =>
            save(accessToken, input),
        );

  if (result.isSuccess) {
    revalidateTaxPages();
  }

  return buildTaxFormState(previousState, result);
}
