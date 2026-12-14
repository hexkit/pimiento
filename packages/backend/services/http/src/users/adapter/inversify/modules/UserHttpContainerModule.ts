import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AuthenticationHttpController } from '../../http/controllers/AuthenticationHttpController.js';
import { EmailVerificationHttpController } from '../../http/controllers/EmailVerificationHttpController.js';
import { EmailVerificationRequestHttpController } from '../../http/controllers/EmailVerificationRequestHttpController.js';
import { UserHttpController } from '../../http/controllers/UserHttpController.js';

export class UserHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(AuthenticationHttpController).toSelf().inSingletonScope();
      options.bind(UserHttpController).toSelf().inSingletonScope();
      options.bind(EmailVerificationHttpController).toSelf().inSingletonScope();
      options
        .bind(EmailVerificationRequestHttpController)
        .toSelf()
        .inSingletonScope();
    });
  }
}
