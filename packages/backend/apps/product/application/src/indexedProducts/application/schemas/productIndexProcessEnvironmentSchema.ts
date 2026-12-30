import { z } from 'zod';

import { type ProductIndexEnvironment } from '../models/ProductIndexEnvironment.js';

const HTTP_PROTOCOL_PATTERN: RegExp = /^https?$/;
const HTTP_URL_ERROR: string = 'expected an http or https URL';

const productIndexProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_PRODUCT_ELASTICSEARCH_URL: z.url({
    error: HTTP_URL_ERROR,
    protocol: HTTP_PROTOCOL_PATTERN,
  }),
});

export const productIndexProcessEnvironmentSchema: z.ZodType<ProductIndexEnvironment> =
  productIndexProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof productIndexProcessEnvironmentVariablesSchema
      >,
    ): ProductIndexEnvironment => ({
      elasticsearchUrl: processEnvironment.PIMIENTO_PRODUCT_ELASTICSEARCH_URL,
    }),
  );
