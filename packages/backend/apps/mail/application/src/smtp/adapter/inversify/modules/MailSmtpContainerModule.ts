import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';
import { createTransport, type Transporter } from 'nodemailer';

import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { mailSmtpTransporterIdentifier } from '../models/mailSmtpTransporterIdentifier.js';

const CONNECTION_TIMEOUT_MILLISECONDS: number = 10000;
const GREETING_TIMEOUT_MILLISECONDS: number = 10000;
const SOCKET_TIMEOUT_MILLISECONDS: number = 10000;

export class MailSmtpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(mailSmtpTransporterIdentifier)
        .toResolvedValue(
          (environmentService: EnvironmentService): Transporter =>
            createTransport({
              connectionTimeout: CONNECTION_TIMEOUT_MILLISECONDS,
              greetingTimeout: GREETING_TIMEOUT_MILLISECONDS,
              socketTimeout: SOCKET_TIMEOUT_MILLISECONDS,
              url: environmentService.get().smtpUrl,
            }),
          [EnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation((transporter: Transporter): void => {
          transporter.close();
        });
    });
  }
}
