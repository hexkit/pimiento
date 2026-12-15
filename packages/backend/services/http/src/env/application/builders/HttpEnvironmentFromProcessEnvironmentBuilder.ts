import { parseEnvironment } from '@pimiento/backend-env';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type HttpEnvironment } from '../models/HttpEnvironment.js';
import { type HttpProcessEnvironment } from '../models/HttpProcessEnvironment.js';
import { httpProcessEnvironmentSchema } from '../schemas/httpProcessEnvironmentSchema.js';

@injectable()
export class HttpEnvironmentFromProcessEnvironmentBuilder implements Builder<
  HttpEnvironment,
  [HttpProcessEnvironment]
> {
  public build(processEnvironment: HttpProcessEnvironment): HttpEnvironment {
    return parseEnvironment(httpProcessEnvironmentSchema, processEnvironment);
  }
}
