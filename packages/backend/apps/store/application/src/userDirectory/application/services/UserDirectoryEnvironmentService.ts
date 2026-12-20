import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type UserDirectoryEnvironment } from '../models/UserDirectoryEnvironment.js';
import { type UserDirectoryProcessEnvironment } from '../models/UserDirectoryProcessEnvironment.js';
import { userDirectoryProcessEnvironmentSchema } from '../schemas/userDirectoryProcessEnvironmentSchema.js';

@injectable()
export class UserDirectoryEnvironmentService {
  readonly #configService: ConfigService<UserDirectoryProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<UserDirectoryProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): UserDirectoryEnvironment {
    return parseEnvironment(
      userDirectoryProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
