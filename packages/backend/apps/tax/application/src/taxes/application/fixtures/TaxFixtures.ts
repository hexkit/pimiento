import { TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { TaxRelationFixtures } from '../../domain/fixtures/TaxRelationFixtures.js';
import { type Tax } from '../../domain/models/Tax.js';
import { TaxEffect } from '../../domain/models/TaxEffect.js';
import { TaxRoundingLevel } from '../../domain/models/TaxRoundingLevel.js';
import { TaxRoundingMode } from '../../domain/models/TaxRoundingMode.js';
import { TaxScope } from '../../domain/models/TaxScope.js';

export class TaxFixtures {
  public static get another(): Tax {
    return {
      ...TaxFixtures.any,
      id: 'b1000000-0000-4000-8000-000000000002',
      name: 'Excise',
    };
  }

  public static get any(): Tax {
    return {
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      effect: TaxEffect.charge,
      id: 'b1000000-0000-4000-8000-000000000001',
      isNeverIncluded: false,
      name: 'IVA',
      place: TaxPlace.destination,
      relations: [],
      rounding: {
        level: TaxRoundingLevel.line,
        mode: TaxRoundingMode.halfUp,
      },
      scope: TaxScope.line,
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      taxZoneId: 'a1000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-26T00:00:00.000Z'),
    };
  }

  public static get withRelation(): Tax {
    return { ...TaxFixtures.any, relations: [TaxRelationFixtures.any] };
  }

  public static get withScopeOrder(): Tax {
    return { ...TaxFixtures.any, scope: TaxScope.order };
  }
}
