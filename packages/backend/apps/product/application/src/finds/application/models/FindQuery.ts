import { type Pagination } from '@pimiento/backend-common';

export interface FindQuery {
  readonly filters: {
    readonly ids?: readonly string[] | undefined;
  };
  readonly pagination: Pagination | undefined;
}
