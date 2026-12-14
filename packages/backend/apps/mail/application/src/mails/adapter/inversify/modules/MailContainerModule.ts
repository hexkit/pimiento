import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { SendMailCommandHandler } from '../../../application/handlers/SendMailCommandHandler.js';
import { mailTransportOutputPortIdentifier } from '../../../application/ports/MailTransportOutputPort.js';
import { MailTransportNodemailerAdapter } from '../../nodemailer/adapters/MailTransportNodemailerAdapter.js';

export class MailContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(SendMailCommandHandler).toSelf().inSingletonScope();

      options
        .bind(mailTransportOutputPortIdentifier)
        .to(MailTransportNodemailerAdapter)
        .inSingletonScope();
    });
  }
}
