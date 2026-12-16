import { MailSender } from '@pimiento/backend-mail';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { SendMailCommandHandler } from '../../../application/handlers/SendMailCommandHandler.js';
import { mailDeliveryOutputPortIdentifier } from '../../../application/ports/MailDeliveryOutputPort.js';

export class MailContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(SendMailCommandHandler).toSelf().inSingletonScope();

      options
        .bind(mailDeliveryOutputPortIdentifier)
        .to(MailSender)
        .inSingletonScope();
    });
  }
}
