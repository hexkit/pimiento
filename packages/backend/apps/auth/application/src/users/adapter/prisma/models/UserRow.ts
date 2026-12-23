import { type Prisma } from '../../../../generated/prisma/client.js';
import { type USER_INCLUDE } from '../data/userInclude.js';

export type UserRow = Prisma.UserGetPayload<{ include: typeof USER_INCLUDE }>;
