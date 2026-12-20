import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { inject, injectable } from 'inversify';

import { FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { type FulfillmentGrpcEnvironment } from '../models/FulfillmentGrpcEnvironment.js';
import { type FulfillmentGrpcProcessEnvironment } from '../models/FulfillmentGrpcProcessEnvironment.js';

@injectable()
export class FulfillmentGrpcEnvironmentService {
  readonly #configService: ConfigService<FulfillmentGrpcProcessEnvironment>;
  readonly #fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder: FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<FulfillmentGrpcProcessEnvironment>,
    @inject(FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder)
    fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder: FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder,
  ) {
    this.#configService = configService;
    this.#fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder =
      fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder;
  }

  public get(): FulfillmentGrpcEnvironment {
    return this.#fulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder.build(
      this.#configService.get(),
    );
  }
}
