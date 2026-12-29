import { type TaxClass as HttpTaxClass } from '@pimiento/backend-http';
import { type TaxClass } from '@pimiento/backend-tax-grpc';

export function buildHttpTaxClass(
  taxClass: TaxClass | undefined,
): HttpTaxClass {
  if (taxClass === undefined) {
    throw new Error('The tax class service answered without a tax class');
  }

  return {
    id: taxClass.id,
    name: taxClass.name,
    storeId: taxClass.storeId,
  };
}
