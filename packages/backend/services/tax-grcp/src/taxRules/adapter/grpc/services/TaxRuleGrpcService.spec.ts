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
  type TaxRule,
  TaxRuleInvalidError,
  type TaxRuleManagementInputPort,
} from '@pimiento/backend-tax-application';

import { TaxRuleGrpcFixtures } from '../fixtures/TaxRuleGrpcFixtures.js';
import { TaxRuleGrpcService } from './TaxRuleGrpcService.js';

describe(TaxRuleGrpcService, () => {
  let taxRuleManagementInputPortMock: Mocked<
    Pick<
      TaxRuleManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let taxRuleGrpcService: TaxRuleGrpcService;

  beforeAll(() => {
    taxRuleManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxRuleGrpcService = new TaxRuleGrpcService(
      taxRuleManagementInputPortMock as unknown as TaxRuleManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having valid messages', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxRuleManagementInputPortMock.createMany.mockResolvedValueOnce([
            TaxRuleGrpcFixtures.taxRule,
          ]);

          result = await taxRuleGrpcService.createMany({
            request: {
              storeId: TaxRuleGrpcFixtures.taxRule.storeId,
              taxRules: [TaxRuleGrpcFixtures.createTaxRule],
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRuleManagementInputPort.createMany()', () => {
          expect(
            taxRuleManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxRuleGrpcFixtures.taxRule.storeId,
            [TaxRuleGrpcFixtures.taxRuleToCreate],
          );
        });

        it('should return the taxRules', () => {
          expect(result).toStrictEqual({
            taxRules: [TaxRuleGrpcFixtures.taxRuleMessage],
          });
        });
      });
    });

    describe('having an invalid message', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxRuleGrpcService.createMany({
              request: {
                storeId: TaxRuleGrpcFixtures.taxRule.storeId,
                taxRules: [
                  {
                    ...TaxRuleGrpcFixtures.createTaxRule,
                    treatment: undefined,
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

        it('should not call taxRuleManagementInputPort.createMany()', () => {
          expect(
            taxRuleManagementInputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxRuleInvalidError', () => {
          expect(TaxRuleInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await taxRuleGrpcService.deleteMany({
          request: {
            ids: [TaxRuleGrpcFixtures.taxRule.id],
            storeId: TaxRuleGrpcFixtures.taxRule.storeId,
            taxId: TaxRuleGrpcFixtures.taxRule.taxId,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxRuleManagementInputPort.deleteMany()', () => {
        expect(
          taxRuleManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith({
          ids: [TaxRuleGrpcFixtures.taxRule.id],
          storeId: TaxRuleGrpcFixtures.taxRule.storeId,
          taxId: TaxRuleGrpcFixtures.taxRule.taxId,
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
          taxRuleManagementInputPortMock.findMany.mockResolvedValueOnce([
            TaxRuleGrpcFixtures.taxRule,
          ]);

          result = await taxRuleGrpcService.findMany({
            request: {
              filters: {
                ids: [],
                storeIds: [TaxRuleGrpcFixtures.taxRule.storeId],
                taxIds: [],
              },
              pagination: { page: 1, pageSize: 10 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRuleManagementInputPort.findMany()', () => {
          expect(
            taxRuleManagementInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: undefined,
              storeIds: [TaxRuleGrpcFixtures.taxRule.storeId],
              taxIds: undefined,
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should return the taxRules', () => {
          expect(result).toStrictEqual({
            taxRules: [TaxRuleGrpcFixtures.taxRuleMessage],
          });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, TaxRule | null, unknown]>([
      [
        'a match',
        TaxRuleGrpcFixtures.taxRule,
        { taxRule: TaxRuleGrpcFixtures.taxRuleMessage },
      ],
      ['no match', null, {}],
    ])(
      'having %s',
      (_: string, taxRuleFixture: TaxRule | null, expected: unknown) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxRuleManagementInputPortMock.findOne.mockResolvedValueOnce(
              taxRuleFixture,
            );

            result = await taxRuleGrpcService.findOne({ request: {} });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxRuleManagementInputPort.findOne()', () => {
            expect(
              taxRuleManagementInputPortMock.findOne,
            ).toHaveBeenCalledExactlyOnceWith({
              filters: {
                ids: undefined,
                storeIds: undefined,
                taxIds: undefined,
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
          taxRuleManagementInputPortMock.update.mockResolvedValueOnce(
            TaxRuleGrpcFixtures.taxRule,
          );

          result = await taxRuleGrpcService.update({
            request: {
              id: TaxRuleGrpcFixtures.taxRule.id,
              match: TaxRuleGrpcFixtures.createTaxRule.match,
              storeId: TaxRuleGrpcFixtures.taxRule.storeId,
              taxId: TaxRuleGrpcFixtures.taxRule.taxId,
              treatment: TaxRuleGrpcFixtures.createTaxRule.treatment,
              validity: TaxRuleGrpcFixtures.createTaxRule.validity,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRuleManagementInputPort.update()', () => {
          expect(
            taxRuleManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: TaxRuleGrpcFixtures.taxRule.id,
            match: TaxRuleGrpcFixtures.taxRuleToCreate.match,
            name: undefined,
            rank: undefined,
            storeId: TaxRuleGrpcFixtures.taxRule.storeId,
            taxId: TaxRuleGrpcFixtures.taxRule.taxId,
            treatment: TaxRuleGrpcFixtures.taxRuleToCreate.treatment,
            validity: TaxRuleGrpcFixtures.taxRuleToCreate.validity,
          });
        });

        it('should return the taxRule', () => {
          expect(result).toStrictEqual({
            taxRule: TaxRuleGrpcFixtures.taxRuleMessage,
          });
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxRuleManagementInputPortMock.update.mockResolvedValueOnce(
            TaxRuleGrpcFixtures.taxRule,
          );

          result = await taxRuleGrpcService.update({
            request: {
              id: TaxRuleGrpcFixtures.taxRule.id,
              name: 'Name',
              storeId: TaxRuleGrpcFixtures.taxRule.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRuleManagementInputPort.update()', () => {
          expect(
            taxRuleManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: TaxRuleGrpcFixtures.taxRule.id,
            match: undefined,
            name: 'Name',
            rank: undefined,
            storeId: TaxRuleGrpcFixtures.taxRule.storeId,
            taxId: undefined,
            treatment: undefined,
            validity: undefined,
          });
        });

        it('should return the taxRule', () => {
          expect(result).toStrictEqual({
            taxRule: TaxRuleGrpcFixtures.taxRuleMessage,
          });
        });
      });
    });

    describe('having an invalid message', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxRuleGrpcService.update({
              request: {
                id: TaxRuleGrpcFixtures.taxRule.id,
                storeId: TaxRuleGrpcFixtures.taxRule.storeId,
                treatment: {},
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a TaxRuleInvalidError', () => {
          expect(TaxRuleInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
