import { type TaxClass } from '@pimiento/backend-tax-application';
import { type TaxClass as TaxClassMessage } from '@pimiento/backend-tax-grpc';

export function buildTaxClassMessage(taxClass: TaxClass): TaxClassMessage {
  return {
    createdAt: taxClass.createdAt,
    id: taxClass.id,
    name: taxClass.name,
    storeId: taxClass.storeId,
    updatedAt: taxClass.updatedAt,
  };
}
