import { TaxEffect as TaxEffectMessage } from '@pimiento/backend-tax-grpc';

import { TaxEffect } from '../../../domain/models/TaxEffect.js';

export const TAX_EFFECT_BY_MESSAGE: ReadonlyMap<TaxEffectMessage, TaxEffect> =
  new Map<TaxEffectMessage, TaxEffect>([
    [TaxEffectMessage.TAX_EFFECT_CHARGE, TaxEffect.charge],
    [TaxEffectMessage.TAX_EFFECT_REPORT, TaxEffect.report],
    [TaxEffectMessage.TAX_EFFECT_WITHHOLD, TaxEffect.withhold],
  ]);
