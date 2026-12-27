import { type TaxClass as PrismaTaxClass } from '../../../../generated/prisma/client.js';
import { type TaxClass } from '../../../domain/models/TaxClass.js';

export function buildTaxClass(taxClass: PrismaTaxClass): TaxClass {
  return {
    createdAt: taxClass.created_at,
    id: taxClass.id,
    name: taxClass.name,
    storeId: taxClass.store_id,
    updatedAt: taxClass.updated_at,
  };
}
