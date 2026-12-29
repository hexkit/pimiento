import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { AddTaxClassEntityRefsCommand } from '../models/AddTaxClassEntityRefsCommand.js';
import { type TaxClassEntityRefPersistenceOutputPort } from '../ports/TaxClassEntityRefPersistenceOutputPort.js';
import { AddTaxClassEntityRefsCommandHandler } from './AddTaxClassEntityRefsCommandHandler.js';

const TAX_CLASS_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(AddTaxClassEntityRefsCommandHandler, () => {
  let addTaxClassEntityRefsCommandHandler: AddTaxClassEntityRefsCommandHandler;
  let taxClassEntityRefPersistenceOutputPortMock: Mocked<TaxClassEntityRefPersistenceOutputPort>;

  beforeAll(() => {
    taxClassEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    addTaxClassEntityRefsCommandHandler =
      new AddTaxClassEntityRefsCommandHandler(
        taxClassEntityRefPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await addTaxClassEntityRefsCommandHandler.handle(
            new AddTaxClassEntityRefsCommand(['not-a-uuid']),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call taxClassEntityRefPersistenceOutputPort.add()', () => {
          expect(
            taxClassEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id', () => {
      describe('when called, and taxClassEntityRefPersistenceOutputPort.add() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          taxClassEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce([
            TAX_CLASS_ID_FIXTURE,
          ]);

          result = await addTaxClassEntityRefsCommandHandler.handle(
            new AddTaxClassEntityRefsCommand([
              TAX_CLASS_ID_FIXTURE.toUpperCase(),
              'not-a-uuid',
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxClassEntityRefPersistenceOutputPort.add() with the lowercase id', () => {
          expect(
            taxClassEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([TAX_CLASS_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and taxClassEntityRefPersistenceOutputPort.add() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          taxClassEntityRefPersistenceOutputPortMock.add.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await addTaxClassEntityRefsCommandHandler.handle(
              new AddTaxClassEntityRefsCommand([TAX_CLASS_ID_FIXTURE]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
