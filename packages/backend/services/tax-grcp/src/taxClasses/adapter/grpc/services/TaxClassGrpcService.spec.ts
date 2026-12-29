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
  type TaxClass,
  type TaxClassManagementInputPort,
} from '@pimiento/backend-tax-application';

import { TaxClassGrpcFixtures } from '../fixtures/TaxClassGrpcFixtures.js';
import { TaxClassGrpcService } from './TaxClassGrpcService.js';

describe(TaxClassGrpcService, () => {
  let taxClassManagementInputPortMock: Mocked<
    Pick<
      TaxClassManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let taxClassGrpcService: TaxClassGrpcService;

  beforeAll(() => {
    taxClassManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxClassGrpcService = new TaxClassGrpcService(
      taxClassManagementInputPortMock as unknown as TaxClassManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having valid messages', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxClassManagementInputPortMock.createMany.mockResolvedValueOnce([
            TaxClassGrpcFixtures.taxClass,
          ]);

          result = await taxClassGrpcService.createMany({
            request: {
              storeId: TaxClassGrpcFixtures.taxClass.storeId,
              taxClasses: [TaxClassGrpcFixtures.createTaxClass],
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxClassManagementInputPort.createMany()', () => {
          expect(
            taxClassManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxClassGrpcFixtures.taxClass.storeId,
            [TaxClassGrpcFixtures.taxClassToCreate],
          );
        });

        it('should return the taxClasses', () => {
          expect(result).toStrictEqual({
            taxClasses: [TaxClassGrpcFixtures.taxClassMessage],
          });
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await taxClassGrpcService.deleteMany({
          request: {
            ids: [TaxClassGrpcFixtures.taxClass.id],
            storeId: TaxClassGrpcFixtures.taxClass.storeId,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxClassManagementInputPort.deleteMany()', () => {
        expect(
          taxClassManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith({
          ids: [TaxClassGrpcFixtures.taxClass.id],
          storeId: TaxClassGrpcFixtures.taxClass.storeId,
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
          taxClassManagementInputPortMock.findMany.mockResolvedValueOnce([
            TaxClassGrpcFixtures.taxClass,
          ]);

          result = await taxClassGrpcService.findMany({
            request: {
              filters: {
                ids: [],
                nameLike: 'boo',
                storeIds: [TaxClassGrpcFixtures.taxClass.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxClassManagementInputPort.findMany()', () => {
          expect(
            taxClassManagementInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: undefined,
              nameLike: 'boo',
              storeIds: [TaxClassGrpcFixtures.taxClass.storeId],
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should return the taxClasses', () => {
          expect(result).toStrictEqual({
            taxClasses: [TaxClassGrpcFixtures.taxClassMessage],
          });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, TaxClass | null, unknown]>([
      [
        'a match',
        TaxClassGrpcFixtures.taxClass,
        { taxClass: TaxClassGrpcFixtures.taxClassMessage },
      ],
      ['no match', null, {}],
    ])(
      'having %s',
      (_: string, taxClassFixture: TaxClass | null, expected: unknown) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxClassManagementInputPortMock.findOne.mockResolvedValueOnce(
              taxClassFixture,
            );

            result = await taxClassGrpcService.findOne({ request: {} });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxClassManagementInputPort.findOne()', () => {
            expect(
              taxClassManagementInputPortMock.findOne,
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
          taxClassManagementInputPortMock.update.mockResolvedValueOnce(
            TaxClassGrpcFixtures.taxClass,
          );

          result = await taxClassGrpcService.update({
            request: {
              id: TaxClassGrpcFixtures.taxClass.id,
              name: 'Novels',
              storeId: TaxClassGrpcFixtures.taxClass.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxClassManagementInputPort.update()', () => {
          expect(
            taxClassManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: TaxClassGrpcFixtures.taxClass.id,
            name: 'Novels',
            storeId: TaxClassGrpcFixtures.taxClass.storeId,
          });
        });

        it('should return the taxClass', () => {
          expect(result).toStrictEqual({
            taxClass: TaxClassGrpcFixtures.taxClassMessage,
          });
        });
      });
    });
  });
});
