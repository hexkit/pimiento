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
  constructor(
    @inject(configServiceIdentifier)
    private readonly configService: ConfigService<HttpProcessEnvironment>,
    @inject(HttpEnvironmentFromProcessEnvironmentBuilder)
    private readonly httpEnvironmentFromProcessEnvironmentBuilder: HttpEnvironmentFromProcessEnvironmentBuilder,
  ) {}

  public get(): HttpEnvironment {
    return this.httpEnvironmentFromProcessEnvironmentBuilder.build(
      this.configService.get(),
    );
  }
}
