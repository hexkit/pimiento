interface FulfillmentSearchQueryCriteria {
  ids?: readonly string[];
  nameLike?: string;
  page: number;
  pageSize: number;
}

export function buildFulfillmentSearchQuery(
  criteria: FulfillmentSearchQueryCriteria,
): string {
  const query: URLSearchParams = new URLSearchParams();

  for (const id of criteria.ids ?? []) {
    query.append('ids', id);
  }

  if (criteria.nameLike !== undefined) {
    query.set('nameLike', criteria.nameLike);
  }

  query.set('page', String(criteria.page));
  query.set('pageSize', String(criteria.pageSize));

  return query.toString();
}
