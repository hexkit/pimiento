export interface HttpOperation {
  body: boolean;
  explodedQueryParameters?: readonly string[];
  method: string;
  path: string;
  queryParameters?: readonly string[];
  refusesBody?: boolean;
}
