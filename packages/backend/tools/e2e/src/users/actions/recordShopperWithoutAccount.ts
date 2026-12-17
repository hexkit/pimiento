import { buildScenarioEmail } from '../../scenarios/calculations/buildScenarioEmail.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';

export function recordShopperWithoutAccount(
  world: E2eWorld,
  name: string,
): void {
  if (world.resources.find('shopper', name) !== undefined) {
    throw new Error(
      `"${name}" was already used in this scenario, so it cannot stand for a shopper without an account. Use a new name.`,
    );
  }

  world.resources.record('shopper', name, { email: buildScenarioEmail(name) });
}
