import { type SeedUser } from '../models/SeedUser.js';

export const SEED_USERS: readonly SeedUser[] = [
  { email: 'admin.ada@seed.pimiento.test', roles: ['admin', 'member'] },
  { email: 'admin.alan@seed.pimiento.test', roles: ['admin', 'member'] },
  { email: 'manager.marta@seed.pimiento.test', roles: ['member'] },
  { email: 'manager.miguel@seed.pimiento.test', roles: ['member'] },
  { email: 'manager.mina@seed.pimiento.test', roles: ['member'] },
  { email: 'manager.moses@seed.pimiento.test', roles: ['member'] },
  { email: 'shopper.sara@seed.pimiento.test', roles: ['member'] },
  { email: 'shopper.sven@seed.pimiento.test', roles: ['member'] },
  { email: 'shopper.sofia@seed.pimiento.test', roles: ['member'] },
  { email: 'shopper.samir@seed.pimiento.test', roles: ['member'] },
  { email: 'shopper.suki@seed.pimiento.test', roles: ['member'] },
];
