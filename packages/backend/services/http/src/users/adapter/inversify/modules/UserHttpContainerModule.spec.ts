import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { UserSelfServiceInputPort } from '@pimiento/backend-auth-application';
import { Container } from 'inversify';

import { AuthenticationHttpController } from '../../http/controllers/AuthenticationHttpController.js';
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
    });
  });
});
