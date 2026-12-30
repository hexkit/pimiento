import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type ProductIndexEnvironment } from '../models/ProductIndexEnvironment.js';
import { type ProductIndexProcessEnvironment } from '../models/ProductIndexProcessEnvironment.js';
import { productIndexProcessEnvironmentSchema } from '../schemas/productIndexProcessEnvironmentSchema.js';

@injectable()
export class ProductIndexEnvironmentService {
  readonly #configService: ConfigService<ProductIndexProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<ProductIndexProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): ProductIndexEnvironment {
    return parseEnvironment(
      productIndexProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
