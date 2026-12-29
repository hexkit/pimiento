import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';

import { type PrismaClient } from '../../../../generated/prisma/client.js';
import { buildPrismaClientFixture } from '../../../../prisma/adapter/fixtures/buildPrismaClientFixture.js';
import { TaxRuleRowFixture } from '../../../../prisma/adapter/fixtures/TaxRuleRowFixture.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { TaxZoneCommandFixtures } from '../../../application/fixtures/TaxZoneCommandFixtures.js';
import { CreateManyTaxZoneCommand } from '../../../application/models/CreateManyTaxZoneCommand.js';
import { type CreateTaxZoneCommand } from '../../../application/models/CreateTaxZoneCommand.js';
import { DeleteManyTaxZoneCommand } from '../../../application/models/DeleteManyTaxZoneCommand.js';
import { TaxZoneFindQuery } from '../../../application/models/TaxZoneFindQuery.js';
import { TaxZoneInUseError } from '../../../application/models/TaxZoneInUseError.js';
import { TaxZoneNotFoundError } from '../../../application/models/TaxZoneNotFoundError.js';
import { TaxZoneAreaFixtures } from '../../../domain/fixtures/TaxZoneAreaFixtures.js';
import { type TaxZone } from '../../../domain/models/TaxZone.js';
import { type TaxZoneArea } from '../../../domain/models/TaxZoneArea.js';
import { TaxZonePostalCodeType } from '../../../domain/models/TaxZonePostalCodeType.js';
import { TaxZonePersistencePrismaAdapter } from './TaxZonePersistencePrismaAdapter.js';

const AREAS_FIXTURE: TaxZoneArea[] = [
  TaxZoneAreaFixtures.any,
  TaxZoneAreaFixtures.withEffectExcludeAndProvinceCode,
  { ...TaxZoneAreaFixtures.any, city: 'Madrid' },
  {
    ...TaxZoneAreaFixtures.any,
    postalCode: { type: TaxZonePostalCodeType.exact, value: '28001' },
  },
  {
    ...TaxZoneAreaFixtures.any,
    postalCode: { type: TaxZonePostalCodeType.prefix, value: '28' },
  },
  {
    ...TaxZoneAreaFixtures.any,
    postalCode: {
      from: '28001',
      to: '28080',
      type: TaxZonePostalCodeType.range,
    },
  },
];

describe(TaxZonePersistencePrismaAdapter, () => {
  let prismaClient: PrismaClient;
  let storeIdFixture: string;
  let taxZonePersistencePrismaAdapter: TaxZonePersistencePrismaAdapter;

  async function createTaxZone(name: string): Promise<string> {
    const id: string = randomUUID();

    await taxZonePersistencePrismaAdapter.createMany(
      new CreateManyTaxZoneCommand({
        storeId: storeIdFixture,
        taxZones: [{ ...TaxZoneCommandFixtures.anyToCreate, id, name }],
      }),
    );

    return id;
  }

  async function findTaxZone(id: string): Promise<TaxZone | null> {
    return taxZonePersistencePrismaAdapter.findOne(
      new TaxZoneFindQuery({ filters: { ids: [id] } }),
    );
  }

  beforeAll(async () => {
    prismaClient = buildPrismaClientFixture();
    taxZonePersistencePrismaAdapter = new TaxZonePersistencePrismaAdapter(
      prismaClient,
    );
    storeIdFixture = randomUUID();

    await prismaClient.storeEntityRef.create({ data: { id: storeIdFixture } });
  });

  afterAll(async () => {
    await prismaClient.storeEntityRef.delete({
      where: { id: storeIdFixture },
    });
    await prismaClient.$disconnect();
  });

  describe('.createMany', () => {
    describe('having two tax zones', () => {
      describe('when called', () => {
        let idsFixture: string[];
        let result: unknown;

        beforeAll(async () => {
          idsFixture = [randomUUID(), randomUUID()];

          await taxZonePersistencePrismaAdapter.createMany(
            new CreateManyTaxZoneCommand({
              storeId: storeIdFixture,
              taxZones: idsFixture.map(
                (id: string, index: number): CreateTaxZoneCommand => ({
                  areas: AREAS_FIXTURE,
                  id,
                  name: `create ${String(index)}`,
                }),
              ),
            }),
          );

          result = await taxZonePersistencePrismaAdapter.findMany(
            new TaxZoneFindQuery({ filters: { ids: idsFixture } }),
          );
        });

        it('should create them', () => {
          expect(result).toStrictEqual(
            idsFixture.map((id: string, index: number): unknown => ({
              areas: AREAS_FIXTURE,
              createdAt: expect.any(Date),
              id,
              name: `create ${String(index)}`,
              storeId: storeIdFixture,
              updatedAt: expect.any(Date),
            })),
          );
        });
      });
    });

    describe('having an unknown store', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxZonePersistencePrismaAdapter.createMany(
              new CreateManyTaxZoneCommand({
                storeId: randomUUID(),
                taxZones: [
                  { ...TaxZoneCommandFixtures.anyToCreate, id: randomUUID() },
                ],
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having a page of a store', () => {
      describe('when called', () => {
        let result: unknown;
        let secondIdFixture: string;

        beforeAll(async () => {
          await createTaxZone('0 first');
          secondIdFixture = await createTaxZone('0 second');

          result = (
            await taxZonePersistencePrismaAdapter.findMany(
              new TaxZoneFindQuery({
                filters: { storeIds: [storeIdFixture] },
                pagination: { page: 2, pageSize: 1 },
              }),
            )
          ).map((taxZone: TaxZone): string => taxZone.id);
        });

        it('should return the tax zones of the page, by name', () => {
          expect(result).toStrictEqual([secondIdFixture]);
        });
      });
    });

    describe.each<[string, string, string[]]>([
      [
        'a part of two names in another letter case',
        'OOK',
        ['Books', 'Notebooks'],
      ],
      ['a LIKE wildcard that no name contains', 'B%s', []],
      ['a LIKE wildcard that a name contains', '5% o', ['5% off']],
    ])(
      'having %s',
      (_: string, nameLikeFixture: string, expected: string[]) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            const ids: string[] = [];

            for (const name of ['Notebooks', 'Books', 'Clothing', '5% off']) {
              ids.push(await createTaxZone(name));
            }

            result = (
              await taxZonePersistencePrismaAdapter.findMany(
                new TaxZoneFindQuery({
                  filters: { ids, nameLike: nameLikeFixture },
                }),
              )
            ).map((taxZone: TaxZone): string => taxZone.name);
          });

          it('should return the matches, by name', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });

  describe('.update', () => {
    describe('having every property', () => {
      describe('when called', () => {
        let result: TaxZone | null;

        beforeAll(async () => {
          const id: string = await createTaxZone('update');

          await taxZonePersistencePrismaAdapter.update(
            TaxZoneCommandFixtures.buildUpdate({ id, storeId: storeIdFixture }),
          );

          result = await findTaxZone(id);
        });

        it('should replace them', () => {
          expect(result).toMatchObject({
            areas: TaxZoneCommandFixtures.anyUpdate.areas,
            name: TaxZoneCommandFixtures.anyUpdate.name,
          });
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let result: TaxZone | null;

        beforeAll(async () => {
          const id: string = await createTaxZone('update name');

          await taxZonePersistencePrismaAdapter.update(
            TaxZoneCommandFixtures.buildUpdate({
              areas: undefined,
              id,
              storeId: storeIdFixture,
            }),
          );

          result = await findTaxZone(id);
        });

        it('should keep the areas', () => {
          expect(result).toMatchObject({
            areas: TaxZoneCommandFixtures.anyToCreate.areas,
            name: TaxZoneCommandFixtures.anyUpdate.name,
          });
        });
      });
    });

    describe('having another store', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const id: string = await createTaxZone('foreign');

          try {
            await taxZonePersistencePrismaAdapter.update(
              TaxZoneCommandFixtures.buildUpdate({ id, storeId: randomUUID() }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxZoneNotFoundError', () => {
          expect(TaxZoneNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having a tax zone nothing uses', () => {
      describe('when called', () => {
        let result: TaxZone | null;

        beforeAll(async () => {
          const id: string = await createTaxZone('unused');

          await taxZonePersistencePrismaAdapter.deleteMany(
            new DeleteManyTaxZoneCommand({
              ids: [id],
              storeId: storeIdFixture,
            }),
          );

          result = await findTaxZone(id);
        });

        it('should delete it', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having a tax zone that a tax rule uses and another one', () => {
      describe('when called', () => {
        let idsFixture: string[];
        let result: (TaxZone | null)[];
        let thrown: unknown;

        beforeAll(async () => {
          idsFixture = [
            await createTaxZone('ruled'),
            await createTaxZone('free'),
          ];

          await new TaxRuleRowFixture(prismaClient).create(storeIdFixture, {
            taxZoneId: idsFixture[0] as string,
          });

          try {
            await taxZonePersistencePrismaAdapter.deleteMany(
              new DeleteManyTaxZoneCommand({
                ids: idsFixture,
                storeId: storeIdFixture,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }

          result = await Promise.all(idsFixture.map(findTaxZone));
        });

        it('should throw a TaxZoneInUseError', () => {
          expect(TaxZoneInUseError.is(thrown)).toBe(true);
        });

        it('should delete none', () => {
          expect(result).not.toContain(null);
        });
      });
    });
  });
});
