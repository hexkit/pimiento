import {
  type TaxClass,
  type TaxClassToCreate,
} from '@pimiento/backend-tax-application';
import {
  type CreateTaxClass,
  type TaxClass as TaxClassMessage,
} from '@pimiento/backend-tax-grpc';

export class TaxClassGrpcFixtures {
  public static get taxClass(): TaxClass {
    return {
      ...TaxClassGrpcFixtures.taxClassToCreate,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c1000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxClassMessage(): TaxClassMessage {
    return {
      ...TaxClassGrpcFixtures.createTaxClass,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c1000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxClassToCreate(): TaxClassToCreate {
    return { name: 'Books' };
  }

  public static get createTaxClass(): CreateTaxClass {
    return { name: 'Books' };
  }
}
