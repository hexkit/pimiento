import { randomInt } from 'node:crypto';

const BENCHMARK_NETWORK_FIRST_OCTET: number = 198;
const BENCHMARK_NETWORK_LOWEST_SECOND_OCTET: number = 18;
const BENCHMARK_NETWORK_SECOND_OCTET_COUNT: number = 2;
const OCTET_VALUE_COUNT: number = 256;

export function buildScenarioClientAddress(): string {
  return [
    BENCHMARK_NETWORK_FIRST_OCTET,
    BENCHMARK_NETWORK_LOWEST_SECOND_OCTET +
      randomInt(BENCHMARK_NETWORK_SECOND_OCTET_COUNT),
    randomInt(OCTET_VALUE_COUNT),
    randomInt(OCTET_VALUE_COUNT),
  ].join('.');
}
