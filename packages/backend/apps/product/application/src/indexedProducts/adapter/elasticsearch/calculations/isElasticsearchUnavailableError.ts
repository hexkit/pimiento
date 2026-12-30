import { errors } from '@elastic/elasticsearch';

import { isElasticsearchUnavailableStatus } from './isElasticsearchUnavailableStatus.js';

export function isElasticsearchUnavailableError(error: unknown): boolean {
  return (
    error instanceof errors.ConnectionError ||
    error instanceof errors.NoLivingConnectionsError ||
    error instanceof errors.TimeoutError ||
    (error instanceof errors.ResponseError &&
      isElasticsearchUnavailableStatus(error.statusCode))
  );
}
