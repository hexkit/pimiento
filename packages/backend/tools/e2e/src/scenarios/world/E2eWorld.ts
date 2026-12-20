import { type IWorldOptions, World } from '@cucumber/cucumber';
import { credentials } from '@grpc/grpc-js';
import { UserServiceClient } from '@pimiento/backend-auth-user-grpc';

import { readEnvironment } from '../../env/calculations/readEnvironment.js';
import { type Environment } from '../../env/models/Environment.js';
import { HttpApiDriver } from '../../http/drivers/HttpApiDriver.js';
import { type HttpApiForwarding } from '../../http/models/HttpApiForwarding.js';
import { type HttpOperation } from '../../http/models/HttpOperation.js';
import { type HttpRequest } from '../../http/models/HttpRequest.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { MaildevMailboxDriver } from '../../mail/drivers/MaildevMailboxDriver.js';
import { type Mail } from '../../mail/models/Mail.js';
import { type MailQuery } from '../../mail/models/MailQuery.js';
import { AuthUserGrpcDriver } from '../../users/drivers/AuthUserGrpcDriver.js';
import { type ScenarioShopper } from '../../users/models/ScenarioShopper.js';
import { buildScenarioHttpApiForwarding } from '../calculations/buildScenarioHttpApiForwarding.js';
import { redactScenarioSecrets } from '../calculations/redactScenarioSecrets.js';
import { type ScenarioResourceMap } from '../models/ScenarioResourceMap.js';
import { RecordedResponses } from '../services/RecordedResponses.js';
import { ScenarioResources } from '../services/ScenarioResources.js';

const MAIL_POLL_INTERVAL_MS: number = 100;
const MAIL_WAIT_TIMEOUT_MS: number = 5_000;
const AUTH_GRPC_DEADLINE_MS: number = 5_000;

export class E2eWorld extends World {
  public readonly resources: ScenarioResources<ScenarioResourceMap>;
  public readonly responses: RecordedResponses;
  readonly #authUserGrpcDriver: AuthUserGrpcDriver;
  readonly #forwarding: HttpApiForwarding | undefined;
  readonly #httpApiDriver: HttpApiDriver;
  readonly #maildevMailboxDriver: MaildevMailboxDriver;

  constructor(options: IWorldOptions) {
    super(options);

    const environment: Environment = readEnvironment();

    this.resources = new ScenarioResources();
    this.#authUserGrpcDriver = new AuthUserGrpcDriver(
      new UserServiceClient(
        environment.authGrpcAddress,
        credentials.createInsecure(),
      ),
      { deadlineMs: AUTH_GRPC_DEADLINE_MS },
    );
    this.responses = new RecordedResponses();
    this.#forwarding = buildScenarioHttpApiForwarding(
      environment.forwardingSecret,
    );
    this.#httpApiDriver = new HttpApiDriver({
      forwarding: this.#forwarding,
      httpApiUrl: environment.httpApiUrl,
    });
    this.#maildevMailboxDriver = new MaildevMailboxDriver({
      maildevUrl: environment.maildevUrl,
      pollIntervalMs: MAIL_POLL_INTERVAL_MS,
      waitTimeoutMs: MAIL_WAIT_TIMEOUT_MS,
    });
  }

  public close(): void {
    this.#authUserGrpcDriver.close();
  }

  public async createAdmin(email: string, password: string): Promise<string> {
    return this.#authUserGrpcDriver.createAdmin(email, password);
  }

  public async deleteScenarioMails(): Promise<void> {
    for (const shopper of this.resources.list('shopper')) {
      await this.#maildevMailboxDriver.deleteMailsTo(shopper.email);
    }
  }

  public requireResponse(
    operation: HttpOperation,
    alias: string,
  ): RecordedHttpResponse {
    return this.responses.require(operation, alias);
  }

  public async send(
    alias: string,
    request: HttpRequest,
  ): Promise<RecordedHttpResponse> {
    const response: RecordedHttpResponse =
      await this.#httpApiDriver.send(request);

    this.responses.record(response, alias);

    return response;
  }

  public toJSON(): Record<string, unknown> {
    return {
      clientAddress: this.#forwarding?.clientAddress,
      resources: redactScenarioSecrets(this.resources.toJSON()),
      responses: redactScenarioSecrets(this.responses.toJSON()),
    };
  }

  public async waitForMail(query: MailQuery): Promise<Mail> {
    return this.#maildevMailboxDriver.waitForMail(query);
  }

  public requireShopper(name: string): ScenarioShopper {
    return this.resources.require('shopper', name);
  }
}
