import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type PriceSetEnvironment } from '../models/PriceSetEnvironment.js';
import { type PriceSetProcessEnvironment } from '../models/PriceSetProcessEnvironment.js';
import { priceSetProcessEnvironmentSchema } from '../schemas/priceSetProcessEnvironmentSchema.js';

@injectable()
export class PriceSetEnvironmentService {
  readonly #configService: ConfigService<PriceSetProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<PriceSetProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): PriceSetEnvironment {
    return parseEnvironment(
      priceSetProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
