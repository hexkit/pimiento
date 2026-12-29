import { type TaxEffect as HttpTaxEffect } from '@pimiento/backend-http';
import { TaxEffect } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_EFFECT_BY_HTTP_TAX_EFFECT: Readonly<
  Record<HttpTaxEffect, TaxEffect>
> = {
  charge: TaxEffect.TAX_EFFECT_CHARGE,
  report: TaxEffect.TAX_EFFECT_REPORT,
  withhold: TaxEffect.TAX_EFFECT_WITHHOLD,
};
