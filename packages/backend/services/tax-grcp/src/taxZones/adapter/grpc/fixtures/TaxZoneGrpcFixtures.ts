import {
  type TaxZone,
  TaxZoneAreaEffect,
  TaxZonePostalCodeType,
  type TaxZoneToCreate,
} from '@pimiento/backend-tax-application';
import {
  type CreateTaxZone,
  TaxZoneAreaEffect as TaxZoneAreaEffectMessage,
  type TaxZone as TaxZoneMessage,
} from '@pimiento/backend-tax-grpc';

export class TaxZoneGrpcFixtures {
  public static get taxZone(): TaxZone {
    return {
      ...TaxZoneGrpcFixtures.taxZoneToCreate,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c2000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxZoneMessage(): TaxZoneMessage {
    return {
      ...TaxZoneGrpcFixtures.createTaxZone,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c2000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxZoneToCreate(): TaxZoneToCreate {
    return {
      areas: [
        {
          city: 'Madrid',
          countryCode: 'ES',
          effect: TaxZoneAreaEffect.include,
          postalCode: {
            from: '28001',
            to: '28080',
            type: TaxZonePostalCodeType.range,
          },
          provinceCode: 'M',
        },
      ],
      name: 'Madrid',
    };
  }

  public static get createTaxZone(): CreateTaxZone {
    return {
      areas: [
        {
          city: 'Madrid',
          countryCode: 'ES',
          effect: TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_INCLUDE,
          postalCode: {
            $case: 'postalCodeRange',
            postalCodeRange: { from: '28001', to: '28080' },
          },
          provinceCode: 'M',
        },
      ],
      name: 'Madrid',
    };
  }
}
