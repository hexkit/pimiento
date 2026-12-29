import { type TaxRelationCreation } from '@pimiento/backend-http';

import { readTaxListItems } from './readTaxListItems.ts';
import { readTaxRelation } from './readTaxRelation.ts';

export function readTaxRelationsUpdate(
  formData: FormData,
): { relations: TaxRelationCreation[] } | undefined {
  const relations: TaxRelationCreation[] | undefined = readTaxListItems(
    formData,
    'relations',
    readTaxRelation,
  );

  return relations === undefined ? undefined : { relations };
}
