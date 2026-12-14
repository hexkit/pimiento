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
  constructor(
    @inject(configServiceIdentifier)
    private readonly configService: ConfigService<ProcessEnvironment>,
    @inject(EnvironmentFromProcessEnvironmentBuilder)
    private readonly environmentFromProcessEnvironmentBuilder: EnvironmentFromProcessEnvironmentBuilder,
  ) {}

  public get(): Environment {
    return this.environmentFromProcessEnvironmentBuilder.build(
      this.configService.get(),
    );
  }
}
