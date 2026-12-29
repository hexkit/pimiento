import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import {
  type TaxZone,
  TaxZoneInvalidError,
  type TaxZoneManagementInputPort,
} from '@pimiento/backend-tax-application';
import { TaxZoneAreaEffect as TaxZoneAreaEffectMessage } from '@pimiento/backend-tax-grpc';

import { TaxZoneGrpcFixtures } from '../fixtures/TaxZoneGrpcFixtures.js';
import { TaxZoneGrpcService } from './TaxZoneGrpcService.js';

describe(TaxZoneGrpcService, () => {
  let taxZoneManagementInputPortMock: Mocked<
    Pick<
      TaxZoneManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let taxZoneGrpcService: TaxZoneGrpcService;

  beforeAll(() => {
    taxZoneManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxZoneGrpcService = new TaxZoneGrpcService(
      taxZoneManagementInputPortMock as unknown as TaxZoneManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having valid messages', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxZoneManagementInputPortMock.createMany.mockResolvedValueOnce([
            TaxZoneGrpcFixtures.taxZone,
          ]);

          result = await taxZoneGrpcService.createMany({
            request: {
              storeId: TaxZoneGrpcFixtures.taxZone.storeId,
              taxZones: [TaxZoneGrpcFixtures.createTaxZone],
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxZoneManagementInputPort.createMany()', () => {
          expect(
            taxZoneManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxZoneGrpcFixtures.taxZone.storeId,
            [TaxZoneGrpcFixtures.taxZoneToCreate],
          );
        });

        it('should return the taxZones', () => {
          expect(result).toStrictEqual({
            taxZones: [TaxZoneGrpcFixtures.taxZoneMessage],
          });
        });
      });
    });

    describe('having an invalid message', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxZoneGrpcService.createMany({
              request: {
                storeId: TaxZoneGrpcFixtures.taxZone.storeId,
                taxZones: [
                  {
                    ...TaxZoneGrpcFixtures.createTaxZone,
                    areas: [
                      {
                        countryCode: 'ES',
                        effect:
                          TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_UNSPECIFIED,
                      },
                    ],
                  },
                ],
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call taxZoneManagementInputPort.createMany()', () => {
          expect(
            taxZoneManagementInputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxZoneInvalidError', () => {
          expect(TaxZoneInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await taxZoneGrpcService.deleteMany({
          request: {
            ids: [TaxZoneGrpcFixtures.taxZone.id],
            storeId: TaxZoneGrpcFixtures.taxZone.storeId,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxZoneManagementInputPort.deleteMany()', () => {
        expect(
          taxZoneManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith({
          ids: [TaxZoneGrpcFixtures.taxZone.id],
          storeId: TaxZoneGrpcFixtures.taxZone.storeId,
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });
  });

  describe('.findMany', () => {
    describe('having filters and a pagination', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxZoneManagementInputPortMock.findMany.mockResolvedValueOnce([
            TaxZoneGrpcFixtures.taxZone,
          ]);

          result = await taxZoneGrpcService.findMany({
            request: {
              filters: {
                ids: [],
                nameLike: 'iva',
                storeIds: [TaxZoneGrpcFixtures.taxZone.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxZoneManagementInputPort.findMany()', () => {
          expect(
            taxZoneManagementInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: undefined,
              nameLike: 'iva',
              storeIds: [TaxZoneGrpcFixtures.taxZone.storeId],
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should return the taxZones', () => {
          expect(result).toStrictEqual({
            taxZones: [TaxZoneGrpcFixtures.taxZoneMessage],
          });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, TaxZone | null, unknown]>([
      [
        'a match',
        TaxZoneGrpcFixtures.taxZone,
        { taxZone: TaxZoneGrpcFixtures.taxZoneMessage },
      ],
      ['no match', null, {}],
    ])(
      'having %s',
      (_: string, taxZoneFixture: TaxZone | null, expected: unknown) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxZoneManagementInputPortMock.findOne.mockResolvedValueOnce(
              taxZoneFixture,
            );

            result = await taxZoneGrpcService.findOne({ request: {} });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxZoneManagementInputPort.findOne()', () => {
            expect(
              taxZoneManagementInputPortMock.findOne,
            ).toHaveBeenCalledExactlyOnceWith({
              filters: {
                ids: undefined,
                nameLike: undefined,
                storeIds: undefined,
              },
              pagination: undefined,
            });
          });

          it('should return the response', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });

  describe('.update', () => {
    describe('having new values', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxZoneManagementInputPortMock.update.mockResolvedValueOnce(
            TaxZoneGrpcFixtures.taxZone,
          );

          result = await taxZoneGrpcService.update({
            request: {
              areas: { values: TaxZoneGrpcFixtures.createTaxZone.areas },
              id: TaxZoneGrpcFixtures.taxZone.id,
              storeId: TaxZoneGrpcFixtures.taxZone.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxZoneManagementInputPort.update()', () => {
          expect(
            taxZoneManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            areas: TaxZoneGrpcFixtures.taxZoneToCreate.areas,
            id: TaxZoneGrpcFixtures.taxZone.id,
            name: undefined,
            storeId: TaxZoneGrpcFixtures.taxZone.storeId,
          });
        });

        it('should return the taxZone', () => {
          expect(result).toStrictEqual({
            taxZone: TaxZoneGrpcFixtures.taxZoneMessage,
          });
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxZoneManagementInputPortMock.update.mockResolvedValueOnce(
            TaxZoneGrpcFixtures.taxZone,
          );

          result = await taxZoneGrpcService.update({
            request: {
              id: TaxZoneGrpcFixtures.taxZone.id,
              name: 'Name',
              storeId: TaxZoneGrpcFixtures.taxZone.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxZoneManagementInputPort.update()', () => {
          expect(
            taxZoneManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            areas: undefined,
            id: TaxZoneGrpcFixtures.taxZone.id,
            name: 'Name',
            storeId: TaxZoneGrpcFixtures.taxZone.storeId,
          });
        });

        it('should return the taxZone', () => {
          expect(result).toStrictEqual({
            taxZone: TaxZoneGrpcFixtures.taxZoneMessage,
          });
        });
      });
    });

    describe('having an invalid message', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxZoneGrpcService.update({
              request: {
                areas: {
                  values: [
                    {
                      countryCode: 'ES',
                      effect:
                        TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_UNSPECIFIED,
                    },
                  ],
                },
                id: TaxZoneGrpcFixtures.taxZone.id,
                storeId: TaxZoneGrpcFixtures.taxZone.storeId,
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a TaxZoneInvalidError', () => {
          expect(TaxZoneInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
