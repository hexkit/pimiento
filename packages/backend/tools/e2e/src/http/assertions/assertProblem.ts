import assert from 'node:assert/strict';

import { type Problem } from '@pimiento/backend-http';

import { requireContractBody } from '../calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../models/RecordedHttpResponse.js';
import { assertStatus } from './assertStatus.js';

const PROBLEM_MEDIA_TYPE: string = 'application/problem+json';

export function assertProblem(
  response: RecordedHttpResponse,
  expectedStatus: number,
  expectedCode: string,
): void {
  assertStatus(response, expectedStatus);

  const problem: Problem = requireContractBody(response, 'Problem');

  assert.ok(
    response.headers['content-type']?.startsWith(PROBLEM_MEDIA_TYPE) === true,
    `Expected ${PROBLEM_MEDIA_TYPE}, got ${String(response.headers['content-type'])}`,
  );
  assert.equal(problem.status, expectedStatus);
  assert.equal(problem.code, expectedCode);
}
