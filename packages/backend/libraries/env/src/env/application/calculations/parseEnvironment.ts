import { type z } from 'zod';

import { EnvironmentInvalidError } from '../models/EnvironmentInvalidError.js';

const ISSUE_SEPARATOR: string = '\n';
const PROCESS_ENVIRONMENT_SUBJECT: string = 'The process environment';

function buildIssueSubject(path: readonly PropertyKey[]): string {
  const [variable, entryIndex]: readonly PropertyKey[] = path;

  if (variable === undefined) {
    return PROCESS_ENVIRONMENT_SUBJECT;
  }

  if (typeof entryIndex === 'number') {
    return `${String(variable)} entry ${(entryIndex + 1).toString()}`;
  }

  return String(variable);
}

function buildIssueMessage(issue: z.core.$ZodIssue): string {
  return `${buildIssueSubject(issue.path)} is invalid: ${issue.message}`;
}

export function parseEnvironment<TEnvironment>(
  schema: z.ZodType<TEnvironment>,
  processEnvironment: unknown,
): TEnvironment {
  const result: z.ZodSafeParseResult<TEnvironment> =
    schema.safeParse(processEnvironment);

  if (!result.success) {
    throw new EnvironmentInvalidError(
      result.error.issues.map(buildIssueMessage).join(ISSUE_SEPARATOR),
    );
  }

  return result.data;
}
