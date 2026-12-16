import assert from 'node:assert/strict';

import { type RecordedHttpResponse } from '../models/RecordedHttpResponse.js';

export function assertStatus(
  response: RecordedHttpResponse,
  expectedStatus: number,
): void {
  assert.equal(
    response.status,
    expectedStatus,
    `${response.operation.method} ${response.operation.path} answered ${response.status.toString()} instead of ${expectedStatus.toString()}: ${JSON.stringify(response.body)}`,
  );
}
