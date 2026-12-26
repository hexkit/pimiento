import {
  type FindManyUserResponse,
  type User,
} from '@pimiento/backend-auth-user-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { isSeededEmail } from '../calculations/isSeededEmail.js';
import { SEED_EMAIL_SUFFIX } from '../data/seedEmailSuffix.js';

const MAXIMUM_USERS_PER_DELETION: number = 50;

export async function deleteSeededUsers({
  user: userClient,
}: GrpcClients): Promise<number> {
  const response: FindManyUserResponse = await callGrpcUnary(
    userClient.findMany.bind(userClient),
    { filters: { emailLike: SEED_EMAIL_SUFFIX, ids: [] } },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  const ids: string[] = response.users
    .filter((user: User): boolean => isSeededEmail(user.email))
    .map((user: User): string => user.id);

  for (
    let start: number = 0;
    start < ids.length;
    start += MAXIMUM_USERS_PER_DELETION
  ) {
    await callGrpcUnary(
      userClient.deleteMany.bind(userClient),
      { ids: ids.slice(start, start + MAXIMUM_USERS_PER_DELETION) },
      GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  return ids.length;
}
