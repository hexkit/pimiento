import { beforeAll, describe, expect, it, type Mock, vitest } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { type MaildevMailboxDriver } from '../../mail/drivers/MaildevMailboxDriver.js';
import { type SeedUser } from '../models/SeedUser.js';
import { createVerifiedUser } from './createVerifiedUser.js';

const PASSWORD_FIXTURE: string = 'correct horse battery staple';
const SEED_USER_FIXTURE: SeedUser = {
  email: 'admin.ada@seed.pimiento.test',
  roles: ['admin', 'member'],
};

describe(createVerifiedUser, () => {
  let deleteMailsToMock: Mock;
  let waitForMailToMock: Mock;
  let mailboxFixture: MaildevMailboxDriver;

  beforeAll(() => {
    deleteMailsToMock = vitest.fn().mockResolvedValue(undefined);
    waitForMailToMock = vitest.fn().mockResolvedValue({
      id: 'mail-id',
      text: 'http://localhost:5173/verify-email?token=mail-token',
    });
    mailboxFixture = {
      deleteMailsTo: deleteMailsToMock,
      waitForMailTo: waitForMailToMock,
    } as unknown as MaildevMailboxDriver;
  });

  describe('when called', () => {
    let createWithPasswordMock: Mock;
    let verifyEmailMock: Mock;
    let result: unknown;

    beforeAll(async () => {
      createWithPasswordMock = GrpcUnaryMethodFixtures.withResponses({
        user: { id: 'user-id' },
      });
      verifyEmailMock = GrpcUnaryMethodFixtures.withResponses({});

      result = await createVerifiedUser(
        {
          user: {
            createWithPassword: createWithPasswordMock,
            verifyEmail: verifyEmailMock,
          },
        } as unknown as GrpcClients,
        mailboxFixture,
        SEED_USER_FIXTURE,
        PASSWORD_FIXTURE,
      );
    });

    it('should create the user with the password and the roles', () => {
      expect(readRequests(createWithPasswordMock)).toStrictEqual([
        {
          email: 'admin.ada@seed.pimiento.test',
          password: PASSWORD_FIXTURE,
          roles: ['admin', 'member'],
        },
      ]);
    });

    it('should verify the email with the mailed token', () => {
      expect(readRequests(verifyEmailMock)).toStrictEqual([
        { token: 'mail-token' },
      ]);
    });

    it('should empty the inbox before the creation and after the verification', () => {
      expect(deleteMailsToMock).toHaveBeenCalledTimes(2);
      expect(deleteMailsToMock).toHaveBeenCalledWith(SEED_USER_FIXTURE.email);
      expect(deleteMailsToMock).toHaveBeenCalledBefore(createWithPasswordMock);
    });

    it('should return the user id', () => {
      expect(result).toBe('user-id');
    });
  });

  describe('when called, and the auth service answers no user', () => {
    let result: unknown;

    beforeAll(async () => {
      try {
        await createVerifiedUser(
          {
            user: {
              createWithPassword: GrpcUnaryMethodFixtures.withResponses({}),
              verifyEmail: GrpcUnaryMethodFixtures.withResponses(),
            },
          } as unknown as GrpcClients,
          mailboxFixture,
          SEED_USER_FIXTURE,
          PASSWORD_FIXTURE,
        );
      } catch (error: unknown) {
        result = error;
      }
    });

    it('should throw an Error', () => {
      expect(result).toStrictEqual(
        new Error(
          'The auth service answered no user for admin.ada@seed.pimiento.test',
        ),
      );
    });
  });
});
