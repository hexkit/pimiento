import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type PriceDirectoryEnvironment } from '../models/PriceDirectoryEnvironment.js';
import { type PriceDirectoryProcessEnvironment } from '../models/PriceDirectoryProcessEnvironment.js';
import { priceDirectoryProcessEnvironmentSchema } from '../schemas/priceDirectoryProcessEnvironmentSchema.js';

@injectable()
export class PriceDirectoryEnvironmentService {
  readonly #configService: ConfigService<PriceDirectoryProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<PriceDirectoryProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): PriceDirectoryEnvironment {
    return parseEnvironment(
      priceDirectoryProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
