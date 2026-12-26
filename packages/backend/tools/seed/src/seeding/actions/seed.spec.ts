import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../currencies/actions/createMissingCurrencies.js'));
vitest.mock(import('../../grpc/actions/assertGrpcServicesReachable.js'));
vitest.mock(import('../../stores/actions/createStore.js'));
vitest.mock(import('../../stores/actions/deleteSeededStores.js'));
vitest.mock(import('../../users/actions/createVerifiedUser.js'));
vitest.mock(import('../../users/actions/deleteSeededUsers.js'));

import { createMissingCurrencies } from '../../currencies/actions/createMissingCurrencies.js';
import { assertGrpcServicesReachable } from '../../grpc/actions/assertGrpcServicesReachable.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { type MaildevMailboxDriver } from '../../mail/drivers/MaildevMailboxDriver.js';
import { createStore } from '../../stores/actions/createStore.js';
import { deleteSeededStores } from '../../stores/actions/deleteSeededStores.js';
import { SEED_STORES } from '../../stores/data/seedStores.js';
import { createVerifiedUser } from '../../users/actions/createVerifiedUser.js';
import { deleteSeededUsers } from '../../users/actions/deleteSeededUsers.js';
import { SEED_USERS } from '../../users/data/seedUsers.js';
import { type SeedUser } from '../../users/models/SeedUser.js';
import { seed } from './seed.js';

const PASSWORD_FIXTURE: string = 'correct horse battery staple';

describe(seed, () => {
  let assertReachableMock: Mock;
  let grpcClientsFixture: GrpcClients;
  let mailboxFixture: MaildevMailboxDriver;
  let reportMock: Mock<(message: string) => void>;

  beforeAll(() => {
    assertReachableMock = vitest.fn();
    grpcClientsFixture = {} as unknown as GrpcClients;
    mailboxFixture = {
      assertReachable: assertReachableMock,
    } as unknown as MaildevMailboxDriver;
    reportMock = vitest.fn();
  });

  describe('when called', () => {
    beforeAll(async () => {
      vitest.mocked(deleteSeededStores).mockResolvedValueOnce(3);
      vitest.mocked(deleteSeededUsers).mockResolvedValueOnce(11);
      vitest.mocked(createMissingCurrencies).mockResolvedValueOnce(['eur']);
      vitest
        .mocked(createVerifiedUser)
        .mockImplementation(
          async (
            _grpcClients: GrpcClients,
            _mailbox: MaildevMailboxDriver,
            { email }: SeedUser,
          ): Promise<string> => `id of ${email}`,
        );

      await seed(
        grpcClientsFixture,
        mailboxFixture,
        PASSWORD_FIXTURE,
        reportMock,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should delete the seeded data before it creates any', () => {
      expect(vitest.mocked(deleteSeededStores)).toHaveBeenCalledBefore(
        vitest.mocked(deleteSeededUsers),
      );
      expect(vitest.mocked(deleteSeededUsers)).toHaveBeenCalledBefore(
        vitest.mocked(createVerifiedUser),
      );
    });

    it('should create every user with the same password', () => {
      expect(vitest.mocked(createVerifiedUser).mock.calls).toStrictEqual(
        SEED_USERS.map((seedUser: SeedUser): unknown[] => [
          grpcClientsFixture,
          mailboxFixture,
          seedUser,
          PASSWORD_FIXTURE,
        ]),
      );
    });

    it('should create every store with the created users', () => {
      const userIdByEmail: Map<string, string> = new Map(
        SEED_USERS.map(({ email }: SeedUser): [string, string] => [
          email,
          `id of ${email}`,
        ]),
      );

      expect(vitest.mocked(createStore).mock.calls).toStrictEqual(
        SEED_STORES.map((seedStore: unknown): unknown[] => [
          grpcClientsFixture,
          seedStore,
          userIdByEmail,
        ]),
      );
    });

    it('should report what it removed and created, without the password', () => {
      expect(reportMock).toHaveBeenCalledWith(
        'Removed 3 seeded stores and 11 seeded users',
      );
      expect(reportMock).toHaveBeenCalledWith('Created currencies eur');
      expect(reportMock).not.toHaveBeenCalledWith(
        expect.stringContaining(PASSWORD_FIXTURE),
      );
    });
  });

  describe('when called, and every currency exists', () => {
    beforeAll(async () => {
      vitest.mocked(deleteSeededStores).mockResolvedValueOnce(0);
      vitest.mocked(deleteSeededUsers).mockResolvedValueOnce(0);
      vitest.mocked(createMissingCurrencies).mockResolvedValueOnce([]);

      await seed(
        grpcClientsFixture,
        mailboxFixture,
        PASSWORD_FIXTURE,
        reportMock,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should report that it created none', () => {
      expect(reportMock).toHaveBeenCalledWith('Every currency exists already');
    });
  });

  describe.each<[string, () => void]>([
    [
      'a gRPC service does not answer',
      (): void => {
        vitest
          .mocked(assertGrpcServicesReachable)
          .mockRejectedValueOnce(new Error('unreachable'));
      },
    ],
    [
      'MailDev does not answer',
      (): void => {
        assertReachableMock.mockRejectedValueOnce(new Error('unreachable'));
      },
    ],
  ])('when called, and %s', (_: string, makeUnreachable: () => void) => {
    let result: unknown;

    beforeAll(async () => {
      makeUnreachable();

      try {
        await seed(
          grpcClientsFixture,
          mailboxFixture,
          PASSWORD_FIXTURE,
          reportMock,
        );
      } catch (error: unknown) {
        result = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should delete nothing', () => {
      expect(deleteSeededStores).not.toHaveBeenCalled();
      expect(deleteSeededUsers).not.toHaveBeenCalled();
    });

    it('should throw the error', () => {
      expect(result).toStrictEqual(new Error('unreachable'));
    });
  });
});
