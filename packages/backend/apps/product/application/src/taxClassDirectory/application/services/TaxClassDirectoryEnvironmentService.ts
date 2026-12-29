import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type TaxClassDirectoryEnvironment } from '../models/TaxClassDirectoryEnvironment.js';
import { type TaxClassDirectoryProcessEnvironment } from '../models/TaxClassDirectoryProcessEnvironment.js';
import { taxClassDirectoryProcessEnvironmentSchema } from '../schemas/taxClassDirectoryProcessEnvironmentSchema.js';

@injectable()
export class TaxClassDirectoryEnvironmentService {
  readonly #configService: ConfigService<TaxClassDirectoryProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<TaxClassDirectoryProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): TaxClassDirectoryEnvironment {
    return parseEnvironment(
      taxClassDirectoryProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
