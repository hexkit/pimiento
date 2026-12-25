import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type ShippingProfileDirectoryEnvironment } from '../models/ShippingProfileDirectoryEnvironment.js';
import { type ShippingProfileDirectoryProcessEnvironment } from '../models/ShippingProfileDirectoryProcessEnvironment.js';
import { shippingProfileDirectoryProcessEnvironmentSchema } from '../schemas/shippingProfileDirectoryProcessEnvironmentSchema.js';

@injectable()
export class ShippingProfileDirectoryEnvironmentService {
  readonly #configService: ConfigService<ShippingProfileDirectoryProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<ShippingProfileDirectoryProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): ShippingProfileDirectoryEnvironment {
    return parseEnvironment(
      shippingProfileDirectoryProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
