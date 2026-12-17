import { type SelfServiceAttemptAction } from '../../../users/domain/models/SelfServiceAttemptAction.js';

export type SelfServiceAttemptLimits = Readonly<
  Record<SelfServiceAttemptAction, number | undefined>
>;
