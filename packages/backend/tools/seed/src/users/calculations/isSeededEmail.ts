import { SEED_EMAIL_SUFFIX } from '../data/seedEmailSuffix.js';

export function isSeededEmail(email: string): boolean {
  return email.endsWith(SEED_EMAIL_SUFFIX);
}
