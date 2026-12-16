import { z } from 'zod';

import { type Mail } from '../models/Mail.js';

const maildevMailSchema = z.object({
  id: z.string(),
  subject: z.string(),
  text: z.string().default(''),
  to: z.array(z.object({ address: z.string() })),
});

export const maildevMailsSchema: z.ZodType<Mail[], unknown> = z
  .array(maildevMailSchema)
  .transform((maildevMails: z.output<typeof maildevMailSchema>[]): Mail[] =>
    maildevMails.map(
      (maildevMail: z.output<typeof maildevMailSchema>): Mail => ({
        id: maildevMail.id,
        recipients: maildevMail.to.map(
          (recipient: { address: string }): string => recipient.address,
        ),
        subject: maildevMail.subject,
        text: maildevMail.text,
      }),
    ),
  );
