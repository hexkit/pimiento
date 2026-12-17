import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AuthenticationHttpController } from '../../http/controllers/AuthenticationHttpController.js';
import { EmailVerificationHttpController } from '../../http/controllers/EmailVerificationHttpController.js';
import { EmailVerificationRequestHttpController } from '../../http/controllers/EmailVerificationRequestHttpController.js';
import { PasswordResetHttpController } from '../../http/controllers/PasswordResetHttpController.js';
import { PasswordResetRequestHttpController } from '../../http/controllers/PasswordResetRequestHttpController.js';
import { UserHttpController } from '../../http/controllers/UserHttpController.js';
import { AdminUserGuard } from '../../http/guards/AdminUserGuard.js';
import { AuthenticatedUserGuard } from '../../http/guards/AuthenticatedUserGuard.js';

export class UserHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(AdminUserGuard).toSelf().inSingletonScope();
      options.bind(AuthenticatedUserGuard).toSelf().inSingletonScope();
      options.bind(AuthenticationHttpController).toSelf().inSingletonScope();
      options.bind(UserHttpController).toSelf().inSingletonScope();
      options.bind(EmailVerificationHttpController).toSelf().inSingletonScope();
      options
        .bind(EmailVerificationRequestHttpController)
        .toSelf()
        .inSingletonScope();
      options.bind(PasswordResetHttpController).toSelf().inSingletonScope();
      options
        .bind(PasswordResetRequestHttpController)
        .toSelf()
        .inSingletonScope();
    });
  }
}
