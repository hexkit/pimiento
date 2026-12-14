import { createHash } from 'node:crypto';

import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type SelfServiceAttemptLimit } from '../../domain/models/SelfServiceAttemptLimit.js';
import { SelfServiceAttemptService } from '../../domain/services/SelfServiceAttemptService.js';
import { ConsumeSelfServiceAttemptCommand } from '../models/ConsumeSelfServiceAttemptCommand.js';
import { type SelfServiceAttemptCount } from '../models/SelfServiceAttemptCount.js';
import { TooManyAttemptsError } from '../models/TooManyAttemptsError.js';
import {
  type SelfServiceAttemptOutputPort,
  selfServiceAttemptOutputPortIdentifier,
} from '../ports/SelfServiceAttemptOutputPort.js';

const KEY_PREFIX: string = 'auth:attempt:';
const MS_PER_SECOND: number = 1000;

@CommandHandler({
  command: ConsumeSelfServiceAttemptCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class ConsumeSelfServiceAttemptCommandHandler {
  readonly #selfServiceAttemptService: SelfServiceAttemptService =
    new SelfServiceAttemptService();

  constructor(
    @inject(selfServiceAttemptOutputPortIdentifier)
    private readonly selfServiceAttemptOutputPort: SelfServiceAttemptOutputPort,
  ) {}

  public async handle(
    command: ConsumeSelfServiceAttemptCommand,
  ): Promise<void> {
    const { limit, windowMs }: SelfServiceAttemptLimit =
      this.#selfServiceAttemptService.limitOf(command.action);
    const countedValueHash: string = createHash('sha256')
      .update(
        this.#selfServiceAttemptService.countedValue(
          command.action,
          command.value,
        ),
      )
      .digest('hex');

    const { count, resetAt }: SelfServiceAttemptCount =
      await this.selfServiceAttemptOutputPort.consume(
        `${KEY_PREFIX}${command.action}:${countedValueHash}`,
        windowMs,
      );

    if (count > limit) {
      throw new TooManyAttemptsError(
        Math.max(1, Math.ceil((resetAt - Date.now()) / MS_PER_SECOND)),
      );
    }
  }
}
