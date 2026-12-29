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
  type TaxRequirement,
  TaxRequirementInvalidError,
  type TaxRequirementManagementInputPort,
} from '@pimiento/backend-tax-application';
import {
  TaxRequirementActor as TaxRequirementActorMessage,
  TaxRequirementScope as TaxRequirementScopeMessage,
} from '@pimiento/backend-tax-grpc';

import { TaxRequirementGrpcFixtures } from '../fixtures/TaxRequirementGrpcFixtures.js';
import { TaxRequirementGrpcService } from './TaxRequirementGrpcService.js';

describe(TaxRequirementGrpcService, () => {
  let taxRequirementManagementInputPortMock: Mocked<
    Pick<
      TaxRequirementManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let taxRequirementGrpcService: TaxRequirementGrpcService;

  beforeAll(() => {
    taxRequirementManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxRequirementGrpcService = new TaxRequirementGrpcService(
      taxRequirementManagementInputPortMock as unknown as TaxRequirementManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having valid messages', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxRequirementManagementInputPortMock.createMany.mockResolvedValueOnce(
            [TaxRequirementGrpcFixtures.taxRequirement],
          );

          result = await taxRequirementGrpcService.createMany({
            request: {
              storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
              taxRequirements: [
                TaxRequirementGrpcFixtures.createTaxRequirement,
              ],
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRequirementManagementInputPort.createMany()', () => {
          expect(
            taxRequirementManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxRequirementGrpcFixtures.taxRequirement.storeId,
            [TaxRequirementGrpcFixtures.taxRequirementToCreate],
          );
        });

        it('should return the taxRequirements', () => {
          expect(result).toStrictEqual({
            taxRequirements: [TaxRequirementGrpcFixtures.taxRequirementMessage],
          });
        });
      });
    });

    describe('having an invalid message', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxRequirementGrpcService.createMany({
              request: {
                storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
                taxRequirements: [
                  {
                    ...TaxRequirementGrpcFixtures.createTaxRequirement,
                    scope:
                      TaxRequirementScopeMessage.TAX_REQUIREMENT_SCOPE_UNSPECIFIED,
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

        it('should not call taxRequirementManagementInputPort.createMany()', () => {
          expect(
            taxRequirementManagementInputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxRequirementInvalidError', () => {
          expect(TaxRequirementInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await taxRequirementGrpcService.deleteMany({
          request: {
            ids: [TaxRequirementGrpcFixtures.taxRequirement.id],
            storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxRequirementManagementInputPort.deleteMany()', () => {
        expect(
          taxRequirementManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith({
          ids: [TaxRequirementGrpcFixtures.taxRequirement.id],
          storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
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
          taxRequirementManagementInputPortMock.findMany.mockResolvedValueOnce([
            TaxRequirementGrpcFixtures.taxRequirement,
          ]);

          result = await taxRequirementGrpcService.findMany({
            request: {
              filters: {
                ids: [],
                nameLike: 'iva',
                storeIds: [TaxRequirementGrpcFixtures.taxRequirement.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRequirementManagementInputPort.findMany()', () => {
          expect(
            taxRequirementManagementInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: undefined,
              nameLike: 'iva',
              storeIds: [TaxRequirementGrpcFixtures.taxRequirement.storeId],
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should return the taxRequirements', () => {
          expect(result).toStrictEqual({
            taxRequirements: [TaxRequirementGrpcFixtures.taxRequirementMessage],
          });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, TaxRequirement | null, unknown]>([
      [
        'a match',
        TaxRequirementGrpcFixtures.taxRequirement,
        { taxRequirement: TaxRequirementGrpcFixtures.taxRequirementMessage },
      ],
      ['no match', null, {}],
    ])(
      'having %s',
      (
        _: string,
        taxRequirementFixture: TaxRequirement | null,
        expected: unknown,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxRequirementManagementInputPortMock.findOne.mockResolvedValueOnce(
              taxRequirementFixture,
            );

            result = await taxRequirementGrpcService.findOne({ request: {} });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxRequirementManagementInputPort.findOne()', () => {
            expect(
              taxRequirementManagementInputPortMock.findOne,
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
          taxRequirementManagementInputPortMock.update.mockResolvedValueOnce(
            TaxRequirementGrpcFixtures.taxRequirement,
          );

          result = await taxRequirementGrpcService.update({
            request: {
              id: TaxRequirementGrpcFixtures.taxRequirement.id,
              steps: {
                values: TaxRequirementGrpcFixtures.createTaxRequirement.steps,
              },
              storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRequirementManagementInputPort.update()', () => {
          expect(
            taxRequirementManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: TaxRequirementGrpcFixtures.taxRequirement.id,
            name: undefined,
            steps: TaxRequirementGrpcFixtures.taxRequirementToCreate.steps,
            storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
          });
        });

        it('should return the taxRequirement', () => {
          expect(result).toStrictEqual({
            taxRequirement: TaxRequirementGrpcFixtures.taxRequirementMessage,
          });
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxRequirementManagementInputPortMock.update.mockResolvedValueOnce(
            TaxRequirementGrpcFixtures.taxRequirement,
          );

          result = await taxRequirementGrpcService.update({
            request: {
              id: TaxRequirementGrpcFixtures.taxRequirement.id,
              name: 'Name',
              storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRequirementManagementInputPort.update()', () => {
          expect(
            taxRequirementManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: TaxRequirementGrpcFixtures.taxRequirement.id,
            name: 'Name',
            steps: undefined,
            storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
          });
        });

        it('should return the taxRequirement', () => {
          expect(result).toStrictEqual({
            taxRequirement: TaxRequirementGrpcFixtures.taxRequirementMessage,
          });
        });
      });
    });

    describe('having an invalid message', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxRequirementGrpcService.update({
              request: {
                id: TaxRequirementGrpcFixtures.taxRequirement.id,
                steps: {
                  values: [
                    {
                      actor:
                        TaxRequirementActorMessage.TAX_REQUIREMENT_ACTOR_UNSPECIFIED,
                      name: 'Step',
                    },
                  ],
                },
                storeId: TaxRequirementGrpcFixtures.taxRequirement.storeId,
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a TaxRequirementInvalidError', () => {
          expect(TaxRequirementInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
