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
  type UserManagementInputPort,
  UserRole,
  type UserWithEmailVerification,
} from '@pimiento/backend-auth-application';
import {
  type AuthenticateWithOAuthRequest,
  type AuthenticateWithPasswordRequest,
  type CreateWithOAuthIdentityRequest,
  type CreateWithPasswordRequest,
  type LinkOAuthIdentityRequest,
  type SetPasswordRequest,
  type User as UserMessage,
  type VerifyEmailRequest,
} from '@pimiento/backend-auth-user-grpc';

import { UserGrpcService } from './UserGrpcService.js';

describe(UserGrpcService, () => {
  let userFixture: UserWithEmailVerification;
  let userMessageFixture: UserMessage;
  let userManagementInputPortMock: Mocked<
    Pick<
      UserManagementInputPort,
      | 'authenticateWithOAuth'
      | 'authenticateWithPassword'
      | 'createWithOAuthIdentity'
      | 'createWithPassword'
      | 'find'
      | 'linkOAuthIdentity'
      | 'setPassword'
      | 'verifyEmail'
    >
  >;
  let userGrpcService: UserGrpcService;

  beforeAll(() => {
    userFixture = {
      email: 'jsmith@example.com',
      emailVerified: false,
      id: '20000000-0000-4000-8000-000000000001',
      oauthIdentities: [
        {
          id: '30000000-0000-4000-8000-000000000001',
          issuer: 'https://accounts.google.com',
          subject: '110169484474386276334',
        },
      ],
      passwordSet: true,
      roles: [UserRole.admin, UserRole.member],
    };
    userMessageFixture = {
      email: 'jsmith@example.com',
      emailVerified: false,
      id: '20000000-0000-4000-8000-000000000001',
      identities: [
        {
          issuer: 'https://accounts.google.com',
          subject: '110169484474386276334',
        },
      ],
      passwordSet: true,
      roles: ['admin', 'member'],
    };
    userManagementInputPortMock = {
      authenticateWithOAuth: vitest.fn(),
      authenticateWithPassword: vitest.fn(),
      createWithOAuthIdentity: vitest.fn(),
      createWithPassword: vitest.fn(),
      find: vitest.fn(),
      linkOAuthIdentity: vitest.fn(),
      setPassword: vitest.fn(),
      verifyEmail: vitest.fn(),
    };

    userGrpcService = new UserGrpcService(
      userManagementInputPortMock as unknown as UserManagementInputPort,
    );
  });

  describe('.createWithPassword', () => {
    describe('having a password', () => {
      describe('when called', () => {
        let requestFixture: CreateWithPasswordRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            email: 'JSmith@Example.com',
            password: 'correct horse battery staple',
            roles: ['member'],
          };

          userManagementInputPortMock.createWithPassword.mockResolvedValueOnce(
            userFixture,
          );

          result = await userGrpcService.createWithPassword({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.createWithPassword()', () => {
          expect(
            userManagementInputPortMock.createWithPassword,
          ).toHaveBeenCalledExactlyOnceWith({
            email: requestFixture.email,
            password: requestFixture.password,
            roles: requestFixture.roles,
          });
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });

      describe('when called, and userManagementInputPort.createWithPassword() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('application error');

          userManagementInputPortMock.createWithPassword.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await userGrpcService.createWithPassword({
              request: {
                email: 'JSmith@Example.com',
                password: 'correct horse battery staple',
                roles: ['member'],
              },
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should propagate the error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
  describe('.createWithOAuthIdentity', () => {
    describe('having an ID token', () => {
      describe('when called', () => {
        let requestFixture: CreateWithOAuthIdentityRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            idToken: 'header.payload.signature',
            roles: ['member'],
          };

          userManagementInputPortMock.createWithOAuthIdentity.mockResolvedValueOnce(
            userFixture,
          );

          result = await userGrpcService.createWithOAuthIdentity({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.createWithOAuthIdentity()', () => {
          expect(
            userManagementInputPortMock.createWithOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith({
            idToken: requestFixture.idToken,
            roles: requestFixture.roles,
          });
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });

      describe('when called, and userManagementInputPort.createWithOAuthIdentity() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('application error');

          userManagementInputPortMock.createWithOAuthIdentity.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await userGrpcService.createWithOAuthIdentity({
              request: {
                idToken: 'header.payload.signature',
                roles: ['member'],
              },
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should propagate the error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
  describe('.setPassword', () => {
    describe('having a user id and a password', () => {
      describe('when called', () => {
        let requestFixture: SetPasswordRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            password: 'correct horse battery staple',
            userId: userFixture.id,
          };

          userManagementInputPortMock.setPassword.mockResolvedValueOnce(
            userFixture,
          );

          result = await userGrpcService.setPassword({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.setPassword()', () => {
          expect(
            userManagementInputPortMock.setPassword,
          ).toHaveBeenCalledExactlyOnceWith(
            requestFixture.userId,
            requestFixture.password,
          );
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });

      describe('when called, and userManagementInputPort.setPassword() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('application error');

          userManagementInputPortMock.setPassword.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await userGrpcService.setPassword({
              request: {
                password: 'correct horse battery staple',
                userId: userFixture.id,
              },
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should propagate the error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
  describe('.verifyEmail', () => {
    describe('having a token', () => {
      describe('when called', () => {
        let requestFixture: VerifyEmailRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            token: 'q9Vb2Xc7Nf4Lk0Ws8Rt6Yp1Hm3Jd5Ga-Ze_Uo7Ix2Qv',
          };

          userManagementInputPortMock.verifyEmail.mockResolvedValueOnce(
            undefined,
          );

          result = await userGrpcService.verifyEmail({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.verifyEmail()', () => {
          expect(
            userManagementInputPortMock.verifyEmail,
          ).toHaveBeenCalledExactlyOnceWith(requestFixture.token);
        });

        it('should return an empty response', () => {
          expect(result).toStrictEqual({});
        });
      });

      describe('when called, and userManagementInputPort.verifyEmail() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('application error');

          userManagementInputPortMock.verifyEmail.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await userGrpcService.verifyEmail({
              request: {
                token: 'q9Vb2Xc7Nf4Lk0Ws8Rt6Yp1Hm3Jd5Ga-Ze_Uo7Ix2Qv',
              },
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should propagate the error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });

  describe('.linkOAuthIdentity', () => {
    describe('having a user id and an ID token', () => {
      describe('when called', () => {
        let requestFixture: LinkOAuthIdentityRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            idToken: 'header.payload.signature',
            userId: userFixture.id,
          };

          userManagementInputPortMock.linkOAuthIdentity.mockResolvedValueOnce(
            userFixture,
          );

          result = await userGrpcService.linkOAuthIdentity({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.linkOAuthIdentity()', () => {
          expect(
            userManagementInputPortMock.linkOAuthIdentity,
          ).toHaveBeenCalledExactlyOnceWith(
            requestFixture.userId,
            requestFixture.idToken,
          );
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });

      describe('when called, and userManagementInputPort.linkOAuthIdentity() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('application error');

          userManagementInputPortMock.linkOAuthIdentity.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await userGrpcService.linkOAuthIdentity({
              request: {
                idToken: 'header.payload.signature',
                userId: userFixture.id,
              },
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should propagate the error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
  describe('.authenticateWithPassword', () => {
    describe('having an email and a password', () => {
      describe('when called', () => {
        let requestFixture: AuthenticateWithPasswordRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            email: 'jsmith@example.com',
            password: 'correct horse battery staple',
          };

          userManagementInputPortMock.authenticateWithPassword.mockResolvedValueOnce(
            userFixture,
          );

          result = await userGrpcService.authenticateWithPassword({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.authenticateWithPassword()', () => {
          expect(
            userManagementInputPortMock.authenticateWithPassword,
          ).toHaveBeenCalledExactlyOnceWith(
            requestFixture.email,
            requestFixture.password,
          );
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });

      describe('when called, and userManagementInputPort.authenticateWithPassword() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('application error');

          userManagementInputPortMock.authenticateWithPassword.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await userGrpcService.authenticateWithPassword({
              request: {
                email: 'jsmith@example.com',
                password: 'correct horse battery staple',
              },
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should propagate the error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
  describe('.authenticateWithOAuth', () => {
    describe('having an ID token', () => {
      describe('when called', () => {
        let requestFixture: AuthenticateWithOAuthRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            idToken: 'header.payload.signature',
          };

          userManagementInputPortMock.authenticateWithOAuth.mockResolvedValueOnce(
            userFixture,
          );

          result = await userGrpcService.authenticateWithOAuth({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.authenticateWithOAuth()', () => {
          expect(
            userManagementInputPortMock.authenticateWithOAuth,
          ).toHaveBeenCalledExactlyOnceWith(requestFixture.idToken);
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });

      describe('when called, and userManagementInputPort.authenticateWithOAuth() rejects', () => {
        let errorFixture: Error;
        let result: unknown;

        beforeAll(async () => {
          errorFixture = new Error('application error');

          userManagementInputPortMock.authenticateWithOAuth.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await userGrpcService.authenticateWithOAuth({
              request: {
                idToken: 'header.payload.signature',
              },
            });
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should propagate the error', () => {
          expect(result).toBe(errorFixture);
        });
      });
    });
  });
  describe('.find', () => {
    describe('having an id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userManagementInputPortMock.find.mockResolvedValueOnce(userFixture);

          result = await userGrpcService.find({
            request: {
              id: userFixture.id,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.find()', () => {
          expect(
            userManagementInputPortMock.find,
          ).toHaveBeenCalledExactlyOnceWith({
            email: undefined,
            id: userFixture.id,
          });
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });
    });
    describe('having an email', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userManagementInputPortMock.find.mockResolvedValueOnce(userFixture);

          result = await userGrpcService.find({
            request: {
              email: 'JSmith@Example.com',
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.find()', () => {
          expect(
            userManagementInputPortMock.find,
          ).toHaveBeenCalledExactlyOnceWith({
            email: 'JSmith@Example.com',
            id: undefined,
          });
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });
    });
    describe('having an id and an email', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userManagementInputPortMock.find.mockResolvedValueOnce(userFixture);

          result = await userGrpcService.find({
            request: {
              email: userFixture.email,
              id: userFixture.id,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.find()', () => {
          expect(
            userManagementInputPortMock.find,
          ).toHaveBeenCalledExactlyOnceWith({
            email: userFixture.email,
            id: userFixture.id,
          });
        });

        it('should return the user message', () => {
          expect(result).toStrictEqual({
            user: userMessageFixture,
          });
        });
      });
    });
    describe('having an id of no user', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userManagementInputPortMock.find.mockResolvedValueOnce(null);

          result = await userGrpcService.find({
            request: {
              id: '20000000-0000-4000-8000-000000000099',
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call userManagementInputPort.find()', () => {
          expect(
            userManagementInputPortMock.find,
          ).toHaveBeenCalledExactlyOnceWith({
            email: undefined,
            id: '20000000-0000-4000-8000-000000000099',
          });
        });

        it('should return no user', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });
});
