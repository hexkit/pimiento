import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { inject, injectable } from 'inversify';

import { TaxGrpcEnvironmentFromProcessEnvironmentBuilder } from '../builders/TaxGrpcEnvironmentFromProcessEnvironmentBuilder.js';
import { type TaxGrpcEnvironment } from '../models/TaxGrpcEnvironment.js';
import { type TaxGrpcProcessEnvironment } from '../models/TaxGrpcProcessEnvironment.js';

@injectable()
export class TaxGrpcEnvironmentService {
  readonly #configService: ConfigService<TaxGrpcProcessEnvironment>;
  readonly #taxGrpcEnvironmentFromProcessEnvironmentBuilder: TaxGrpcEnvironmentFromProcessEnvironmentBuilder;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<TaxGrpcProcessEnvironment>,
    @inject(TaxGrpcEnvironmentFromProcessEnvironmentBuilder)
    taxGrpcEnvironmentFromProcessEnvironmentBuilder: TaxGrpcEnvironmentFromProcessEnvironmentBuilder,
  ) {
    this.#configService = configService;
    this.#taxGrpcEnvironmentFromProcessEnvironmentBuilder =
      taxGrpcEnvironmentFromProcessEnvironmentBuilder;
  }

  public get(): TaxGrpcEnvironment {
    return this.#taxGrpcEnvironmentFromProcessEnvironmentBuilder.build(
      this.#configService.get(),
    );
  }
}
