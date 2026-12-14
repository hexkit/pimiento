import { type ServiceIdentifier } from 'inversify';

import { type SelfServiceAttemptCount } from '../models/SelfServiceAttemptCount.js';

export const selfServiceAttemptOutputPortIdentifier: ServiceIdentifier<SelfServiceAttemptOutputPort> =
  Symbol.for('auth.SelfServiceAttemptOutputPort');

export interface SelfServiceAttemptOutputPort {
  consume(key: string, windowMs: number): Promise<SelfServiceAttemptCount>;
}
