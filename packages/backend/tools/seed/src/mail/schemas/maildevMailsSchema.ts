import { z } from 'zod';

import { type Mail } from '../models/Mail.js';

export const maildevMailsSchema: z.ZodType<Mail[], unknown> = z.array(
  z.object({
    id: z.string(),
    text: z.string().default(''),
  }),
);
