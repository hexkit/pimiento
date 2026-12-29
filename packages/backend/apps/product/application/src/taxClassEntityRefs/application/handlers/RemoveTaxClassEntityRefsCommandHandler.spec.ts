import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { RemoveTaxClassEntityRefsCommand } from '../models/RemoveTaxClassEntityRefsCommand.js';
import { type TaxClassEntityRefPersistenceOutputPort } from '../ports/TaxClassEntityRefPersistenceOutputPort.js';
import { RemoveTaxClassEntityRefsCommandHandler } from './RemoveTaxClassEntityRefsCommandHandler.js';

const TAX_CLASS_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(RemoveTaxClassEntityRefsCommandHandler, () => {
  let removeTaxClassEntityRefsCommandHandler: RemoveTaxClassEntityRefsCommandHandler;
  let taxClassEntityRefPersistenceOutputPortMock: Mocked<TaxClassEntityRefPersistenceOutputPort>;

  beforeAll(() => {
    taxClassEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    removeTaxClassEntityRefsCommandHandler =
      new RemoveTaxClassEntityRefsCommandHandler(
        taxClassEntityRefPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await removeTaxClassEntityRefsCommandHandler.handle(
            new RemoveTaxClassEntityRefsCommand(['not-a-uuid']),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call taxClassEntityRefPersistenceOutputPort.remove()', () => {
          expect(
            taxClassEntityRefPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id', () => {
      describe('when called, and taxClassEntityRefPersistenceOutputPort.remove() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          taxClassEntityRefPersistenceOutputPortMock.remove.mockResolvedValueOnce(
            undefined,
          );

          result = await removeTaxClassEntityRefsCommandHandler.handle(
            new RemoveTaxClassEntityRefsCommand([
              TAX_CLASS_ID_FIXTURE.toUpperCase(),
              'not-a-uuid',
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxClassEntityRefPersistenceOutputPort.remove() with the lowercase id', () => {
          expect(
            taxClassEntityRefPersistenceOutputPortMock.remove,
          ).toHaveBeenCalledExactlyOnceWith([TAX_CLASS_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and taxClassEntityRefPersistenceOutputPort.remove() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          taxClassEntityRefPersistenceOutputPortMock.remove.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await removeTaxClassEntityRefsCommandHandler.handle(
              new RemoveTaxClassEntityRefsCommand([TAX_CLASS_ID_FIXTURE]),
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
