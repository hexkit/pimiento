export interface HttpOperation {
  body: boolean;
  explodedQueryParameters?: readonly string[];
  maxBodyBytes?: number;
  method: string;
  path: string;
  queryParameters?: readonly string[];
  refusesBody?: boolean;
}
