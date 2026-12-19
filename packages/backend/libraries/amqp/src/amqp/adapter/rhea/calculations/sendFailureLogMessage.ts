import { type Amqp1Dot0SendFailure } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

export function sendFailureLogMessage(failure: Amqp1Dot0SendFailure): string {
  const { attempts, inDoubt, params, reason } = failure.error;

  return `AMQP send of ${failure.message.constructor.name} to ${params.address} given up: reason ${reason}, attempts ${attempts.toString()}, in doubt ${String(inDoubt)}`;
}
