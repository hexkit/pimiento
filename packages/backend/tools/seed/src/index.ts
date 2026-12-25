import { readEnvironment } from './env/calculations/readEnvironment.js';
import { type Environment } from './env/models/Environment.js';
import { closeGrpcClients } from './grpc/actions/closeGrpcClients.js';
import { buildGrpcClients } from './grpc/calculations/buildGrpcClients.js';
import { type GrpcClients } from './grpc/models/GrpcClients.js';
import { MaildevMailboxDriver } from './mail/drivers/MaildevMailboxDriver.js';
import { seed } from './seeding/actions/seed.js';
import { describeError } from './seeding/calculations/describeError.js';

const MAIL_POLL_INTERVAL_MS: number = 100;
const MAIL_WAIT_TIMEOUT_MS: number = 10_000;

async function run(): Promise<void> {
  const environment: Environment = readEnvironment();
  const grpcClients: GrpcClients = buildGrpcClients(environment);
  const mailbox: MaildevMailboxDriver = new MaildevMailboxDriver({
    maildevUrl: environment.maildevUrl,
    pollIntervalMs: MAIL_POLL_INTERVAL_MS,
    waitTimeoutMs: MAIL_WAIT_TIMEOUT_MS,
  });

  try {
    await seed(
      grpcClients,
      mailbox,
      environment.userPassword,
      (message: string): void => {
        console.info(message);
      },
    );
  } finally {
    closeGrpcClients(grpcClients);
  }
}

try {
  await run();
} catch (error: unknown) {
  console.error(`Seeding failed: ${describeError(error)}`);
  process.exitCode = 1;
}
