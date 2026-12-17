import { type HttpApiForwarding } from '../../http/models/HttpApiForwarding.js';
import { buildScenarioClientAddress } from './buildScenarioClientAddress.js';

export function buildScenarioHttpApiForwarding(
  forwardingSecret: string | undefined,
): HttpApiForwarding | undefined {
  if (forwardingSecret === undefined) {
    return undefined;
  }

  return {
    clientAddress: buildScenarioClientAddress(),
    secret: forwardingSecret,
  };
}
