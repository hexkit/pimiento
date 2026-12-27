import { TaxZoneAreaEffect } from '@pimiento/backend-tax-application';
import { TaxZoneAreaEffect as TaxZoneAreaEffectMessage } from '@pimiento/backend-tax-grpc';

export const TAX_ZONE_AREA_EFFECT_MESSAGES: Readonly<
  Record<TaxZoneAreaEffect, TaxZoneAreaEffectMessage>
> = {
  [TaxZoneAreaEffect.exclude]:
    TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_EXCLUDE,
  [TaxZoneAreaEffect.include]:
    TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_INCLUDE,
};
