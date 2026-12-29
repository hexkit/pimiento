import { type TaxZoneAreaEffect as HttpTaxZoneAreaEffect } from '@pimiento/backend-http';
import { TaxZoneAreaEffect } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_ZONE_AREA_EFFECT_BY_HTTP_TAX_ZONE_AREA_EFFECT: Readonly<
  Record<HttpTaxZoneAreaEffect, TaxZoneAreaEffect>
> = {
  exclude: TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_EXCLUDE,
  include: TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_INCLUDE,
};
