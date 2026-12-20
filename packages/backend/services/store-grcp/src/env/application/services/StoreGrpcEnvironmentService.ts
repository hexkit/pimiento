import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { inject, injectable } from 'inversify';

import { StoreGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/StoreGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { type StoreGrpcEnvironment } from '../models/StoreGrpcEnvironment.js';
import { type StoreGrpcProcessEnvironment } from '../models/StoreGrpcProcessEnvironment.js';

@injectable()
export class StoreGrpcEnvironmentService {
  readonly #configService: ConfigService<StoreGrpcProcessEnvironment>;
  readonly #storeGrpcEnvironmentFromProcessEnvironmentBuilder: StoreGrpcEnvironmentFromProcessEnvironmentBuilder;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<StoreGrpcProcessEnvironment>,
    @inject(StoreGrpcEnvironmentFromProcessEnvironmentBuilder)
    storeGrpcEnvironmentFromProcessEnvironmentBuilder: StoreGrpcEnvironmentFromProcessEnvironmentBuilder,
  ) {
    this.#configService = configService;
    this.#storeGrpcEnvironmentFromProcessEnvironmentBuilder =
      storeGrpcEnvironmentFromProcessEnvironmentBuilder;
  }

  public get(): StoreGrpcEnvironment {
    return this.#storeGrpcEnvironmentFromProcessEnvironmentBuilder.build(
      this.#configService.get(),
    );
  }
}
