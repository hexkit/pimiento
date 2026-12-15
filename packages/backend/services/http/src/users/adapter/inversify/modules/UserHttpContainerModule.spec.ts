import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import {
  AccessTokenInputPort,
  UserSelfServiceInputPort,
} from '@pimiento/backend-auth-application';
import { Container } from 'inversify';

import { AuthenticationHttpController } from '../../http/controllers/AuthenticationHttpController.js';
import { EmailVerificationHttpController } from '../../http/controllers/EmailVerificationHttpController.js';
import { EmailVerificationRequestHttpController } from '../../http/controllers/EmailVerificationRequestHttpController.js';
import { PasswordResetHttpController } from '../../http/controllers/PasswordResetHttpController.js';
import { PasswordResetRequestHttpController } from '../../http/controllers/PasswordResetRequestHttpController.js';
import { UserHttpController } from '../../http/controllers/UserHttpController.js';
import { UserHttpContainerModule } from './UserHttpContainerModule.js';

describe(UserHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const userSelfServiceInputPortStub: Pick<
          UserSelfServiceInputPort,
          'signUpWithPassword'
        > = {
          signUpWithPassword: vitest.fn(),
        };

        container = new Container();

        container
          .bind(UserSelfServiceInputPort)
          .toConstantValue(
            userSelfServiceInputPortStub as unknown as UserSelfServiceInputPort,
          );
        container
          .bind(AccessTokenInputPort)
          .toConstantValue({} as AccessTokenInputPort);
        container.load(new UserHttpContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind AuthenticationHttpController as a singleton', () => {
        const firstBinding: AuthenticationHttpController = container.get(
          AuthenticationHttpController,
        );

        expect(firstBinding).toBeInstanceOf(AuthenticationHttpController);
        expect(container.get(AuthenticationHttpController)).toBe(firstBinding);
      });

      it('should bind UserHttpController as a singleton', () => {
        const firstBinding: UserHttpController =
          container.get(UserHttpController);

        expect(firstBinding).toBeInstanceOf(UserHttpController);
        expect(container.get(UserHttpController)).toBe(firstBinding);
      });

      it('should bind EmailVerificationHttpController as a singleton', () => {
        const firstBinding: EmailVerificationHttpController = container.get(
          EmailVerificationHttpController,
        );

        expect(firstBinding).toBeInstanceOf(EmailVerificationHttpController);
        expect(container.get(EmailVerificationHttpController)).toBe(
          firstBinding,
        );
      });

      it('should bind EmailVerificationRequestHttpController as a singleton', () => {
        const firstBinding: EmailVerificationRequestHttpController =
          container.get(EmailVerificationRequestHttpController);

        expect(firstBinding).toBeInstanceOf(
          EmailVerificationRequestHttpController,
        );
        expect(container.get(EmailVerificationRequestHttpController)).toBe(
          firstBinding,
        );
      });

      it('should bind PasswordResetHttpController as a singleton', () => {
        const firstBinding: PasswordResetHttpController = container.get(
          PasswordResetHttpController,
        );

        expect(firstBinding).toBeInstanceOf(PasswordResetHttpController);
        expect(container.get(PasswordResetHttpController)).toBe(firstBinding);
      });

      it('should bind PasswordResetRequestHttpController as a singleton', () => {
        const firstBinding: PasswordResetRequestHttpController = container.get(
          PasswordResetRequestHttpController,
        );

        expect(firstBinding).toBeInstanceOf(PasswordResetRequestHttpController);
        expect(container.get(PasswordResetRequestHttpController)).toBe(
          firstBinding,
        );
      });
    });
  });
});
