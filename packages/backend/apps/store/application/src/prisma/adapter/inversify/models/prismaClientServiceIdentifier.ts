import { type ServiceIdentifier } from 'inversify';

import { type PrismaClient } from '../../../../generated/prisma/client.js';

export const prismaClientServiceIdentifier: ServiceIdentifier<PrismaClient> =
  Symbol.for('store.PrismaClient');
