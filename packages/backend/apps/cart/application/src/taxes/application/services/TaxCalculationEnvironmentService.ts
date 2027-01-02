import {
  type ConfigService,
  configServiceIdentifier,
} from '@inversifyjs/config';
import { parseEnvironment } from '@pimiento/backend-env';
import { inject, injectable } from 'inversify';

import { type TaxCalculationEnvironment } from '../models/TaxCalculationEnvironment.js';
import { type TaxCalculationProcessEnvironment } from '../models/TaxCalculationProcessEnvironment.js';
import { taxCalculationProcessEnvironmentSchema } from '../schemas/taxCalculationProcessEnvironmentSchema.js';

@injectable()
export class TaxCalculationEnvironmentService {
  readonly #configService: ConfigService<TaxCalculationProcessEnvironment>;

  constructor(
    @inject(configServiceIdentifier)
    configService: ConfigService<TaxCalculationProcessEnvironment>,
  ) {
    this.#configService = configService;
  }

  public get(): TaxCalculationEnvironment {
    return parseEnvironment(
      taxCalculationProcessEnvironmentSchema,
      this.#configService.get(),
    );
  }
}
