import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { inject, injectable } from 'inversify';

import { CartGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/CartGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { type CartGrpcEnvironment } from '../models/CartGrpcEnvironment.js';
import { type CartGrpcProcessEnvironment } from '../models/CartGrpcProcessEnvironment.js';

@injectable()
export class CartGrpcEnvironmentService {
  readonly #configService: ConfigService<CartGrpcProcessEnvironment>;
  readonly #cartGrpcEnvironmentFromProcessEnvironmentBuilder: CartGrpcEnvironmentFromProcessEnvironmentBuilder;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<CartGrpcProcessEnvironment>,
    @inject(CartGrpcEnvironmentFromProcessEnvironmentBuilder)
    cartGrpcEnvironmentFromProcessEnvironmentBuilder: CartGrpcEnvironmentFromProcessEnvironmentBuilder,
  ) {
    this.#configService = configService;
    this.#cartGrpcEnvironmentFromProcessEnvironmentBuilder =
      cartGrpcEnvironmentFromProcessEnvironmentBuilder;
  }

  public get(): CartGrpcEnvironment {
    return this.#cartGrpcEnvironmentFromProcessEnvironmentBuilder.build(
      this.#configService.get(),
    );
  }
}
