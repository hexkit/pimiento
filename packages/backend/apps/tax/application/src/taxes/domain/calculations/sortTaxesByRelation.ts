import { type RelatedTax } from '../models/RelatedTax.js';
import { TaxRelationCycleError } from '../models/TaxRelationCycleError.js';

/** Every tax comes after the ones it has a relation to. */
export function sortTaxesByRelation<TTax extends RelatedTax>(
  taxes: readonly TTax[],
): TTax[] {
  const taxById: Map<string, TTax> = new Map(
    taxes.map((tax: TTax): [string, TTax] => [tax.id, tax]),
  );
  const openIds: Set<string> = new Set();
  const sortedTaxes: Set<TTax> = new Set();

  function visit(tax: TTax): void {
    if (sortedTaxes.has(tax)) {
      return;
    }

    if (openIds.has(tax.id)) {
      throw new TaxRelationCycleError();
    }

    openIds.add(tax.id);

    for (const { relatedTaxId } of tax.relations) {
      const relatedTax: TTax | undefined = taxById.get(relatedTaxId);

      if (relatedTax !== undefined) {
        visit(relatedTax);
      }
    }

    sortedTaxes.add(tax);
  }

  for (const tax of taxes) {
    visit(tax);
  }

  return [...sortedTaxes];
}
