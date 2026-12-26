import { type CreateWithPasswordResponse } from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { extractLinkToken } from '../../mail/calculations/extractLinkToken.js';
import { type MaildevMailboxDriver } from '../../mail/drivers/MaildevMailboxDriver.js';
import { type Mail } from '../../mail/models/Mail.js';
import { type SeedUser } from '../models/SeedUser.js';

export async function createVerifiedUser(
  { user: userClient }: GrpcClients,
  mailbox: MaildevMailboxDriver,
  seedUser: SeedUser,
  password: string,
): Promise<string> {
  await mailbox.deleteMailsTo(seedUser.email);

  const { user }: CreateWithPasswordResponse = await callGrpcUnary(
    userClient.createWithPassword.bind(userClient),
    { email: seedUser.email, password, roles: [...seedUser.roles] },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  if (user === undefined) {
    throw new Error(`The auth service answered no user for ${seedUser.email}`);
  }

  const verificationMail: Mail = await mailbox.waitForMailTo(seedUser.email);

  await callGrpcUnary(
    userClient.verifyEmail.bind(userClient),
    { token: extractLinkToken(verificationMail) },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  await mailbox.deleteMailsTo(seedUser.email);

  return user.id;
}
