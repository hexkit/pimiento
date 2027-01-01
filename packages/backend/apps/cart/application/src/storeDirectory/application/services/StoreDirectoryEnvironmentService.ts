import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type StoreDirectoryEnvironment } from '../models/StoreDirectoryEnvironment.js';
import { type StoreDirectoryProcessEnvironment } from '../models/StoreDirectoryProcessEnvironment.js';
import { storeDirectoryProcessEnvironmentSchema } from '../schemas/storeDirectoryProcessEnvironmentSchema.js';

@injectable()
export class StoreDirectoryEnvironmentService {
  readonly #configService: ConfigService<StoreDirectoryProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<StoreDirectoryProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): StoreDirectoryEnvironment {
    return parseEnvironment(
      storeDirectoryProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
