import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { inject, injectable } from 'inversify';

import { HttpEnvironmentFromProcessEnvironmentBuilder } from '../builders/HttpEnvironmentFromProcessEnvironmentBuilder.js';
import { type HttpEnvironment } from '../models/HttpEnvironment.js';
import { type HttpProcessEnvironment } from '../models/HttpProcessEnvironment.js';

@injectable()
export class HttpEnvironmentService {
  readonly #configService: ConfigService<HttpProcessEnvironment>;
  readonly #httpEnvironmentFromProcessEnvironmentBuilder: HttpEnvironmentFromProcessEnvironmentBuilder;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<HttpProcessEnvironment>,
    @inject(HttpEnvironmentFromProcessEnvironmentBuilder)
    httpEnvironmentFromProcessEnvironmentBuilder: HttpEnvironmentFromProcessEnvironmentBuilder,
  ) {
    this.#configService = configService;
    this.#httpEnvironmentFromProcessEnvironmentBuilder =
      httpEnvironmentFromProcessEnvironmentBuilder;
  }

  public get(): HttpEnvironment {
    return this.#httpEnvironmentFromProcessEnvironmentBuilder.build(
      this.#configService.get(),
    );
  }
}
