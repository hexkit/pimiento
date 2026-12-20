import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type StoreManager,
  type StoreManagerManagementInputPort,
} from '@pimiento/backend-store-application';

import { StoreManagerGrpcService } from './StoreManagerGrpcService.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';
const OTHER_USER_ID_FIXTURE: string = 'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

describe(StoreManagerGrpcService, () => {
  let storeManagerManagementInputPortMock: Mocked<
    Pick<StoreManagerManagementInputPort, 'add' | 'list' | 'remove'>
  >;
  let storeManagerGrpcService: StoreManagerGrpcService;

  beforeAll(() => {
    storeManagerManagementInputPortMock = {
      add: vitest.fn(),
      list: vitest.fn(),
      remove: vitest.fn(),
    };

    storeManagerGrpcService = new StoreManagerGrpcService(
      storeManagerManagementInputPortMock as Partial<
        Mocked<StoreManagerManagementInputPort>
      > as Mocked<StoreManagerManagementInputPort>,
    );
  });

  describe('.add', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagerManagementInputPortMock.add.mockResolvedValueOnce({
          storeId: STORE_ID_FIXTURE,
          userId: USER_ID_FIXTURE,
        });

        result = await storeManagerGrpcService.add({
          request: {
            storeId: STORE_ID_FIXTURE.toUpperCase(),
            userId: USER_ID_FIXTURE.toUpperCase(),
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagerManagementInputPort.add()', () => {
        expect(
          storeManagerManagementInputPortMock.add,
        ).toHaveBeenCalledExactlyOnceWith({
          storeId: STORE_ID_FIXTURE.toUpperCase(),
          userId: USER_ID_FIXTURE.toUpperCase(),
        });
      });

      it('should return the manager', () => {
        expect(result).toStrictEqual({
          manager: { storeId: STORE_ID_FIXTURE, userId: USER_ID_FIXTURE },
        });
      });
    });

    describe('when called, and storeManagerManagementInputPort.add() rejects', () => {
      let errorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('rejected');

        storeManagerManagementInputPortMock.add.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await storeManagerGrpcService.add({
            request: { storeId: STORE_ID_FIXTURE, userId: USER_ID_FIXTURE },
          });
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

  describe.each<['remove']>([['remove']])('.%s', (method: 'remove') => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagerManagementInputPortMock[method].mockResolvedValueOnce(
          undefined,
        );

        result = await storeManagerGrpcService[method]({
          request: { storeId: STORE_ID_FIXTURE, userId: USER_ID_FIXTURE },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it(`should call storeManagerManagementInputPort.${method}()`, () => {
        expect(
          storeManagerManagementInputPortMock[method],
        ).toHaveBeenCalledExactlyOnceWith({
          storeId: STORE_ID_FIXTURE,
          userId: USER_ID_FIXTURE,
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });

    describe(`when called, and storeManagerManagementInputPort.${method}() rejects`, () => {
      let errorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('rejected');

        storeManagerManagementInputPortMock[method].mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await storeManagerGrpcService[method]({
            request: { storeId: STORE_ID_FIXTURE, userId: USER_ID_FIXTURE },
          });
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

  describe('.list', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        const managersFixture: StoreManager[] = [
          { storeId: STORE_ID_FIXTURE, userId: USER_ID_FIXTURE },
          { storeId: STORE_ID_FIXTURE, userId: OTHER_USER_ID_FIXTURE },
        ];

        storeManagerManagementInputPortMock.list.mockResolvedValueOnce(
          managersFixture,
        );

        result = await storeManagerGrpcService.list({
          request: { storeId: STORE_ID_FIXTURE },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagerManagementInputPort.list()', () => {
        expect(
          storeManagerManagementInputPortMock.list,
        ).toHaveBeenCalledExactlyOnceWith(STORE_ID_FIXTURE);
      });

      it('should return the managers in order', () => {
        expect(result).toStrictEqual({
          managers: [
            { storeId: STORE_ID_FIXTURE, userId: USER_ID_FIXTURE },
            { storeId: STORE_ID_FIXTURE, userId: OTHER_USER_ID_FIXTURE },
          ],
        });
      });
    });
  });
});
