import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type ProductCatalogEnvironment } from '../models/ProductCatalogEnvironment.js';
import { type ProductCatalogProcessEnvironment } from '../models/ProductCatalogProcessEnvironment.js';
import { productCatalogProcessEnvironmentSchema } from '../schemas/productCatalogProcessEnvironmentSchema.js';

@injectable()
export class ProductCatalogEnvironmentService {
  readonly #configService: ConfigService<ProductCatalogProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<ProductCatalogProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): ProductCatalogEnvironment {
    return parseEnvironment(
      productCatalogProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
