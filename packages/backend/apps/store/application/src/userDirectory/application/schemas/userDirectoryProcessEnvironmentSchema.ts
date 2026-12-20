import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type UserDirectoryEnvironment } from '../models/UserDirectoryEnvironment.js';

const userDirectoryProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_STORE_AUTH_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const userDirectoryProcessEnvironmentSchema: z.ZodType<UserDirectoryEnvironment> =
  userDirectoryProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof userDirectoryProcessEnvironmentVariablesSchema
      >,
    ): UserDirectoryEnvironment => ({
      authGrpcAddress: processEnvironment.PIMIENTO_STORE_AUTH_GRPC_ADDRESS,
    }),
  );
