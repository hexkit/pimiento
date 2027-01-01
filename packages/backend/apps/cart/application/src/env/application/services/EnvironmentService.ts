import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { inject, injectable } from 'inversify';

import { EnvironmentFromProcessEnvironmentBuilder } from '../builders/EnvironmentFromProcessEnvironmentBuilder.js';
import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

@injectable()
export class EnvironmentService {
  readonly #configService: ConfigService<ProcessEnvironment>;
  readonly #environmentFromProcessEnvironmentBuilder: EnvironmentFromProcessEnvironmentBuilder;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<ProcessEnvironment>,
    @inject(EnvironmentFromProcessEnvironmentBuilder)
    environmentFromProcessEnvironmentBuilder: EnvironmentFromProcessEnvironmentBuilder,
  ) {
    this.#configService = configService;
    this.#environmentFromProcessEnvironmentBuilder =
      environmentFromProcessEnvironmentBuilder;
  }

  public get(): Environment {
    return this.#environmentFromProcessEnvironmentBuilder.build(
      this.#configService.get(),
    );
  }
}
