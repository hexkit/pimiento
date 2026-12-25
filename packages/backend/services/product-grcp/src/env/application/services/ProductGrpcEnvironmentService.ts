import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { inject, injectable } from 'inversify';

import { ProductGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/ProductGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { type ProductGrpcEnvironment } from '../models/ProductGrpcEnvironment.js';
import { type ProductGrpcProcessEnvironment } from '../models/ProductGrpcProcessEnvironment.js';

@injectable()
export class ProductGrpcEnvironmentService {
  readonly #configService: ConfigService<ProductGrpcProcessEnvironment>;
  readonly #productGrpcEnvironmentFromProcessEnvironmentBuilder: ProductGrpcEnvironmentFromProcessEnvironmentBuilder;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<ProductGrpcProcessEnvironment>,
    @inject(ProductGrpcEnvironmentFromProcessEnvironmentBuilder)
    productGrpcEnvironmentFromProcessEnvironmentBuilder: ProductGrpcEnvironmentFromProcessEnvironmentBuilder,
  ) {
    this.#configService = configService;
    this.#productGrpcEnvironmentFromProcessEnvironmentBuilder =
      productGrpcEnvironmentFromProcessEnvironmentBuilder;
  }

  public get(): ProductGrpcEnvironment {
    return this.#productGrpcEnvironmentFromProcessEnvironmentBuilder.build(
      this.#configService.get(),
    );
  }
}
