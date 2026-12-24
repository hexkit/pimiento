import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ServiceZoneFixtures } from '../../../serviceZones/application/fixtures/ServiceZoneFixtures.js';
import { ServiceZoneFindQuery } from '../../../serviceZones/application/models/ServiceZoneFindQuery.js';
import { ServiceZoneNotFoundError } from '../../../serviceZones/application/models/ServiceZoneNotFoundError.js';
import { type ServiceZonePersistenceOutputPort } from '../../../serviceZones/application/ports/ServiceZonePersistenceOutputPort.js';
import { ShippingProfileFixtures } from '../../../shippingProfiles/application/fixtures/ShippingProfileFixtures.js';
import { ShippingProfileFindQuery } from '../../../shippingProfiles/application/models/ShippingProfileFindQuery.js';
import { ShippingProfileNotFoundError } from '../../../shippingProfiles/application/models/ShippingProfileNotFoundError.js';
import { type ShippingProfilePersistenceOutputPort } from '../../../shippingProfiles/application/ports/ShippingProfilePersistenceOutputPort.js';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.js';
import { ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import { ShippingOptionNotFoundError } from '../models/ShippingOptionNotFoundError.js';
import { type ShippingOptionPersistenceOutputPort } from '../ports/ShippingOptionPersistenceOutputPort.js';
import { ShippingOptionScopeService } from './ShippingOptionScopeService.js';

describe(ShippingOptionScopeService, () => {
  let serviceZonePersistenceOutputPortMock: Mocked<ServiceZonePersistenceOutputPort>;
  let shippingOptionPersistenceOutputPortMock: Mocked<ShippingOptionPersistenceOutputPort>;
  let shippingProfilePersistenceOutputPortMock: Mocked<ShippingProfilePersistenceOutputPort>;
  let shippingOptionScopeService: ShippingOptionScopeService;

  beforeAll(() => {
    serviceZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };
    shippingOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    shippingProfilePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    shippingOptionScopeService = new ShippingOptionScopeService(
      serviceZonePersistenceOutputPortMock,
      shippingOptionPersistenceOutputPortMock,
      shippingProfilePersistenceOutputPortMock,
    );
  });

  describe('.assertServiceZonesOfStore', () => {
    describe('having a service zone of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          serviceZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            ServiceZoneFixtures.any,
          ]);

          result = await shippingOptionScopeService.assertServiceZonesOfStore(
            ShippingOptionFixtures.any.storeId,
            [ShippingOptionFixtures.any.serviceZoneId],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find them within their parents', () => {
          expect(
            serviceZonePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              filters: {
                ids: [ShippingOptionFixtures.any.serviceZoneId],
                storeIds: [ShippingOptionFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the expected result', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and none is found', () => {
        let thrown: unknown;

        beforeAll(async () => {
          serviceZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );

          try {
            await shippingOptionScopeService.assertServiceZonesOfStore(
              ShippingOptionFixtures.any.storeId,
              [ShippingOptionFixtures.any.serviceZoneId],
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ServiceZoneNotFoundError', () => {
          expect(ServiceZoneNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe.each<
      [
        string,
        Parameters<ShippingOptionScopeService['assertServiceZonesOfStore']>,
      ]
    >([
      [
        'a malformed store id',
        ['not-a-uuid', [ShippingOptionFixtures.any.serviceZoneId]],
      ],
      [
        'a malformed service zone id',
        [ShippingOptionFixtures.any.storeId, ['not-a-uuid']],
      ],
    ])(
      'having %s',
      (
        _: string,
        argumentsFixture: Parameters<
          ShippingOptionScopeService['assertServiceZonesOfStore']
        >,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await shippingOptionScopeService.assertServiceZonesOfStore(
                ...argumentsFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a ServiceZoneNotFoundError', () => {
            expect(ServiceZoneNotFoundError.is(thrown)).toBe(true);
          });

          it('should not search', () => {
            expect(
              serviceZonePersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );
  });

  describe('.assertShippingProfilesOfStore', () => {
    describe('having a shipping profile of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingProfileFixtures.any],
          );

          result =
            await shippingOptionScopeService.assertShippingProfilesOfStore(
              ShippingOptionFixtures.any.storeId,
              [ShippingOptionFixtures.any.shippingProfileId],
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find them within their parents', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ShippingProfileFindQuery({
              filters: {
                ids: [ShippingOptionFixtures.any.shippingProfileId],
                storeIds: [ShippingOptionFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the expected result', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and none is found', () => {
        let thrown: unknown;

        beforeAll(async () => {
          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );

          try {
            await shippingOptionScopeService.assertShippingProfilesOfStore(
              ShippingOptionFixtures.any.storeId,
              [ShippingOptionFixtures.any.shippingProfileId],
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ShippingProfileNotFoundError', () => {
          expect(ShippingProfileNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe.each<
      [
        string,
        Parameters<ShippingOptionScopeService['assertShippingProfilesOfStore']>,
      ]
    >([
      [
        'a malformed store id',
        ['not-a-uuid', [ShippingOptionFixtures.any.shippingProfileId]],
      ],
      [
        'a malformed shipping profile id',
        [ShippingOptionFixtures.any.storeId, ['not-a-uuid']],
      ],
    ])(
      'having %s',
      (
        _: string,
        argumentsFixture: Parameters<
          ShippingOptionScopeService['assertShippingProfilesOfStore']
        >,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await shippingOptionScopeService.assertShippingProfilesOfStore(
                ...argumentsFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a ShippingProfileNotFoundError', () => {
            expect(ShippingProfileNotFoundError.is(thrown)).toBe(true);
          });

          it('should not search', () => {
            expect(
              shippingProfilePersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );
  });

  describe('.findShippingOptionsOfShippingProfile', () => {
    describe('having a shipping option of the shipping profile', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );

          result =
            await shippingOptionScopeService.findShippingOptionsOfShippingProfile(
              ShippingOptionFixtures.any.storeId,
              ShippingOptionFixtures.any.shippingProfileId,
              [ShippingOptionFixtures.any.id],
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find them within their parents', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ShippingOptionFindQuery({
              filters: {
                ids: [ShippingOptionFixtures.any.id],
                shippingProfileIds: [
                  ShippingOptionFixtures.any.shippingProfileId,
                ],
                storeIds: [ShippingOptionFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return the expected result', () => {
          expect(result).toStrictEqual([ShippingOptionFixtures.any]);
        });
      });

      describe('when called, and none is found', () => {
        let thrown: unknown;

        beforeAll(async () => {
          shippingOptionPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );

          try {
            await shippingOptionScopeService.findShippingOptionsOfShippingProfile(
              ShippingOptionFixtures.any.storeId,
              ShippingOptionFixtures.any.shippingProfileId,
              [ShippingOptionFixtures.any.id],
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ShippingOptionNotFoundError', () => {
          expect(ShippingOptionNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe.each<
      [
        string,
        Parameters<
          ShippingOptionScopeService['findShippingOptionsOfShippingProfile']
        >,
      ]
    >([
      [
        'a malformed store id',
        [
          'not-a-uuid',
          ShippingOptionFixtures.any.shippingProfileId,
          [ShippingOptionFixtures.any.id],
        ],
      ],
      [
        'a malformed shipping profile id',
        [
          ShippingOptionFixtures.any.storeId,
          'not-a-uuid',
          [ShippingOptionFixtures.any.id],
        ],
      ],
      [
        'a malformed shipping option id',
        [
          ShippingOptionFixtures.any.storeId,
          ShippingOptionFixtures.any.shippingProfileId,
          ['not-a-uuid'],
        ],
      ],
    ])(
      'having %s',
      (
        _: string,
        argumentsFixture: Parameters<
          ShippingOptionScopeService['findShippingOptionsOfShippingProfile']
        >,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await shippingOptionScopeService.findShippingOptionsOfShippingProfile(
                ...argumentsFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a ShippingOptionNotFoundError', () => {
            expect(ShippingOptionNotFoundError.is(thrown)).toBe(true);
          });

          it('should not search', () => {
            expect(
              shippingOptionPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );
  });
});
