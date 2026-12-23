import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { FulfillmentSetFixtures } from '../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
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
      findOne: vitest.fn(),
    };

    serviceZoneFindQueryHandler = new ServiceZoneFindQueryHandler(
      serviceZonePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, ServiceZoneFindQuery, ServiceZoneFindQuery]>([
      [
        'no filters',
        new ServiceZoneFindQuery({ filters: {} }),
        new ServiceZoneFindQuery({ filters: {} }),
      ],
      [
        'ids and a pagination',
        new ServiceZoneFindQuery({
          filters: { ids: [ServiceZoneFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
        new ServiceZoneFindQuery({
          filters: { ids: [ServiceZoneFixtures.any.id] },
          pagination: { page: 2, pageSize: 5 },
        }),
      ],
      [
        'ids, one of them not a UUID',
        new ServiceZoneFindQuery({
          filters: { ids: ['not-a-uuid', ServiceZoneFixtures.any.id] },
        }),
        new ServiceZoneFindQuery({
          filters: { ids: [ServiceZoneFixtures.any.id] },
        }),
      ],
      [
        'fulfillmentSetIds, one of them not a UUID',
        new ServiceZoneFindQuery({
          filters: {
            fulfillmentSetIds: [
              'not-a-uuid',
              ServiceZoneFixtures.any.fulfillmentSetId,
            ],
          },
        }),
        new ServiceZoneFindQuery({
          filters: {
            fulfillmentSetIds: [ServiceZoneFixtures.any.fulfillmentSetId],
          },
        }),
      ],
      [
        'storeIds, one of them not a UUID',
        new ServiceZoneFindQuery({
          filters: {
            storeIds: ['not-a-uuid', FulfillmentSetFixtures.any.storeId],
          },
        }),
        new ServiceZoneFindQuery({
          filters: { storeIds: [FulfillmentSetFixtures.any.storeId] },
        }),
      ],
      [
        'a name surrounded by spaces',
        new ServiceZoneFindQuery({ filters: { nameLike: '  Pick  ' } }),
        new ServiceZoneFindQuery({ filters: { nameLike: 'Pick' } }),
      ],
    ])(
      'having %s',
      (
        _: string,
        queryFixture: ServiceZoneFindQuery,
        expectedQuery: ServiceZoneFindQuery,
      ) => {
        describe('when called', () => {
          let entitiesFixture: ServiceZone[];
          let result: unknown;

          beforeAll(async () => {
            entitiesFixture = [ServiceZoneFixtures.any];

            serviceZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
              entitiesFixture,
            );

            result = await serviceZoneFindQueryHandler.handle(queryFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call serviceZonePersistenceOutputPort.findMany()', () => {
            expect(
              serviceZonePersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the result', () => {
            expect(result).toBe(entitiesFixture);
          });
        });
      },
    );

    describe.each<[string, ServiceZoneFindQuery]>([
      ['an empty id list', new ServiceZoneFindQuery({ filters: { ids: [] } })],
      [
        'only ids that are not UUIDs',
        new ServiceZoneFindQuery({ filters: { ids: ['not-a-uuid'] } }),
      ],
      [
        'only storeIds that are not UUIDs',
        new ServiceZoneFindQuery({ filters: { storeIds: ['not-a-uuid'] } }),
      ],
      [
        'only fulfillmentSetIds that are not UUIDs',
        new ServiceZoneFindQuery({
          filters: { fulfillmentSetIds: ['not-a-uuid'] },
        }),
      ],
    ])('having %s', (_: string, queryFixture: ServiceZoneFindQuery) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await serviceZoneFindQueryHandler.handle(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call serviceZonePersistenceOutputPort.findMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<[string, ServiceZoneFindQuery]>([
      [
        'an invalid pagination',
        new ServiceZoneFindQuery({
          filters: {},
          pagination: { page: 0, pageSize: 5 },
        }),
      ],
      [
        'a name of fewer than 3 characters',
        new ServiceZoneFindQuery({ filters: { nameLike: 'Pi' } }),
      ],
    ])('having %s', (_: string, queryFixture: ServiceZoneFindQuery) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await serviceZoneFindQueryHandler.handle(queryFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentFindQueryInvalidError', () => {
          expect(FulfillmentFindQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not call serviceZonePersistenceOutputPort.findMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
