import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { UserSelfServiceInputPort } from '@pimiento/backend-auth-application';
import { Container } from 'inversify';

import { AuthenticationHttpController } from '../../http/controllers/AuthenticationHttpController.js';
import { EmailVerificationHttpController } from '../../http/controllers/EmailVerificationHttpController.js';
import { EmailVerificationRequestHttpController } from '../../http/controllers/EmailVerificationRequestHttpController.js';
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
    });
  });
});
