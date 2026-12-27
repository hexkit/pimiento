import { TaxEffect } from '@pimiento/backend-tax-application';
import { TaxEffect as TaxEffectMessage } from '@pimiento/backend-tax-grpc';

export const TAX_EFFECT_MESSAGES: Readonly<
  Record<TaxEffect, TaxEffectMessage>
> = {
  [TaxEffect.charge]: TaxEffectMessage.TAX_EFFECT_CHARGE,
  [TaxEffect.report]: TaxEffectMessage.TAX_EFFECT_REPORT,
  [TaxEffect.withhold]: TaxEffectMessage.TAX_EFFECT_WITHHOLD,
};
