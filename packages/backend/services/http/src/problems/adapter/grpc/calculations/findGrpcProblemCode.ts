import { type GrpcErrorDetails } from '@pimiento/backend-grpc';
import { type ProblemCode } from '@pimiento/backend-http';

import { problemCodeByReasonByGrpcErrorDomain } from '../data/problemCodeByReasonByGrpcErrorDomain.js';

export function findGrpcProblemCode(
  details: GrpcErrorDetails,
): ProblemCode | undefined {
  const problemCodeByReason:
    | Readonly<Record<string, ProblemCode | undefined>>
    | undefined = problemCodeByReasonByGrpcErrorDomain.get(details.domain);

  if (
    problemCodeByReason === undefined ||
    !Object.hasOwn(problemCodeByReason, details.reason)
  ) {
    return undefined;
  }

  return problemCodeByReason[details.reason];
}
