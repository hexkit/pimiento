import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { inject, injectable } from 'inversify';

import { PriceGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/PriceGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { type PriceGrpcEnvironment } from '../models/PriceGrpcEnvironment.js';
import { type PriceGrpcProcessEnvironment } from '../models/PriceGrpcProcessEnvironment.js';

@injectable()
export class PriceGrpcEnvironmentService {
  readonly #configService: ConfigService<PriceGrpcProcessEnvironment>;
  readonly #priceGrpcEnvironmentFromProcessEnvironmentBuilder: PriceGrpcEnvironmentFromProcessEnvironmentBuilder;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<PriceGrpcProcessEnvironment>,
    @inject(PriceGrpcEnvironmentFromProcessEnvironmentBuilder)
    priceGrpcEnvironmentFromProcessEnvironmentBuilder: PriceGrpcEnvironmentFromProcessEnvironmentBuilder,
  ) {
    this.#configService = configService;
    this.#priceGrpcEnvironmentFromProcessEnvironmentBuilder =
      priceGrpcEnvironmentFromProcessEnvironmentBuilder;
  }

  public get(): PriceGrpcEnvironment {
    return this.#priceGrpcEnvironmentFromProcessEnvironmentBuilder.build(
      this.#configService.get(),
    );
  }
}
