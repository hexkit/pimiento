import { randomUUID } from 'node:crypto';

const SCENARIO_EMAIL_DOMAIN: string = 'e2e.pimiento.test';
const NON_ALPHANUMERIC_RUN_PATTERN: RegExp = /[^a-z0-9]+/g;
const EDGE_HYPHEN_PATTERN: RegExp = /^-+|-+$/g;
const FALLBACK_LOCAL_PART_PREFIX: string = 'shopper';

function buildLocalPartPrefix(name: string): string {
  const prefix: string = name
    .toLowerCase()
    .replace(NON_ALPHANUMERIC_RUN_PATTERN, '-')
    .replace(EDGE_HYPHEN_PATTERN, '');

  return prefix === '' ? FALLBACK_LOCAL_PART_PREFIX : prefix;
}

export function buildScenarioEmail(name: string): string {
  return `${buildLocalPartPrefix(name)}-${randomUUID()}@${SCENARIO_EMAIL_DOMAIN}`;
}
