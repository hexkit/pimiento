import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type ScenarioTaxItem } from '../models/ScenarioTaxItem.js';
import { type TaxItemKind } from '../models/TaxItemKind.js';

export function recordTaxItem(
  world: E2eWorld,
  taxItemKind: TaxItemKind,
  taxItemAlias: string,
  { id, storeId }: ScenarioTaxItem,
): void {
  world.resources.record(taxItemKind.resourceKind, taxItemAlias, {
    id,
    storeId,
  });
}
