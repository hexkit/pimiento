import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { createProductCategories } from './createProductCategories.js';

describe(createProductCategories, () => {
  describe('having a category with a child', () => {
    describe('when called', () => {
      let createManyMock: Mock;
      let result: unknown;

      beforeAll(async () => {
        createManyMock = GrpcUnaryMethodFixtures.withResponses(
          {
            productCategories: [
              { handle: 'gear', id: 'gear-id' },
              { handle: 'power', id: 'power-id' },
            ],
          },
          { productCategories: [{ handle: 'backpacks', id: 'backpacks-id' }] },
        );

        result = await createProductCategories(
          {
            productCategory: { createMany: createManyMock },
          } as unknown as GrpcClients,
          'store-id',
          [
            {
              children: [
                {
                  children: [],
                  handle: 'backpacks',
                  name: 'Backpacks',
                  taxClassName: 'Bags',
                },
              ],
              handle: 'gear',
              name: 'Gear',
            },
            { children: [], handle: 'power', name: 'Power' },
          ],
          new Map([['Bags', 'tax-class-id']]),
        );
      });

      it('should create the roots, then the children under their parent, with their tax class', () => {
        expect(readRequests(createManyMock)).toStrictEqual([
          {
            productCategories: [
              {
                handle: 'gear',
                isActive: true,
                isInternal: false,
                name: 'Gear',
                parentCategoryId: undefined,
                rank: 0,
                taxClassId: undefined,
              },
              {
                handle: 'power',
                isActive: true,
                isInternal: false,
                name: 'Power',
                parentCategoryId: undefined,
                rank: 1,
                taxClassId: undefined,
              },
            ],
            storeId: 'store-id',
          },
          {
            productCategories: [
              {
                handle: 'backpacks',
                isActive: true,
                isInternal: false,
                name: 'Backpacks',
                parentCategoryId: 'gear-id',
                rank: 0,
                taxClassId: 'tax-class-id',
              },
            ],
            storeId: 'store-id',
          },
        ]);
      });

      it('should return the identifiers of every level by handle', () => {
        expect(result).toStrictEqual(
          new Map([
            ['gear', 'gear-id'],
            ['power', 'power-id'],
            ['backpacks', 'backpacks-id'],
          ]),
        );
      });
    });
  });
});
