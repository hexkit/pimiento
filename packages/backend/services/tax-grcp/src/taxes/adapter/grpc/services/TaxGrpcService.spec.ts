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
  type Tax,
  TaxEffect,
  TaxInvalidError,
  type TaxManagementInputPort,
  TaxPlace,
} from '@pimiento/backend-tax-application';
import {
  TaxEffect as TaxEffectMessage,
  TaxPlace as TaxPlaceMessage,
} from '@pimiento/backend-tax-grpc';

import { TaxGrpcFixtures } from '../fixtures/TaxGrpcFixtures.js';
import { TaxGrpcService } from './TaxGrpcService.js';

describe(TaxGrpcService, () => {
  let taxManagementInputPortMock: Mocked<
    Pick<
      TaxManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let taxGrpcService: TaxGrpcService;

  beforeAll(() => {
    taxManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxGrpcService = new TaxGrpcService(
      taxManagementInputPortMock as unknown as TaxManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having valid messages', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxManagementInputPortMock.createMany.mockResolvedValueOnce([
            TaxGrpcFixtures.tax,
          ]);

          result = await taxGrpcService.createMany({
            request: {
              storeId: TaxGrpcFixtures.tax.storeId,
              taxes: [TaxGrpcFixtures.createTax],
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxManagementInputPort.createMany()', () => {
          expect(
            taxManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(TaxGrpcFixtures.tax.storeId, [
            TaxGrpcFixtures.taxToCreate,
          ]);
        });

        it('should return the taxes', () => {
          expect(result).toStrictEqual({ taxes: [TaxGrpcFixtures.taxMessage] });
        });
      });
    });

    describe('having an invalid message', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxGrpcService.createMany({
              request: {
                storeId: TaxGrpcFixtures.tax.storeId,
                taxes: [{ ...TaxGrpcFixtures.createTax, rounding: undefined }],
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call taxManagementInputPort.createMany()', () => {
          expect(taxManagementInputPortMock.createMany).not.toHaveBeenCalled();
        });

        it('should throw a TaxInvalidError', () => {
          expect(TaxInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await taxGrpcService.deleteMany({
          request: {
            ids: [TaxGrpcFixtures.tax.id],
            storeId: TaxGrpcFixtures.tax.storeId,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxManagementInputPort.deleteMany()', () => {
        expect(
          taxManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith({
          ids: [TaxGrpcFixtures.tax.id],
          storeId: TaxGrpcFixtures.tax.storeId,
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
          taxManagementInputPortMock.findMany.mockResolvedValueOnce([
            TaxGrpcFixtures.tax,
          ]);

          result = await taxGrpcService.findMany({
            request: {
              filters: {
                ids: [],
                nameLike: 'iva',
                storeIds: [TaxGrpcFixtures.tax.storeId],
                taxZoneIds: [],
              },
              pagination: { page: 1, pageSize: 10 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxManagementInputPort.findMany()', () => {
          expect(
            taxManagementInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: undefined,
              nameLike: 'iva',
              storeIds: [TaxGrpcFixtures.tax.storeId],
              taxZoneIds: undefined,
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should return the taxes', () => {
          expect(result).toStrictEqual({ taxes: [TaxGrpcFixtures.taxMessage] });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, Tax | null, unknown]>([
      ['a match', TaxGrpcFixtures.tax, { tax: TaxGrpcFixtures.taxMessage }],
      ['no match', null, {}],
    ])('having %s', (_: string, taxFixture: Tax | null, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxManagementInputPortMock.findOne.mockResolvedValueOnce(taxFixture);

          result = await taxGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxManagementInputPort.findOne()', () => {
          expect(
            taxManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: undefined,
              nameLike: undefined,
              storeIds: undefined,
              taxZoneIds: undefined,
            },
            pagination: undefined,
          });
        });

        it('should return the response', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having new values', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxManagementInputPortMock.update.mockResolvedValueOnce(
            TaxGrpcFixtures.tax,
          );

          result = await taxGrpcService.update({
            request: {
              effect: TaxEffectMessage.TAX_EFFECT_CHARGE,
              id: TaxGrpcFixtures.tax.id,
              neverIncluded: true,
              place: TaxPlaceMessage.TAX_PLACE_DESTINATION,
              relations: { values: TaxGrpcFixtures.createTax.relations },
              rounding: TaxGrpcFixtures.createTax.rounding,
              storeId: TaxGrpcFixtures.tax.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxManagementInputPort.update()', () => {
          expect(
            taxManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            effect: TaxEffect.charge,
            id: TaxGrpcFixtures.tax.id,
            isNeverIncluded: true,
            name: undefined,
            place: TaxPlace.destination,
            relations: TaxGrpcFixtures.taxToCreate.relations,
            rounding: TaxGrpcFixtures.taxToCreate.rounding,
            storeId: TaxGrpcFixtures.tax.storeId,
            taxZoneId: undefined,
          });
        });

        it('should return the tax', () => {
          expect(result).toStrictEqual({ tax: TaxGrpcFixtures.taxMessage });
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxManagementInputPortMock.update.mockResolvedValueOnce(
            TaxGrpcFixtures.tax,
          );

          result = await taxGrpcService.update({
            request: {
              id: TaxGrpcFixtures.tax.id,
              name: 'Name',
              storeId: TaxGrpcFixtures.tax.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxManagementInputPort.update()', () => {
          expect(
            taxManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            effect: undefined,
            id: TaxGrpcFixtures.tax.id,
            isNeverIncluded: undefined,
            name: 'Name',
            place: undefined,
            relations: undefined,
            rounding: undefined,
            storeId: TaxGrpcFixtures.tax.storeId,
            taxZoneId: undefined,
          });
        });

        it('should return the tax', () => {
          expect(result).toStrictEqual({ tax: TaxGrpcFixtures.taxMessage });
        });
      });
    });

    describe('having an invalid message', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxGrpcService.update({
              request: {
                effect: TaxEffectMessage.TAX_EFFECT_UNSPECIFIED,
                id: TaxGrpcFixtures.tax.id,
                storeId: TaxGrpcFixtures.tax.storeId,
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a TaxInvalidError', () => {
          expect(TaxInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
