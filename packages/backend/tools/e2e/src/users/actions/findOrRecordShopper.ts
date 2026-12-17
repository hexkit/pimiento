import { buildScenarioEmail } from '../../scenarios/calculations/buildScenarioEmail.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { type ScenarioShopper } from '../models/ScenarioShopper.js';

export function findOrRecordShopper(
  world: E2eWorld,
  name: string,
): ScenarioShopper {
  const recordedShopper: ScenarioShopper | undefined = world.resources.find(
    'shopper',
    name,
  );

  if (recordedShopper !== undefined) {
    return recordedShopper;
  }

  const shopper: ScenarioShopper = { email: buildScenarioEmail(name) };

  world.resources.record('shopper', name, shopper);

  return shopper;
}
