import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { type ProductTerm } from '../models/ProductTerm.ts';

export function buildProductTermChoices(
  terms: readonly ProductTerm[],
): SelectChoice[] {
  return terms.map(({ id, value }: ProductTerm): SelectChoice => ({
    label: value,
    value: id,
  }));
}
