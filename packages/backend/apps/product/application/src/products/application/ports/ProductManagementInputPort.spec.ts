import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { type UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { ClassifiedProductFixtures } from '../fixtures/ClassifiedProductFixtures.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { UpdateProductCommandFixtures } from '../fixtures/UpdateProductCommandFixtures.js';
import { CreateManyProductCommand } from '../models/CreateManyProductCommand.js';
import { DeleteManyProductCommand } from '../models/DeleteManyProductCommand.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import { ProductNotFoundError } from '../models/ProductNotFoundError.js';
import { type ProductToUpdate } from '../models/ProductToUpdate.js';
import { UpdateProductCommand } from '../models/UpdateProductCommand.js';
import { ProductManagementInputPort } from './ProductManagementInputPort.js';

describe(ProductManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let productManagementInputPort: ProductManagementInputPort;

  beforeAll(() => {
    commandBusMock = { send: vitest.fn() };
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    uuidV4GeneratorMock = { generate: vitest.fn() };

    productManagementInputPort = new ProductManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two products', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(ProductFixtures.any.id)
            .mockReturnValueOnce('image')
            .mockReturnValueOnce('engraving')
            .mockReturnValueOnce('initials')
            .mockReturnValueOnce(ProductFixtures.withRequiredFieldsOnly.id);
          queryBusMock.send.mockResolvedValueOnce([
            ClassifiedProductFixtures.withRequiredFieldsOnly,
            ClassifiedProductFixtures.any,
          ]);

          result = await productManagementInputPort.createMany({
            products: [
              {
                categoryIds: ProductFixtures.any.categoryIds,
                description: ProductFixtures.any.description,
                handle: 'custom',
                height: ProductFixtures.any.height,
                hsCode: ProductFixtures.any.hsCode,
                imageUrls: ['https://a.example'],
                length: ProductFixtures.any.length,
                material: ProductFixtures.any.material,
                midCode: ProductFixtures.any.midCode,
                options: [
                  { kind: 'existing', optionId: 'size', valueIds: ['s'] },
                  {
                    kind: 'exclusive',
                    title: 'Engraving',
                    values: ['Initials'],
                  },
                ],
                originCountry: ProductFixtures.any.originCountry,
                shippingProfileId: ProductFixtures.any.shippingProfileId,
                status: ProductFixtures.any.status,
                subtitle: ProductFixtures.any.subtitle,
                tagIds: ProductFixtures.any.tagIds,
                thumbnail: ProductFixtures.any.thumbnail,
                title: ProductFixtures.any.title,
                typeId: ProductFixtures.any.typeId,
                weight: ProductFixtures.any.weight,
                width: ProductFixtures.any.width,
              },
              {
                categoryIds: ProductFixtures.withRequiredFieldsOnly.categoryIds,
                description: ProductFixtures.withRequiredFieldsOnly.description,
                handle: null,
                height: ProductFixtures.withRequiredFieldsOnly.height,
                hsCode: ProductFixtures.withRequiredFieldsOnly.hsCode,
                imageUrls: [],
                length: ProductFixtures.withRequiredFieldsOnly.length,
                material: ProductFixtures.withRequiredFieldsOnly.material,
                midCode: ProductFixtures.withRequiredFieldsOnly.midCode,
                options: [],
                originCountry:
                  ProductFixtures.withRequiredFieldsOnly.originCountry,
                shippingProfileId:
                  ProductFixtures.withRequiredFieldsOnly.shippingProfileId,
                status: ProductFixtures.withRequiredFieldsOnly.status,
                subtitle: ProductFixtures.withRequiredFieldsOnly.subtitle,
                tagIds: ProductFixtures.withRequiredFieldsOnly.tagIds,
                thumbnail: ProductFixtures.withRequiredFieldsOnly.thumbnail,
                title: ProductFixtures.withRequiredFieldsOnly.title,
                typeId: ProductFixtures.withRequiredFieldsOnly.typeId,
                weight: ProductFixtures.withRequiredFieldsOnly.weight,
                width: ProductFixtures.withRequiredFieldsOnly.width,
              },
            ],
            storeId: ProductFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateMany command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyProductCommand({
              products: [
                {
                  categoryIds: ProductFixtures.any.categoryIds,
                  description: ProductFixtures.any.description,
                  handle: 'custom',
                  height: ProductFixtures.any.height,
                  hsCode: ProductFixtures.any.hsCode,
                  id: ProductFixtures.any.id,
                  images: [{ id: 'image', url: 'https://a.example' }],
                  length: ProductFixtures.any.length,
                  material: ProductFixtures.any.material,
                  midCode: ProductFixtures.any.midCode,
                  options: [
                    { kind: 'existing', optionId: 'size', valueIds: ['s'] },
                    {
                      id: 'engraving',
                      kind: 'exclusive',
                      title: 'Engraving',
                      values: [{ id: 'initials', value: 'Initials' }],
                    },
                  ],
                  originCountry: ProductFixtures.any.originCountry,
                  shippingProfileId: ProductFixtures.any.shippingProfileId,
                  status: ProductFixtures.any.status,
                  subtitle: ProductFixtures.any.subtitle,
                  tagIds: ProductFixtures.any.tagIds,
                  thumbnail: ProductFixtures.any.thumbnail,
                  title: ProductFixtures.any.title,
                  typeId: ProductFixtures.any.typeId,
                  weight: ProductFixtures.any.weight,
                  width: ProductFixtures.any.width,
                },
                {
                  categoryIds:
                    ProductFixtures.withRequiredFieldsOnly.categoryIds,
                  description:
                    ProductFixtures.withRequiredFieldsOnly.description,
                  handle: 'gift-box',
                  height: ProductFixtures.withRequiredFieldsOnly.height,
                  hsCode: ProductFixtures.withRequiredFieldsOnly.hsCode,
                  id: ProductFixtures.withRequiredFieldsOnly.id,
                  images: [],
                  length: ProductFixtures.withRequiredFieldsOnly.length,
                  material: ProductFixtures.withRequiredFieldsOnly.material,
                  midCode: ProductFixtures.withRequiredFieldsOnly.midCode,
                  options: [],
                  originCountry:
                    ProductFixtures.withRequiredFieldsOnly.originCountry,
                  shippingProfileId:
                    ProductFixtures.withRequiredFieldsOnly.shippingProfileId,
                  status: ProductFixtures.withRequiredFieldsOnly.status,
                  subtitle: ProductFixtures.withRequiredFieldsOnly.subtitle,
                  tagIds: ProductFixtures.withRequiredFieldsOnly.tagIds,
                  thumbnail: ProductFixtures.withRequiredFieldsOnly.thumbnail,
                  title: ProductFixtures.withRequiredFieldsOnly.title,
                  typeId: ProductFixtures.withRequiredFieldsOnly.typeId,
                  weight: ProductFixtures.withRequiredFieldsOnly.weight,
                  width: ProductFixtures.withRequiredFieldsOnly.width,
                },
              ],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        it('should find the products by id', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: {
                ids: [
                  ProductFixtures.any.id,
                  ProductFixtures.withRequiredFieldsOnly.id,
                ],
              },
            }),
          );
        });

        it('should return the products in the order of the request', () => {
          expect(result).toStrictEqual([
            ClassifiedProductFixtures.any,
            ClassifiedProductFixtures.withRequiredFieldsOnly,
          ]);
        });
      });

      describe('when called, and the command bus rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('command bus rejected');
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(ProductFixtures.any.id)
            .mockReturnValueOnce('image')
            .mockReturnValueOnce('engraving')
            .mockReturnValueOnce('initials')
            .mockReturnValueOnce(ProductFixtures.withRequiredFieldsOnly.id);
          commandBusMock.send.mockRejectedValueOnce(errorFixture);

          try {
            await productManagementInputPort.createMany({
              products: [
                {
                  categoryIds: ProductFixtures.any.categoryIds,
                  description: ProductFixtures.any.description,
                  handle: 'custom',
                  height: ProductFixtures.any.height,
                  hsCode: ProductFixtures.any.hsCode,
                  imageUrls: ['https://a.example'],
                  length: ProductFixtures.any.length,
                  material: ProductFixtures.any.material,
                  midCode: ProductFixtures.any.midCode,
                  options: [
                    { kind: 'existing', optionId: 'size', valueIds: ['s'] },
                    {
                      kind: 'exclusive',
                      title: 'Engraving',
                      values: ['Initials'],
                    },
                  ],
                  originCountry: ProductFixtures.any.originCountry,
                  shippingProfileId: ProductFixtures.any.shippingProfileId,
                  status: ProductFixtures.any.status,
                  subtitle: ProductFixtures.any.subtitle,
                  tagIds: ProductFixtures.any.tagIds,
                  thumbnail: ProductFixtures.any.thumbnail,
                  title: ProductFixtures.any.title,
                  typeId: ProductFixtures.any.typeId,
                  weight: ProductFixtures.any.weight,
                  width: ProductFixtures.any.width,
                },
                {
                  categoryIds:
                    ProductFixtures.withRequiredFieldsOnly.categoryIds,
                  description:
                    ProductFixtures.withRequiredFieldsOnly.description,
                  handle: null,
                  height: ProductFixtures.withRequiredFieldsOnly.height,
                  hsCode: ProductFixtures.withRequiredFieldsOnly.hsCode,
                  imageUrls: [],
                  length: ProductFixtures.withRequiredFieldsOnly.length,
                  material: ProductFixtures.withRequiredFieldsOnly.material,
                  midCode: ProductFixtures.withRequiredFieldsOnly.midCode,
                  options: [],
                  originCountry:
                    ProductFixtures.withRequiredFieldsOnly.originCountry,
                  shippingProfileId:
                    ProductFixtures.withRequiredFieldsOnly.shippingProfileId,
                  status: ProductFixtures.withRequiredFieldsOnly.status,
                  subtitle: ProductFixtures.withRequiredFieldsOnly.subtitle,
                  tagIds: ProductFixtures.withRequiredFieldsOnly.tagIds,
                  thumbnail: ProductFixtures.withRequiredFieldsOnly.thumbnail,
                  title: ProductFixtures.withRequiredFieldsOnly.title,
                  typeId: ProductFixtures.withRequiredFieldsOnly.typeId,
                  weight: ProductFixtures.withRequiredFieldsOnly.weight,
                  width: ProductFixtures.withRequiredFieldsOnly.width,
                },
              ],
              storeId: ProductFixtures.any.storeId,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the command error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not send a query', () => {
          expect(queryBusMock.send).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productManagementInputPort.deleteMany({
            ids: [ProductFixtures.any.id],
            storeId: ProductFixtures.any.storeId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a DeleteMany command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteManyProductCommand({
              ids: [ProductFixtures.any.id],
              storeId: ProductFixtures.any.storeId,
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having a query', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            ClassifiedProductFixtures.any,
          ]);

          result = await productManagementInputPort.findMany(
            new ProductFindQuery({
              filters: { ids: [ProductFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the query', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: { ids: [ProductFixtures.any.id] },
            }),
          );
        });

        it('should return the products', () => {
          expect(result).toStrictEqual([ClassifiedProductFixtures.any]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      describe('when called, and the query answers two matches', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            ClassifiedProductFixtures.any,
            ClassifiedProductFixtures.withRequiredFieldsOnly,
          ]);

          result = await productManagementInputPort.findOne(
            new ProductFindQuery({
              filters: { ids: [ProductFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match', () => {
          expect(result).toStrictEqual(ClassifiedProductFixtures.any);
        });
      });

      describe('when called, and the query answers nothing', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);

          result = await productManagementInputPort.findOne(
            new ProductFindQuery({
              filters: { ids: [ProductFixtures.any.id] },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.update', () => {
    describe('having changes', () => {
      let changesFixture: ProductToUpdate;

      beforeAll(() => {
        const {
          images: _images,
          ...withoutImages
        }: Readonly<UpdateProductCommand> =
          UpdateProductCommandFixtures.withNoChanges;

        changesFixture = {
          ...withoutImages,
          imageUrls: ['https://a.example'],
          options: [{ kind: 'existing', optionId: 'size', valueIds: ['s'] }],
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce('image');
          queryBusMock.send.mockResolvedValueOnce([
            ClassifiedProductFixtures.any,
          ]);

          result = await productManagementInputPort.update(changesFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send an Update command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateProductCommand({
              ...UpdateProductCommandFixtures.withNoChanges,
              images: [{ id: 'image', url: 'https://a.example' }],
              options: [
                { kind: 'existing', optionId: 'size', valueIds: ['s'] },
              ],
            }),
          );
        });

        it('should find it in its scope', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new ProductFindQuery({
              filters: {
                ids: [ProductFixtures.any.id],
                storeIds: [ProductFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return it', () => {
          expect(result).toStrictEqual(ClassifiedProductFixtures.any);
        });
      });

      describe('when called, and it is deleted before it is read', () => {
        let thrown: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce('image');
          queryBusMock.send.mockResolvedValueOnce([]);

          try {
            await productManagementInputPort.update(changesFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductNotFoundError', () => {
          expect(ProductNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
