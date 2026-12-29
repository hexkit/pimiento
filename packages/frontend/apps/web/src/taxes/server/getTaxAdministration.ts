import 'server-only';

import {
  type CurrencyList,
  type Tax,
  type TaxClass,
  type TaxRequirement,
  type TaxRule,
  type TaxZone,
} from '@pimiento/backend-http';

import { listCurrencies } from '../../currencies/server/currencyHttpApi.ts';
import { combineHttpApiResults } from '../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type TaxAdministration } from '../models/TaxAdministration.ts';
import { findTaxItem } from './findTaxItem.ts';
import { listTaxClasses } from './listTaxClasses.ts';
import { listTaxItems } from './listTaxItems.ts';
import { listTaxRules } from './listTaxRules.ts';

type TaxAdministrationValues = [
  Tax,
  TaxRule[],
  CurrencyList,
  TaxClass[],
  Tax[],
  TaxRequirement[],
  TaxZone[],
];

export async function getTaxAdministration(
  accessToken: string,
  storeId: string,
  taxId: string,
): Promise<HttpApiResult<TaxAdministration>> {
  const result: HttpApiResult<TaxAdministrationValues> =
    combineHttpApiResults<TaxAdministrationValues>(
      await Promise.all([
        findTaxItem(accessToken, storeId, 'tax', taxId),
        listTaxRules(accessToken, storeId, taxId),
        listCurrencies(accessToken),
        listTaxClasses(accessToken, storeId),
        listTaxItems(accessToken, storeId, 'tax'),
        listTaxItems(accessToken, storeId, 'taxRequirement'),
        listTaxItems(accessToken, storeId, 'taxZone'),
      ]),
    );

  if (!result.isSuccess) {
    return result;
  }

  const [
    tax,
    taxRules,
    { currencies },
    taxClasses,
    taxes,
    taxRequirements,
    taxZones,
  ]: TaxAdministrationValues = result.value;

  return {
    isSuccess: true,
    value: {
      choices: { currencies, taxClasses, taxes, taxRequirements, taxZones },
      tax,
      taxRules,
    },
  };
}
