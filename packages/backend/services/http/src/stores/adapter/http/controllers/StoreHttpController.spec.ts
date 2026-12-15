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
  AccessForbiddenError,
  type AccessTokenInputPort,
  AccessTokenInvalidError,
} from '@pimiento/backend-auth-application';
import {
  type StoreManagementInputPort,
  StoreNotFoundError,
} from '@pimiento/backend-store-application';

import { AccessTokenFixtures } from '../../../../users/adapter/http/fixtures/AccessTokenFixtures.js';
import { UserFixtures } from '../../../../users/adapter/http/fixtures/UserFixtures.js';
import { buildHttpStore } from '../calculations/buildHttpStore.js';
import { StoreFixtures } from '../fixtures/StoreFixtures.js';
import { StoreHttpController } from './StoreHttpController.js';

describe(StoreHttpController, () => {
  let accessTokenInputPortMock: Mocked<
    Pick<AccessTokenInputPort, 'authenticate' | 'authenticateAdmin'>
  >;
  let storeManagementInputPortMock: Mocked<
    Pick<StoreManagementInputPort, 'create' | 'findById' | 'update'>
  >;
  let storeHttpController: StoreHttpController;

  beforeAll(() => {
    accessTokenInputPortMock = {
      authenticate: vitest.fn(),
      authenticateAdmin: vitest.fn(),
    };
    storeManagementInputPortMock = {
      create: vitest.fn(),
      findById: vitest.fn(),
      update: vitest.fn(),
    };

    storeHttpController = new StoreHttpController(
      accessTokenInputPortMock as unknown as AccessTokenInputPort,
      storeManagementInputPortMock as unknown as StoreManagementInputPort,
    );
  });

  describe('.createStore', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenInputPortMock.authenticateAdmin.mockResolvedValueOnce(
          UserFixtures.withRolesAdminAndMember,
        );
        storeManagementInputPortMock.create.mockResolvedValueOnce(
          StoreFixtures.any,
        );

        result = await storeHttpController.createStore(
          AccessTokenFixtures.any,
          { name: StoreFixtures.any.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenInputPort.authenticateAdmin()', () => {
        expect(
          accessTokenInputPortMock.authenticateAdmin,
        ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.any);
      });

      it('should call storeManagementInputPort.create()', () => {
        expect(
          storeManagementInputPortMock.create,
        ).toHaveBeenCalledExactlyOnceWith({ name: StoreFixtures.any.name });
      });

      it('should return an HttpStore', () => {
        expect(result).toStrictEqual(buildHttpStore(StoreFixtures.any));
      });
    });

    describe.each<[string, Error]>([
      ['an AccessTokenInvalidError', new AccessTokenInvalidError()],
      ['an AccessForbiddenError', new AccessForbiddenError()],
    ])(
      'when called, and accessTokenInputPort.authenticateAdmin() rejects with %s',
      (_: string, errorFixture: Error) => {
        let result: unknown;

        beforeAll(async () => {
          accessTokenInputPortMock.authenticateAdmin.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await storeHttpController.createStore(AccessTokenFixtures.any, {
              name: StoreFixtures.any.name,
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeManagementInputPort.create()', () => {
          expect(storeManagementInputPortMock.create).not.toHaveBeenCalled();
        });

        it('should throw the rejection', () => {
          expect(result).toBe(errorFixture);
        });
      },
    );
  });

  describe('.findStore', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenInputPortMock.authenticate.mockResolvedValueOnce(
          UserFixtures.any,
        );
        storeManagementInputPortMock.findById.mockResolvedValueOnce(
          StoreFixtures.any,
        );

        result = await storeHttpController.findStore(
          AccessTokenFixtures.any,
          StoreFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenInputPort.authenticate()', () => {
        expect(
          accessTokenInputPortMock.authenticate,
        ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.any);
      });

      it('should call storeManagementInputPort.findById()', () => {
        expect(
          storeManagementInputPortMock.findById,
        ).toHaveBeenCalledExactlyOnceWith(StoreFixtures.any.id);
      });

      it('should return an HttpStore', () => {
        expect(result).toStrictEqual(buildHttpStore(StoreFixtures.any));
      });
    });

    describe('when called, and accessTokenInputPort.authenticate() rejects', () => {
      let errorFixture: AccessTokenInvalidError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new AccessTokenInvalidError();

        accessTokenInputPortMock.authenticate.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await storeHttpController.findStore(
            AccessTokenFixtures.any,
            StoreFixtures.any.id,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeManagementInputPort.findById()', () => {
        expect(storeManagementInputPortMock.findById).not.toHaveBeenCalled();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });

    describe('when called, and storeManagementInputPort.findById() rejects', () => {
      let errorFixture: StoreNotFoundError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new StoreNotFoundError();

        accessTokenInputPortMock.authenticate.mockResolvedValueOnce(
          UserFixtures.any,
        );
        storeManagementInputPortMock.findById.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await storeHttpController.findStore(
            AccessTokenFixtures.any,
            'not-a-uuid',
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.updateStore', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        accessTokenInputPortMock.authenticateAdmin.mockResolvedValueOnce(
          UserFixtures.withRolesAdminAndMember,
        );
        storeManagementInputPortMock.update.mockResolvedValueOnce(
          StoreFixtures.withNameRenamed,
        );

        result = await storeHttpController.updateStore(
          AccessTokenFixtures.any,
          StoreFixtures.any.id,
          { name: StoreFixtures.withNameRenamed.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call accessTokenInputPort.authenticateAdmin()', () => {
        expect(
          accessTokenInputPortMock.authenticateAdmin,
        ).toHaveBeenCalledExactlyOnceWith(AccessTokenFixtures.any);
      });

      it('should call storeManagementInputPort.update()', () => {
        expect(
          storeManagementInputPortMock.update,
        ).toHaveBeenCalledExactlyOnceWith({
          id: StoreFixtures.any.id,
          name: StoreFixtures.withNameRenamed.name,
        });
      });

      it('should return an HttpStore', () => {
        expect(result).toStrictEqual(
          buildHttpStore(StoreFixtures.withNameRenamed),
        );
      });
    });

    describe('when called, and accessTokenInputPort.authenticateAdmin() rejects', () => {
      let errorFixture: AccessForbiddenError;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new AccessForbiddenError();

        accessTokenInputPortMock.authenticateAdmin.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await storeHttpController.updateStore(
            AccessTokenFixtures.any,
            StoreFixtures.any.id,
            { name: StoreFixtures.withNameRenamed.name },
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call storeManagementInputPort.update()', () => {
        expect(storeManagementInputPortMock.update).not.toHaveBeenCalled();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });
});
