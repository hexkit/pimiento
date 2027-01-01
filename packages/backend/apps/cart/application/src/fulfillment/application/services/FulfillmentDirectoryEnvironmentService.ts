import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type FulfillmentDirectoryEnvironment } from '../models/FulfillmentDirectoryEnvironment.js';
import { type FulfillmentDirectoryProcessEnvironment } from '../models/FulfillmentDirectoryProcessEnvironment.js';
import { fulfillmentDirectoryProcessEnvironmentSchema } from '../schemas/fulfillmentDirectoryProcessEnvironmentSchema.js';

@injectable()
export class FulfillmentDirectoryEnvironmentService {
  readonly #configService: ConfigService<FulfillmentDirectoryProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<FulfillmentDirectoryProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): FulfillmentDirectoryEnvironment {
    return parseEnvironment(
      fulfillmentDirectoryProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
