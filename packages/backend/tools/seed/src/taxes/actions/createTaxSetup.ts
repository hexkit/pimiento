import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { type SeedTaxSetup } from '../models/SeedTaxSetup.js';
import { type TaxReferences } from '../models/TaxReferences.js';
import { createTax } from './createTax.js';
import { createTaxReferences } from './createTaxReferences.js';

/** Answers the identifiers of the tax classes by name. */
export async function createTaxSetup(
  grpcClients: GrpcClients,
  storeId: string,
  taxSetup: SeedTaxSetup,
): Promise<ReadonlyMap<string, string>> {
  const references: TaxReferences = await createTaxReferences(
    grpcClients,
    storeId,
    taxSetup,
  );
  const taxIdByName: Map<string, string> = new Map();

  for (const tax of taxSetup.taxes) {
    taxIdByName.set(
      tax.name,
      await createTax(grpcClients, storeId, tax, references, taxIdByName),
    );
  }

  return references.classIdByName;
}
