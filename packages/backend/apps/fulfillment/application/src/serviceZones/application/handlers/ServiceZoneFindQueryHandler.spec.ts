import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import { type ServiceZonePersistenceOutputPort } from '../ports/ServiceZonePersistenceOutputPort.js';
import { ServiceZoneFindQueryHandler } from './ServiceZoneFindQueryHandler.js';

describe(ServiceZoneFindQueryHandler, () => {
  let serviceZonePersistenceOutputPortMock: Mocked<ServiceZonePersistenceOutputPort>;
  let serviceZoneFindQueryHandler: ServiceZoneFindQueryHandler;

  beforeAll(() => {
    serviceZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      search: vitest.fn(),
    };

    serviceZoneFindQueryHandler = new ServiceZoneFindQueryHandler(
      serviceZonePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('when called', () => {
      let queryFixture: ServiceZoneFindQuery;
      let serviceZonesFixture: ServiceZone[];
      let result: unknown;

      beforeAll(async () => {
        queryFixture = new ServiceZoneFindQuery({
          ids: ['10000000-0000-4000-8000-000000000001'],
        });
        serviceZonesFixture = [
          {
            fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
            id: '10000000-0000-4000-8000-000000000001',
            name: 'Iberia',
          },
        ];

        serviceZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
          serviceZonesFixture,
        );

        result = await serviceZoneFindQueryHandler.handle(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serviceZonePersistenceOutputPort.findMany()', () => {
        expect(
          serviceZonePersistenceOutputPortMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith(queryFixture);
      });

      it('should return the service zones', () => {
        expect(result).toBe(serviceZonesFixture);
      });
    });
  });
});
