import { parseEnvironment } from '@pimiento/backend-env';

import { type Environment } from '../models/Environment.js';
import { processEnvironmentSchema } from '../schemas/processEnvironmentSchema.js';

export function readEnvironment(): Environment {
  return parseEnvironment(processEnvironmentSchema, process.env);
}
