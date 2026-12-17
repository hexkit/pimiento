import {
  After,
  AfterStep,
  BeforeAll,
  type ITestStepHookParameter,
  setDefaultTimeout,
  setWorldConstructor,
  Status,
} from '@cucumber/cucumber';

import { readEnvironment } from '../../env/calculations/readEnvironment.js';
import { type Environment } from '../../env/models/Environment.js';
import { HttpApiDriver } from '../../http/drivers/HttpApiDriver.js';
import { MaildevMailboxDriver } from '../../mail/drivers/MaildevMailboxDriver.js';
import { buildScenarioClientAddress } from '../calculations/buildScenarioClientAddress.js';
import { E2eWorld } from '../world/E2eWorld.js';

const STEP_TIMEOUT_MS: number = 15_000;
const FAILED_SCENARIO_JSON_INDENT: number = 2;
const UNUSED_POLL_INTERVAL_MS: number = 0;
const UNUSED_WAIT_TIMEOUT_MS: number = 0;

setDefaultTimeout(STEP_TIMEOUT_MS);
setWorldConstructor(E2eWorld);

BeforeAll(async function (): Promise<void> {
  const environment: Environment = readEnvironment();

  const httpApiDriver: HttpApiDriver = new HttpApiDriver({
    clientAddress: buildScenarioClientAddress(),
    forwardingSecret: environment.forwardingSecret,
    httpApiUrl: environment.httpApiUrl,
  });
  const maildevMailboxDriver: MaildevMailboxDriver = new MaildevMailboxDriver({
    maildevUrl: environment.maildevUrl,
    pollIntervalMs: UNUSED_POLL_INTERVAL_MS,
    waitTimeoutMs: UNUSED_WAIT_TIMEOUT_MS,
  });

  if (!(await httpApiDriver.isReachable())) {
    throw new Error(
      `The HTTP API is not reachable at ${environment.httpApiUrl}. Run pnpm start:dev from the repository root first.`,
    );
  }

  if (!(await maildevMailboxDriver.isReachable())) {
    throw new Error(
      `MailDev is not reachable at ${environment.maildevUrl}. Run pnpm start:dev from the repository root first.`,
    );
  }
});

AfterStep(function (
  this: E2eWorld,
  hookParameter: ITestStepHookParameter,
): void {
  if (hookParameter.result.status === Status.FAILED) {
    this.attach(
      JSON.stringify(this, null, FAILED_SCENARIO_JSON_INDENT),
      'text/plain',
    );
  }
});

After(async function (this: E2eWorld): Promise<void> {
  await this.deleteScenarioMails();
});
