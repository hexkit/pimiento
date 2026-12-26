import { createMissingCurrencies } from '../../currencies/actions/createMissingCurrencies.js';
import { assertGrpcServicesReachable } from '../../grpc/actions/assertGrpcServicesReachable.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { type MaildevMailboxDriver } from '../../mail/drivers/MaildevMailboxDriver.js';
import { createStore } from '../../stores/actions/createStore.js';
import { deleteSeededStores } from '../../stores/actions/deleteSeededStores.js';
import { SEED_STORES } from '../../stores/data/seedStores.js';
import { createVerifiedUser } from '../../users/actions/createVerifiedUser.js';
import { deleteSeededUsers } from '../../users/actions/deleteSeededUsers.js';
import { SEED_USERS } from '../../users/data/seedUsers.js';

export async function seed(
  grpcClients: GrpcClients,
  mailbox: MaildevMailboxDriver,
  userPassword: string,
  report: (message: string) => void,
): Promise<void> {
  await assertGrpcServicesReachable(grpcClients);
  await mailbox.assertReachable();

  const deletedStores: number = await deleteSeededStores(grpcClients);
  const deletedUsers: number = await deleteSeededUsers(grpcClients);

  report(
    `Removed ${deletedStores.toString()} seeded stores and ${deletedUsers.toString()} seeded users`,
  );

  const createdCurrencyCodes: string[] =
    await createMissingCurrencies(grpcClients);

  report(
    createdCurrencyCodes.length === 0
      ? 'Every currency exists already'
      : `Created currencies ${createdCurrencyCodes.join(', ')}`,
  );

  const userIdByEmail: Map<string, string> = new Map();

  for (const seedUser of SEED_USERS) {
    userIdByEmail.set(
      seedUser.email,
      await createVerifiedUser(grpcClients, mailbox, seedUser, userPassword),
    );
    report(`Created user ${seedUser.email} (${seedUser.roles.join(', ')})`);
  }

  for (const seedStore of SEED_STORES) {
    await createStore(grpcClients, seedStore, userIdByEmail);
    report(
      `Created store ${seedStore.name} with ${seedStore.catalog.products.length.toString()} products`,
    );
  }
}
